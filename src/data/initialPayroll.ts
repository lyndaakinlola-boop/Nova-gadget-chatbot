import type { PayrollRecord } from '../types';
import { INITIAL_STAFF } from './initialStaff';

export const INITIAL_PAYROLL: PayrollRecord[] = (() => {
  const records: PayrollRecord[] = [];
  let seq = 1;

  // October & November Paid, December Unpaid (pending processing)
  const months: Array<{ month: string; status: 'Paid' | 'Unpaid'; paymentDate?: string }> = [
    { month: '2026-10', status: 'Paid', paymentDate: '2026-10-30' },
    { month: '2026-11', status: 'Paid', paymentDate: '2026-11-30' },
    { month: '2026-12', status: 'Unpaid' },
  ];

  for (const m of months) {
    INITIAL_STAFF.forEach((emp, idx) => {
      const bonus = emp.department === 'Sales' && m.month !== '2026-10' ? 10000 : 0;
      const deductions = idx === 4 && m.month === '2026-11' ? 5000 : 0; // Approved advance repayment
      const grossPay = emp.basicSalary + emp.allowances + bonus;
      const netPay = grossPay - deductions;

      records.push({
        id: `PAY-${String(seq).padStart(4, '0')}`,
        employeeId: emp.id,
        payrollMonth: m.month,
        basicSalary: emp.basicSalary,
        allowances: emp.allowances,
        bonus,
        deductions,
        grossPay,
        netPay,
        paymentStatus: m.status,
        paymentDate: m.paymentDate,
        notes: deductions > 0 ? 'Approved salary advance deduction' : undefined,
      });
      seq++;
    });
  }

  return records;
})();
