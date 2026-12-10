import React, { useState } from 'react';
import { X, UserPlus, Users, Trash2, AlertCircle, Building2 } from 'lucide-react';
import { DEPARTMENTS } from '../services/employeeService';
import { DEMO_USERS } from '../data/seedData';

export function ManageEmployeesModal({
  isOpen,
  onClose,
  employees,
  onAddEmployee,
  onDeleteEmployee,
}) {
  const suggestedNextCode = `EMP-${1042 + employees.length}`;

  const [name, setName] = useState('');
  const [employeeCode, setEmployeeCode] = useState(suggestedNextCode);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter the employee full name.');
      return;
    }
    if (!employeeCode.trim()) {
      setError('Please enter an employee code (e.g. EMP-1043).');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onAddEmployee({
        name,
        employeeCode,
        department,
        title: title.trim() || 'Team Member',
      });
      setName('');
      setTitle('');
      setEmployeeCode(`EMP-${1043 + employees.length}`);
    } catch (err) {
      setError(err.message || 'Could not add employee.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Employee Directory
              </h2>
              <p className="text-xs text-slate-500">
                Add employees so they can submit expense claims &amp; appear in approvals
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 overflow-y-auto md:grid-cols-12">
          {/* Left: Add New Employee Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 border-b border-slate-200 p-6 md:col-span-5 md:border-b-0 md:border-r"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <UserPlus className="h-4 w-4 text-indigo-600" />
              <span>Add New Employee</span>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ananya Sharma"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Employee Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="EMP-1043"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Job Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Product Designer"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              <span>{isSubmitting ? 'Adding...' : 'Add Employee'}</span>
            </button>
          </form>

          {/* Right: Current Employees List */}
          <div className="bg-slate-50/60 p-6 md:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Employees ({employees.length})
              </h3>
            </div>

            <div className="space-y-2.5">
              {employees.map((emp) => {
                const isDefault = emp.id === DEMO_USERS.employee.id;
                return (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                        {emp.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {emp.name}
                          </p>
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                            {emp.employeeCode}
                          </span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                          <Building2 className="h-3 w-3 shrink-0 text-slate-400" />
                          <span>
                            {emp.department} • {emp.title}
                          </span>
                        </p>
                      </div>
                    </div>

                    {isDefault ? (
                      <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700">
                        Primary Demo
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onDeleteEmployee(emp.id)}
                        title="Remove employee"
                        className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
