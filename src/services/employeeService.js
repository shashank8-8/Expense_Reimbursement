import { DEMO_USERS } from '../data/seedData';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const EMPLOYEES_STORAGE_KEY = 'finflow_employees_v1';

export const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Sales & Marketing',
  'Operations',
  'Finance',
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getDefaultEmployees() {
  return [
    {
      id: DEMO_USERS.employee.id,
      name: DEMO_USERS.employee.name,
      employeeCode: DEMO_USERS.employee.employeeCode,
      department: DEMO_USERS.employee.department,
      title: DEMO_USERS.employee.title,
      avatarInitials: DEMO_USERS.employee.avatarInitials,
      createdAt: '2026-12-01T09:00:00Z',
    },
  ];
}

function toDbRow(emp) {
  return {
    id: emp.id,
    name: emp.name,
    employee_code: emp.employeeCode,
    department: emp.department,
    title: emp.title,
    avatar_initials: emp.avatarInitials,
    created_at: emp.createdAt || new Date().toISOString(),
  };
}

function fromDbRow(row) {
  return {
    id: row.id,
    name: row.name,
    employeeCode: row.employee_code,
    department: row.department,
    title: row.title,
    avatarInitials: row.avatar_initials,
    createdAt: row.created_at,
  };
}

function readLocal() {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) {
      const seed = getDefaultEmployees();
      localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : getDefaultEmployees();
  } catch {
    return getDefaultEmployees();
  }
}

function writeLocal(list) {
  try {
    localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to persist employees in localStorage:', err);
  }
}

export const employeeService = {
  async getEmployees() {
    const primary = getDefaultEmployees()[0];

    if (!isSupabaseConfigured) {
      const local = readLocal();
      const idx = local.findIndex((e) => e.id === primary.id);
      if (idx !== -1 && local[idx].name !== primary.name) {
        local[idx] = { ...local[idx], ...primary };
        writeLocal(local);
      }
      return local;
    }

    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      // If employees table hasn't been created yet in Supabase, gracefully fall back
      console.warn('Supabase employees query failed, using localStorage:', error.message);
      return readLocal();
    }

    if (!data || data.length === 0) {
      const seed = getDefaultEmployees();
      await supabase.from('employees').insert(seed.map(toDbRow));
      return seed;
    }

    const mapped = data.map(fromDbRow);
    const existingPrimary = mapped.find((e) => e.id === primary.id);
    if (
      existingPrimary &&
      (existingPrimary.name !== primary.name ||
        existingPrimary.title !== primary.title ||
        existingPrimary.employeeCode !== primary.employeeCode)
    ) {
      await supabase
        .from('employees')
        .update({
          name: primary.name,
          title: primary.title,
          department: primary.department,
          employee_code: primary.employeeCode,
          avatar_initials: primary.avatarInitials,
        })
        .eq('id', primary.id);

      return mapped.map((e) =>
        e.id === primary.id ? { ...e, ...primary } : e
      );
    }

    return mapped;
  },

  async addEmployee({ name, employeeCode, department, title }) {
    const trimmedName = name.trim();
    const trimmedCode = employeeCode.trim().toUpperCase();
    const trimmedTitle = (title || 'Team Member').trim();

    if (!trimmedName) throw new Error('Employee name is required.');
    if (!trimmedCode) throw new Error('Employee code is required.');

    const newEmployee = {
      id: `emp-${Date.now().toString(36)}`,
      name: trimmedName,
      employeeCode: trimmedCode,
      department: department || 'Engineering',
      title: trimmedTitle,
      avatarInitials: getInitials(trimmedName),
      createdAt: new Date().toISOString(),
    };

    if (!isSupabaseConfigured) {
      const current = readLocal();
      if (current.some((e) => e.employeeCode.toLowerCase() === trimmedCode.toLowerCase())) {
        throw new Error(`Employee code ${trimmedCode} already exists.`);
      }
      const updated = [...current, newEmployee];
      writeLocal(updated);
      return { employee: newEmployee, employees: updated };
    }

    const { data, error } = await supabase
      .from('employees')
      .insert([toDbRow(newEmployee)])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`Employee code ${trimmedCode} already exists.`);
      }
      throw error;
    }

    const employees = await this.getEmployees();
    return { employee: fromDbRow(data), employees };
  },

  async deleteEmployee(id) {
    if (id === DEMO_USERS.employee.id) {
      throw new Error('Default demo employee cannot be removed.');
    }

    if (!isSupabaseConfigured) {
      const current = readLocal();
      const updated = current.filter((e) => e.id !== id);
      writeLocal(updated);
      return updated;
    }

    const { error } = await supabase.from('employees').delete().eq('id', id);
    if (error) throw error;
    return this.getEmployees();
  },
};
