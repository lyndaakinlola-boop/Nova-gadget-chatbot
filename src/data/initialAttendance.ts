import type { AttendanceRecord, AttendanceStatus } from '../types';
import { INITIAL_STAFF } from './initialStaff';

// Generate realistic attendance for recent working days (Dec 14 - Dec 29, 2026, Mon-Sat)
const WORKING_DAYS = [
  '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19',
  '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-26',
  '2026-12-28', '2026-12-29',
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = (() => {
  const records: AttendanceRecord[] = [];
  let seq = 1;

  for (const date of WORKING_DAYS) {
    INITIAL_STAFF.forEach((emp, idx) => {
      let status: AttendanceStatus = 'Present';
      let clockIn = '08:52';
      let clockOut = '19:04';
      let notes = '';

      if (emp.id === 'EMP-007') {
        // Samuel Adebayo is On Leave in late Dec
        status = 'On Leave';
        clockIn = '-';
        clockOut = '-';
        notes = 'Approved annual leave';
      } else if ((seq + idx) % 17 === 0) {
        status = 'Late';
        clockIn = '09:28';
        clockOut = '19:05';
        notes = 'Traffic along Ikeja';
      } else if ((seq + idx) % 29 === 0) {
        status = 'Absent';
        clockIn = '-';
        clockOut = '-';
        notes = 'Called in sick';
      } else {
        const minOffset = (idx * 3 + seq) % 14;
        clockIn = `08:${String(45 + minOffset).padStart(2, '0')}`;
        clockOut = `19:${String((idx * 2) % 12).padStart(2, '0')}`;
      }

      records.push({
        id: `ATT-${String(seq).padStart(4, '0')}`,
        employeeId: emp.id,
        date,
        clockIn,
        clockOut,
        status,
        notes: notes || undefined,
      });
      seq++;
    });
  }

  return records;
})();
