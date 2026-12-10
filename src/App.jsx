import React, { useState, useCallback, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { expenseService, formatINR } from './services/expenseService';
import { employeeService } from './services/employeeService';
import { DEMO_USERS } from './data/seedData';
import { LoginScreen } from './components/LoginScreen';
import { Navbar } from './components/Navbar';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { ManagerDashboard } from './components/ManagerDashboard';
import { NewClaimModal } from './components/NewClaimModal';
import { ReceiptModal } from './components/ReceiptModal';
import { ReviewClaimModal } from './components/ReviewClaimModal';
import { ManageEmployeesModal } from './components/ManageEmployeesModal';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const [currentRole, setCurrentRole] = useState(null); // null = LoginScreen, 'employee' | 'manager'
  const [expenses, setExpenses] = useState([]);
  const [employees, setEmployees] = useState([DEMO_USERS.employee]);
  const [activeEmployeeId, setActiveEmployeeId] = useState(DEMO_USERS.employee.id);
  const [activeManager, setActiveManager] = useState(DEMO_USERS.manager);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewClaimOpen, setIsNewClaimOpen] = useState(false);
  const [isManageEmployeesOpen, setIsManageEmployeesOpen] = useState(false);
  const [receiptModalExpense, setReceiptModalExpense] = useState(null);
  const [reviewModalExpense, setReviewModalExpense] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('finflow_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('finflow_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const activeEmployee =
    employees.find((emp) => emp.id === activeEmployeeId) ||
    employees[0] ||
    DEMO_USERS.employee;

  const employeeExpenses = expenses.filter(
    (item) =>
      item.employeeCode === activeEmployee.employeeCode ||
      item.employeeName === activeEmployee.name
  );

  const addToast = useCallback((type, title, description = '') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      try {
        const [expenseData, employeeData] = await Promise.all([
          expenseService.getExpenses(),
          employeeService.getEmployees(),
        ]);
        if (active) {
          setExpenses(expenseData);
          if (employeeData.length > 0) {
            setEmployees(employeeData);
            setActiveEmployeeId(employeeData[0].id);
          }
        }
      } catch (err) {
        if (active) {
          addToast(
            'error',
            'Failed to load data',
            err.message || 'Check your Supabase configuration.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadInitialData();
    return () => {
      active = false;
    };
  }, [addToast]);

  const handleSelectRole = (role) => {
    if (role === 'manager') {
      setActiveManager(DEMO_USERS.manager);
    }
    setCurrentRole(role);
    addToast(
      'info',
      role === 'employee'
        ? `Signed in as ${activeEmployee.name}`
        : `Signed in as ${DEMO_USERS.manager.name}`,
      expenseService.isCloudEnabled
        ? 'Connected to Supabase Postgres'
        : 'Running in localStorage demo mode'
    );
  };

  const handleEmailLogin = async ({ role, email, name }) => {
    const localPart = email.split('@')[0] || 'User';
    const derivedName =
      name ||
      localPart
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    const initials = derivedName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');

    if (role === 'manager') {
      setActiveManager({
        ...DEMO_USERS.manager,
        name: derivedName,
        title: email,
        avatarInitials: initials || 'MG',
      });
      setCurrentRole('manager');
      addToast('success', `Signed in as ${derivedName}`, `Manager (${email})`);
      return;
    }

    const existing = employees.find(
      (emp) => emp.name.toLowerCase() === derivedName.toLowerCase()
    );
    if (existing) {
      setActiveEmployeeId(existing.id);
      setCurrentRole('employee');
      addToast('success', `Welcome back, ${existing.name}`, email);
      return;
    }

    const nextCode = `EMP-${1042 + employees.length}`;
    const { employee, employees: updated } = await employeeService.addEmployee({
      name: derivedName,
      employeeCode: nextCode,
      department: 'Engineering',
      title: email,
    });
    setEmployees(updated);
    setActiveEmployeeId(employee.id);
    setCurrentRole('employee');
    addToast(
      'success',
      `Account created for ${employee.name}`,
      `${employee.employeeCode} • Signed in with ${email}`
    );
  };

  const handleSwitchRole = (role) => {
    if (role === currentRole) return;
    setCurrentRole(role);
    addToast(
      'info',
      `Switched to ${role === 'employee' ? 'Employee' : 'Manager / Finance'} view`,
      role === 'employee'
        ? `Viewing as ${activeEmployee.name}`
        : 'Viewing as Priya Nair'
    );
  };

  const handleSelectEmployee = (employeeId) => {
    const found = employees.find((e) => e.id === employeeId);
    if (!found) return;
    setActiveEmployeeId(found.id);
    addToast('info', `Switched employee to ${found.name}`, found.employeeCode);
  };

  const handleCreateClaim = async (payload) => {
    try {
      const { expense, expenses: updated } =
        await expenseService.addExpense(payload);
      setExpenses(updated);
      setIsNewClaimOpen(false);
      addToast(
        'success',
        `Claim ${expense.id} submitted`,
        `${formatINR(expense.amount)} • Saved & sent to Finance queue`
      );
    } catch (err) {
      addToast('error', 'Submission failed', err.message);
    }
  };

  const handleDeleteClaim = async (id) => {
    try {
      const { deleted, expenses: updated } =
        await expenseService.deleteExpense(id);
      if (deleted) {
        setExpenses(updated);
        addToast('success', `Claim ${id} deleted`, 'Pending claim removed.');
      } else {
        addToast(
          'error',
          'Cannot delete claim',
          'Only Pending claims can be deleted.'
        );
      }
    } catch (err) {
      addToast('error', 'Delete failed', err.message);
    }
  };

  const handleApproveClaim = async (id) => {
    try {
      const updated = await expenseService.approveExpense(id);
      setExpenses(updated);
      setReviewModalExpense(null);
      addToast(
        'success',
        `Claim ${id} approved`,
        'Ready for Finance payout disbursement.'
      );
    } catch (err) {
      addToast('error', 'Approval failed', err.message);
    }
  };

  const handleRejectClaim = async (id, reason) => {
    try {
      const updated = await expenseService.rejectExpense(id, reason);
      setExpenses(updated);
      setReviewModalExpense(null);
      addToast(
        'error',
        `Claim ${id} rejected`,
        'Rejection reason shared with employee.'
      );
    } catch (err) {
      addToast('error', 'Rejection failed', err.message);
    }
  };

  const handleMarkAsPaid = async (id) => {
    try {
      const { paymentRef, expenses: updated } =
        await expenseService.markAsPaid(id);
      setExpenses(updated);
      setReviewModalExpense(null);
      addToast(
        'success',
        `Claim ${id} marked as Paid`,
        `Payment Ref: ${paymentRef}`
      );
    } catch (err) {
      addToast('error', 'Payout update failed', err.message);
    }
  };

  const handleAddEmployee = async (payload) => {
    const { employee, employees: updated } =
      await employeeService.addEmployee(payload);
    setEmployees(updated);
    addToast(
      'success',
      `Added ${employee.name}`,
      `${employee.employeeCode} • ${employee.department}`
    );
  };

  const handleDeleteEmployee = async (id) => {
    try {
      const updated = await employeeService.deleteEmployee(id);
      setEmployees(updated);
      if (activeEmployeeId === id) {
        setActiveEmployeeId(DEMO_USERS.employee.id);
      }
      addToast('info', 'Employee removed', 'Directory updated.');
    } catch (err) {
      addToast('error', 'Cannot remove employee', err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {!currentRole ? (
        <LoginScreen
          employees={employees}
          onSelectRole={handleSelectRole}
          onSelectEmployee={handleSelectEmployee}
          onEmailLogin={handleEmailLogin}
        />
      ) : (
        <>
          <Navbar
            currentRole={currentRole}
            activeEmployee={activeEmployee}
            activeManager={activeManager}
            employees={employees}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectEmployee={handleSelectEmployee}
            onSwitchRole={handleSwitchRole}
            onLogout={() => setCurrentRole(null)}
          />

          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {isLoading ? (
              <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                <p className="text-sm font-medium">Loading expense records...</p>
              </div>
            ) : currentRole === 'employee' ? (
              <EmployeeDashboard
                expenses={employeeExpenses}
                activeEmployee={activeEmployee}
                onOpenNewClaim={() => setIsNewClaimOpen(true)}
                onViewReceipt={(exp) => setReceiptModalExpense(exp)}
                onDeleteClaim={handleDeleteClaim}
              />
            ) : (
              <ManagerDashboard
                expenses={expenses}
                employeeCount={employees.length}
                onReviewClaim={(exp) => setReviewModalExpense(exp)}
                onOpenManageEmployees={() => setIsManageEmployeesOpen(true)}
              />
            )}
          </main>

          <NewClaimModal
            isOpen={isNewClaimOpen}
            activeEmployee={activeEmployee}
            onClose={() => setIsNewClaimOpen(false)}
            onSubmit={handleCreateClaim}
          />

          <ReceiptModal
            expense={receiptModalExpense}
            onClose={() => setReceiptModalExpense(null)}
          />

          <ReviewClaimModal
            expense={reviewModalExpense}
            onClose={() => setReviewModalExpense(null)}
            onApprove={handleApproveClaim}
            onReject={handleRejectClaim}
            onMarkPaid={handleMarkAsPaid}
          />

          <ManageEmployeesModal
            isOpen={isManageEmployeesOpen}
            onClose={() => setIsManageEmployeesOpen(false)}
            employees={employees}
            onAddEmployee={handleAddEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        </>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
