import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  Edit3,
  Eye,
  MinusCircle,
  Plus,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { calculatePayrollPay } from '../../services/calculations/businessCalculations';
import { BUSINESS_CURRENT_DATE, formatCurrency, formatDate } from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { PayrollRecord } from '../../types';

export const PayrollPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    settings,
    payroll,
    staff,
    processPayroll,
    updatePayroll,
    markPayrollPaid,
    markPayrollUnpaid,
    addToast,
  } = useBusiness();

  const [monthFilter, setMonthFilter] = useState<string>('2026-12');
  const [empFilter, setEmpFilter] = useState<string>(searchParams.get('employee') ?? 'ALL');

  const [processOpen, setProcessOpen] = useState(false);
  const [editing, setEditing] = useState<PayrollRecord | null>(null);
  const [viewing, setViewing] = useState<PayrollRecord | null>(null);
  const [payTarget, setPayTarget] = useState<PayrollRecord | null>(null);
  const [unpayTarget, setUnpayTarget] = useState<PayrollRecord | null>(null);

  const [formEmpId, setFormEmpId] = useState(staff[0]?.id ?? 'EMP-001');
  const [formMonth, setFormMonth] = useState('2026-12');
  const [formBasic, setFormBasic] = useState(staff[0]?.basicSalary ?? 180000);
  const [formAllowances, setFormAllowances] = useState(staff[0]?.allowances ?? 35000);
  const [formBonus, setFormBonus] = useState(0);
  const [formDeductions, setFormDeductions] = useState(0);
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const emp = searchParams.get('employee');
    if (emp) {
      setEmpFilter(emp);
      setMonthFilter('ALL');
    }
  }, [searchParams]);

  const staffMap = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);

  const availableMonths = useMemo(() => {
    const set = new Set(payroll.map((p) => p.payrollMonth));
    set.add('2026-12');
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [payroll]);

  const filtered = useMemo(() => {
    return payroll.filter((p) => {
      if (monthFilter !== 'ALL' && p.payrollMonth !== monthFilter) return false;
      if (empFilter !== 'ALL' && p.employeeId !== empFilter) return false;
      return true;
    });
  }, [payroll, monthFilter, empFilter]);

  const summary = useMemo(() => {
    const totalPayroll = filtered.reduce((s, p) => s + p.netPay, 0);
    const paid = filtered
      .filter((p) => p.paymentStatus === 'Paid')
      .reduce((s, p) => s + p.netPay, 0);
    const unpaid = filtered
      .filter((p) => p.paymentStatus === 'Unpaid')
      .reduce((s, p) => s + p.netPay, 0);
    const deductions = filtered.reduce((s, p) => s + p.deductions, 0);
    return { totalPayroll, paid, unpaid, deductions };
  }, [filtered]);

  const liveCalc = calculatePayrollPay({
    basicSalary: formBasic,
    allowances: formAllowances,
    bonus: formBonus,
    deductions: formDeductions,
  });

  const openProcess = () => {
    const emp = staff[0];
    setEditing(null);
    setFormEmpId(emp?.id ?? 'EMP-001');
    setFormMonth('2026-12');
    setFormBasic(emp?.basicSalary ?? 0);
    setFormAllowances(emp?.allowances ?? 0);
    setFormBonus(0);
    setFormDeductions(0);
    setFormNotes('');
    setFormError(null);
    setProcessOpen(true);
  };

  const openEdit = (rec: PayrollRecord) => {
    setEditing(rec);
    setFormEmpId(rec.employeeId);
    setFormMonth(rec.payrollMonth);
    setFormBasic(rec.basicSalary);
    setFormAllowances(rec.allowances);
    setFormBonus(rec.bonus);
    setFormDeductions(rec.deductions);
    setFormNotes(rec.notes ?? '');
    setFormError(null);
    setProcessOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      if (editing) {
        await updatePayroll({
          ...editing,
          basicSalary: formBasic,
          allowances: formAllowances,
          bonus: formBonus,
          deductions: formDeductions,
          notes: formNotes.trim() || undefined,
        });
        addToast({ type: 'success', title: `Updated ${editing.id}` });
      } else {
        const created = await processPayroll({
          employeeId: formEmpId,
          payrollMonth: formMonth,
          basicSalary: formBasic,
          allowances: formAllowances,
          bonus: formBonus,
          deductions: formDeductions,
          notes: formNotes.trim() || undefined,
        });
        addToast({ type: 'success', title: `Payroll ${created.id} created` });
      }
      setProcessOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save payroll record.');
    }
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const rows = filtered.map((p) => ({
      'Payroll ID': p.id,
      Employee: staffMap.get(p.employeeId)?.fullName ?? p.employeeId,
      Month: p.payrollMonth,
      'Basic Salary': p.basicSalary,
      Allowances: p.allowances,
      Bonus: p.bonus,
      Deductions: p.deductions,
      'Gross Pay': p.grossPay,
      'Net Pay': p.netPay,
      Status: p.paymentStatus,
      'Payment Date': p.paymentDate ?? '',
    }));
    if (format === 'csv') exportToCSV(rows, 'glow-beauty-payroll.csv');
    else exportToExcel(rows, 'glow-beauty-payroll.xlsx', 'Payroll');
    addToast({ type: 'success', title: `Exported ${rows.length} payroll records` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Payroll</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Monthly salary calculation with explicit allowances, bonuses, and approved deductions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> Excel
          </button>
          <button
            type="button"
            onClick={openProcess}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
          >
            <Plus className="h-4 w-4" /> Process Payroll
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Total Net Payroll" value={formatCurrency(summary.totalPayroll)} subtitle="For filtered period" icon={Wallet} tone="navy" />
        <KpiCard title="Paid" value={formatCurrency(summary.paid)} subtitle="Marked settled" icon={CheckCircle2} tone="green" />
        <KpiCard title="Unpaid" value={formatCurrency(summary.unpaid)} subtitle="Awaiting disbursement" icon={Clock} tone="amber" />
        <KpiCard title="Approved Deductions" value={formatCurrency(summary.deductions)} subtitle="Explicit deductions only" icon={MinusCircle} tone="red" />
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs">
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Months</option>
          {availableMonths.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={empFilter}
          onChange={(e) => setEmpFilter(e.target.value)}
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Employees</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>
              {s.fullName}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
              <tr>
                <th className="px-4 py-3 font-medium">Employee</th>
                <th className="px-4 py-3 font-medium">Month</th>
                <th className="px-4 py-3 font-medium">Basic</th>
                <th className="px-4 py-3 font-medium">Allowances</th>
                <th className="px-4 py-3 font-medium">Bonus</th>
                <th className="px-4 py-3 font-medium">Deductions</th>
                <th className="px-4 py-3 font-medium">Gross Pay</th>
                <th className="px-4 py-3 font-medium">Net Pay</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DED1]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF7F0]">
                  <td className="px-4 py-3 font-medium text-[#302820]">
                    {staffMap.get(p.employeeId)?.fullName ?? p.employeeId}
                  </td>
                  <td className="px-4 py-3 text-[#8A7B6B]">{p.payrollMonth}</td>
                  <td className="px-4 py-3 text-[#302820]">{formatCurrency(p.basicSalary)}</td>
                  <td className="px-4 py-3 text-[#8A7B6B]">{formatCurrency(p.allowances)}</td>
                  <td className="px-4 py-3 text-[#27845B]">{formatCurrency(p.bonus)}</td>
                  <td className="px-4 py-3 text-[#C94C4C]">{formatCurrency(p.deductions)}</td>
                  <td className="px-4 py-3 font-medium text-[#302820]">
                    {formatCurrency(p.grossPay)}
                  </td>
                  <td className="px-4 py-3 font-bold text-[#302820]">
                    {formatCurrency(p.netPay)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.paymentStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewing(p)}
                        title="View Breakdown"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#C6A46A]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        title="Edit Payroll"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {p.paymentStatus === 'Unpaid' ? (
                        <button
                          type="button"
                          onClick={() => setPayTarget(p)}
                          title="Mark as Paid"
                          className="rounded-lg p-1.5 text-[#27845B] hover:bg-[#27845B]/10"
                        >
                          <DollarSign className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setUnpayTarget(p)}
                          title="Mark as Unpaid"
                          className="rounded-lg p-1.5 text-[#C58A32] hover:bg-[#C58A32]/10"
                        >
                          <RotateCcw className="h-4 w-4" />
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

      {/* Process/Edit Payroll Modal */}
      <Modal
        open={processOpen}
        onClose={() => setProcessOpen(false)}
        title={editing ? `Edit Payroll (${editing.id})` : 'Process Monthly Payroll'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setProcessOpen(false)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="payroll-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Save Payroll
            </button>
          </>
        }
      >
        <form id="payroll-form" onSubmit={handleSave} className="space-y-3">
          {formError && (
            <div className="rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3 py-2 text-xs text-[#C94C4C]">
              {formError}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Employee</label>
              <select
                value={formEmpId}
                disabled={Boolean(editing)}
                onChange={(e) => {
                  const emp = staffMap.get(e.target.value);
                  setFormEmpId(e.target.value);
                  if (emp) {
                    setFormBasic(emp.basicSalary);
                    setFormAllowances(emp.allowances);
                  }
                }}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Payroll Month</label>
              <input
                type="month"
                required
                disabled={Boolean(editing)}
                value={formMonth}
                onChange={(e) => setFormMonth(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Basic Salary (₦)</label>
              <input
                type="number"
                min={0}
                value={formBasic}
                onChange={(e) => setFormBasic(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Allowances (₦)</label>
              <input
                type="number"
                min={0}
                value={formAllowances}
                onChange={(e) => setFormAllowances(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Bonus (₦)</label>
              <input
                type="number"
                min={0}
                value={formBonus}
                onChange={(e) => setFormBonus(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Approved Deductions (₦)</label>
              <input
                type="number"
                min={0}
                value={formDeductions}
                onChange={(e) => setFormDeductions(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-3.5 text-sm">
            <div className="flex justify-between text-[#8A7B6B]">
              <span>Gross Pay (Basic + Allowances + Bonus)</span>
              <span className="font-medium text-[#302820]">{formatCurrency(liveCalc.grossPay)}</span>
            </div>
            <div className="mt-1 flex justify-between text-base font-bold text-[#302820]">
              <span>Net Pay (Gross − Deductions)</span>
              <span>{formatCurrency(liveCalc.netPay)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#302820]">Notes</label>
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
        </form>
      </Modal>

      {/* View Payroll Breakdown Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={`Payslip — ${viewing ? staffMap.get(viewing.employeeId)?.fullName ?? '' : ''}`}
        subtitle={viewing ? `${viewing.id} • ${viewing.payrollMonth}` : undefined}
        size="sm"
      >
        {viewing && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#8A7B6B]">Basic Salary</span>
              <span>{formatCurrency(viewing.basicSalary)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8A7B6B]">Allowances</span>
              <span>{formatCurrency(viewing.allowances)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8A7B6B]">Bonus</span>
              <span className="text-[#27845B]">+{formatCurrency(viewing.bonus)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E7DED1] pt-2 font-medium">
              <span>Gross Pay</span>
              <span>{formatCurrency(viewing.grossPay)}</span>
            </div>
            <div className="flex justify-between text-[#C94C4C]">
              <span>Approved Deductions</span>
              <span>−{formatCurrency(viewing.deductions)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E7DED1] pt-2 text-base font-bold text-[#302820]">
              <span>Net Pay</span>
              <span>{formatCurrency(viewing.netPay)}</span>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs text-[#8A7B6B]">
              <span>Status: <StatusBadge status={viewing.paymentStatus} /></span>
              {viewing.paymentDate && (
                <span>Paid on {formatDate(viewing.paymentDate, settings.dateFormat)}</span>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        onConfirm={async () => {
          if (!payTarget) return;
          await markPayrollPaid(payTarget.id, BUSINESS_CURRENT_DATE);
          addToast({
            type: 'success',
            title: `Marked ${payTarget.id} as Paid`,
            description: 'Local demo payroll record updated.',
          });
          setPayTarget(null);
        }}
        title="Mark Payroll as Paid"
        message={`Mark ${payTarget?.id} (${formatCurrency(payTarget?.netPay ?? 0)}) as Paid? This updates the local demo record (no real bank transfer is executed).`}
        confirmLabel="Mark as Paid"
        tone="primary"
      />

      <ConfirmDialog
        open={Boolean(unpayTarget)}
        onClose={() => setUnpayTarget(null)}
        onConfirm={async () => {
          if (!unpayTarget) return;
          await markPayrollUnpaid(unpayTarget.id);
          addToast({ type: 'info', title: `Marked ${unpayTarget.id} as Unpaid` });
          setUnpayTarget(null);
        }}
        title="Mark Payroll as Unpaid"
        message={`Revert ${unpayTarget?.id} to Unpaid status?`}
        confirmLabel="Mark Unpaid"
        tone="danger"
      />
    </div>
  );
};
