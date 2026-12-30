import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Archive,
  Briefcase,
  CalendarCheck,
  Edit3,
  Eye,
  Plus,
  Search,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { getStaffSalesMetrics } from '../../services/calculations/businessCalculations';
import {
  BUSINESS_CURRENT_DATE,
  formatCurrency,
  formatDate,
  getInitials,
} from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmDialog, Drawer, Modal } from '../../components/ui/Modal';
import type { Staff } from '../../types';

export const StaffPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    settings,
    staff,
    sales,
    attendance,
    payroll,
    addStaff,
    updateStaff,
    archiveStaff,
    addToast,
  } = useBusiness();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [viewing, setViewing] = useState<Staff | null>(null);
  const [profileTab, setProfileTab] = useState<'overview' | 'attendance' | 'performance' | 'payroll'>('overview');
  const [archiveTarget, setArchiveTarget] = useState<Staff | null>(null);

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Sales Associate');
  const [department, setDepartment] = useState('Sales');
  const [employmentDate, setEmploymentDate] = useState(BUSINESS_CURRENT_DATE);
  const [basicSalary, setBasicSalary] = useState(110000);
  const [allowances, setAllowances] = useState(15000);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<Staff['status']>('Active');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const summary = useMemo(() => {
    const nonArchived = staff.filter((s) => s.status !== 'Archived');
    const active = nonArchived.filter((s) => s.status === 'Active').length;
    const onLeave = nonArchived.filter((s) => s.status === 'On Leave').length;
    const depts = new Set(nonArchived.map((s) => s.department)).size;
    return { total: nonArchived.length, active, onLeave, depts };
  }, [staff]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => {
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [staff, search]);

  const openAdd = () => {
    setEditing(null);
    setFullName('');
    setRole('Sales Associate');
    setDepartment('Sales');
    setEmploymentDate(BUSINESS_CURRENT_DATE);
    setBasicSalary(110000);
    setAllowances(15000);
    setEmail('');
    setPhone('');
    setStatus('Active');
    setModalOpen(true);
  };

  const openEdit = (member: Staff) => {
    setEditing(member);
    setFullName(member.fullName);
    setRole(member.role);
    setDepartment(member.department);
    setEmploymentDate(member.employmentDate);
    setBasicSalary(member.basicSalary);
    setAllowances(member.allowances);
    setEmail(member.email);
    setPhone(member.phone ?? '');
    setStatus(member.status);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await updateStaff({
        ...editing,
        fullName: fullName.trim(),
        role: role.trim(),
        department: department.trim(),
        employmentDate,
        basicSalary,
        allowances,
        email: email.trim(),
        phone: phone.trim() || undefined,
        status,
      });
      addToast({ type: 'success', title: `Updated ${fullName}` });
    } else {
      await addStaff({
        fullName: fullName.trim(),
        role: role.trim(),
        department: department.trim(),
        employmentDate,
        basicSalary,
        allowances,
        email: email.trim(),
        phone: phone.trim() || undefined,
        status,
      });
      addToast({ type: 'success', title: `Added ${fullName} to staff` });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Staff</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Manage store employees, roles, attendance links, sales performance, and payroll.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
        >
          <Plus className="h-4 w-4" /> Add Staff
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Total Employees" value={String(summary.total)} subtitle="Non-archived team members" icon={Users} tone="navy" />
        <KpiCard title="Active Employees" value={String(summary.active)} subtitle="Currently working" icon={UserCheck} tone="green" />
        <KpiCard title="On Leave" value={String(summary.onLeave)} subtitle="Approved leave" icon={CalendarCheck} tone="amber" />
        <KpiCard title="Departments" value={String(summary.depts)} subtitle="Management, Sales, Inventory, Finance" icon={Briefcase} tone="blue" />
      </div>

      <div className="rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7B6B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search staff by name, role, or department..."
            className="w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#C6A46A] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
              <tr>
                <th className="px-4 py-3 font-medium">Employee</th>
                <th className="px-4 py-3 font-medium">Employee ID</th>
                <th className="px-4 py-3 font-medium">Job Title</th>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 font-medium">Employment Date</th>
                <th className="px-4 py-3 font-medium">Monthly Basic</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DED1]">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-[#FAF7F0]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#302820] text-xs font-semibold text-white">
                        {getInitials(emp.fullName)}
                      </div>
                      <div>
                        <p className="font-medium text-[#302820]">{emp.fullName}</p>
                        <p className="text-xs text-[#8A7B6B]">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#8A7B6B]">{emp.id}</td>
                  <td className="px-4 py-3 text-[#302820]">{emp.role}</td>
                  <td className="px-4 py-3 text-[#8A7B6B]">{emp.department}</td>
                  <td className="px-4 py-3 text-[#8A7B6B]">
                    {formatDate(emp.employmentDate, settings.dateFormat)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#302820]">
                    {formatCurrency(emp.basicSalary)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={emp.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setViewing(emp);
                          setProfileTab('overview');
                        }}
                        title="View Staff Profile"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#C6A46A]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/attendance?employee=${emp.id}`)}
                        title="View Attendance"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                      >
                        <CalendarCheck className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/payroll?employee=${emp.id}`)}
                        title="View Payroll"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                      >
                        <Wallet className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(emp)}
                        title="Edit Staff"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {emp.status !== 'Archived' && (
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(emp)}
                          title="Archive Staff"
                          className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Staff Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.fullName}` : 'Add Staff Member'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="staff-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Save Staff
            </button>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleSave} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Job Title *</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Department *</label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Employment Date</label>
              <input
                type="date"
                value={employmentDate}
                onChange={(e) => setEmploymentDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Basic Salary (₦)</label>
              <input
                type="number"
                min={0}
                value={basicSalary}
                onChange={(e) => setBasicSalary(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Allowances (₦)</label>
              <input
                type="number"
                min={0}
                value={allowances}
                onChange={(e) => setAllowances(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Staff['status'])}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Staff Profile Drawer */}
      <Drawer
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.fullName ?? ''}
        subtitle={viewing ? `${viewing.id} • ${viewing.role}` : undefined}
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="flex border-b border-[#E7DED1] gap-4 text-xs font-medium">
              {(['overview', 'attendance', 'performance', 'payroll'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setProfileTab(tab)}
                  className={`pb-2.5 capitalize border-b-2 transition ${
                    profileTab === tab
                      ? 'border-[#C6A46A] text-[#C6A46A]'
                      : 'border-transparent text-[#8A7B6B] hover:text-[#302820]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {profileTab === 'overview' && (
              <div className="rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-4 space-y-2 text-xs">
                <p className="text-[#8A7B6B]">Department: <strong className="text-[#302820]">{viewing.department}</strong></p>
                <p className="text-[#8A7B6B]">Email: <span className="text-[#302820]">{viewing.email}</span></p>
                <p className="text-[#8A7B6B]">Joined: <span className="text-[#302820]">{formatDate(viewing.employmentDate, settings.dateFormat)}</span></p>
                <p className="text-[#8A7B6B]">Basic Salary: <strong className="text-[#302820]">{formatCurrency(viewing.basicSalary)}</strong></p>
                <p className="text-[#8A7B6B]">Allowances: <span className="text-[#302820]">{formatCurrency(viewing.allowances)}</span></p>
              </div>
            )}

            {profileTab === 'attendance' && (
              <div className="space-y-2">
                {attendance
                  .filter((a) => a.employeeId === viewing.id)
                  .slice(0, 10)
                  .map((a) => (
                    <div key={a.id} className="flex items-center justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs">
                      <span>{formatDate(a.date, settings.dateFormat)}</span>
                      <span className="text-[#8A7B6B]">{a.clockIn} – {a.clockOut}</span>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
              </div>
            )}

            {profileTab === 'performance' && (() => {
              const metrics = getStaffSalesMetrics(viewing.id, sales);
              return (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[#E7DED1] p-3">
                    <p className="text-xs text-[#8A7B6B]">Sales Count</p>
                    <p className="mt-1 text-lg font-bold text-[#302820]">{metrics.transactionsCount}</p>
                  </div>
                  <div className="rounded-xl border border-[#E7DED1] p-3">
                    <p className="text-xs text-[#8A7B6B]">Revenue</p>
                    <p className="mt-1 text-lg font-bold text-[#27845B]">{formatCurrency(metrics.totalRevenue)}</p>
                  </div>
                  <div className="rounded-xl border border-[#E7DED1] p-3">
                    <p className="text-xs text-[#8A7B6B]">Units Sold</p>
                    <p className="mt-1 text-lg font-bold text-[#302820]">{metrics.unitsSold}</p>
                  </div>
                </div>
              );
            })()}

            {profileTab === 'payroll' && (
              <div className="space-y-2">
                {payroll
                  .filter((p) => p.employeeId === viewing.id)
                  .map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs">
                      <div>
                        <p className="font-semibold text-[#302820]">{p.payrollMonth}</p>
                        <p className="text-[#8A7B6B]">Net Pay: {formatCurrency(p.netPay)}</p>
                      </div>
                      <StatusBadge status={p.paymentStatus} />
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={async () => {
          if (!archiveTarget) return;
          await archiveStaff(archiveTarget.id);
          addToast({ type: 'info', title: `Archived ${archiveTarget.fullName}` });
          setArchiveTarget(null);
        }}
        title="Archive Employee"
        message={`Archive "${archiveTarget?.fullName}"? Historical attendance, sales, and payroll records will remain preserved.`}
        confirmLabel="Archive"
        tone="danger"
      />
    </div>
  );
};
