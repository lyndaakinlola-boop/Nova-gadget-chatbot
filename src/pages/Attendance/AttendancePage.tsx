import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  Clock,
  Download,
  Edit3,
  List,
  LogIn,
  LogOut,
  Plus,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import {
  BUSINESS_CURRENT_DATE,
  calculateHoursWorked,
  formatDate,
} from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { AttendanceRecord, AttendanceStatus } from '../../types';

const LATENESS_SUGGESTIONS = [
  'Transportation delay',
  'Personal emergency',
  'Medical appointment',
  'Family emergency',
  'Other',
];

function getNowTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function getWorkingMinutes(clockIn: string, clockOut: string): number {
  if (!clockIn || !clockOut || clockIn === '-' || clockOut === '-') return 0;
  const [inH, inM] = clockIn.split(':').map(Number);
  const [outH, outM] = clockOut.split(':').map(Number);
  if (Number.isNaN(inH) || Number.isNaN(inM) || Number.isNaN(outH) || Number.isNaN(outM)) return 0;
  const diff = outH * 60 + outM - (inH * 60 + inM);
  return diff > 0 ? diff : 0;
}

export const AttendancePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    settings,
    attendance,
    staff,
    clockInStaff,
    clockOutStaff,
    recordAttendance,
    updateAttendance,
    deleteAttendance,
    addToast,
  } = useBusiness();

  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [empFilter, setEmpFilter] = useState(searchParams.get('employee') ?? 'ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [selectedDate, setSelectedDate] = useState(BUSINESS_CURRENT_DATE);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Quick Clock-In / Clock-Out Panel
  const activeStaff = useMemo(() => staff.filter((s) => s.status !== 'Archived'), [staff]);
  const [quickEmpId, setQuickEmpId] = useState(activeStaff[0]?.id ?? 'EMP-001');
  const [quickDate, setQuickDate] = useState(BUSINESS_CURRENT_DATE);
  const [quickTime, setQuickTime] = useState(getNowTimeHHMM);
  const [latenessReason, setLatenessReason] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);

  // Manual Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AttendanceRecord | null>(null);

  const [formEmpId, setFormEmpId] = useState(staff[0]?.id ?? 'EMP-001');
  const [formDate, setFormDate] = useState(BUSINESS_CURRENT_DATE);
  const [formIn, setFormIn] = useState('08:55');
  const [formOut, setFormOut] = useState('19:00');
  const [formStatus, setFormStatus] = useState<AttendanceStatus>('Present');
  const [formLateReason, setFormLateReason] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const emp = searchParams.get('employee');
    if (emp) setEmpFilter(emp);
  }, [searchParams]);

  const staffMap = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);

  const quickExistingRecord = useMemo(
    () => attendance.find((a) => a.employeeId === quickEmpId && a.date === quickDate),
    [attendance, quickEmpId, quickDate]
  );

  const isQuickLate = quickTime > settings.lateArrivalThreshold;

  const dashboardSummary = useMemo(() => {
    const todayRecs = attendance.filter((a) => a.date === BUSINESS_CURRENT_DATE);
    const totalMins = todayRecs.reduce((sum, a) => sum + getWorkingMinutes(a.clockIn, a.clockOut), 0);
    const totalHrsStr = `${Math.floor(totalMins / 60)}h ${String(totalMins % 60).padStart(2, '0')}m`;
    return {
      present: todayRecs.filter((a) => a.status === 'Present').length,
      late: todayRecs.filter((a) => a.status === 'Late').length,
      absent: todayRecs.filter((a) => a.status === 'Absent').length,
      onLeave: todayRecs.filter((a) => a.status === 'On Leave').length,
      activeNotClockedOut: todayRecs.filter(
        (a) => a.clockIn !== '-' && a.clockOut === '-' && (a.status === 'Present' || a.status === 'Late')
      ).length,
      totalWorkingHours: totalHrsStr,
    };
  }, [attendance]);

  const filtered = useMemo(() => {
    return attendance.filter((a) => {
      if (empFilter !== 'ALL' && a.employeeId !== empFilter) return false;
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (dateFilter && a.date !== dateFilter) return false;
      if (monthFilter && !a.date.startsWith(monthFilter)) return false;
      return true;
    });
  }, [attendance, empFilter, statusFilter, dateFilter, monthFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const calendarDays = useMemo(() => {
    const days: string[] = [];
    for (let d = 1; d <= 31; d++) {
      days.push(`2026-12-${String(d).padStart(2, '0')}`);
    }
    return days;
  }, []);

  const handleClockIn = async () => {
    setQuickError(null);
    try {
      const rec = await clockInStaff({
        employeeId: quickEmpId,
        date: quickDate,
        clockInTime: quickTime,
        latenessReason: isQuickLate ? latenessReason : undefined,
      });
      const empName = staffMap.get(quickEmpId)?.fullName ?? quickEmpId;
      addToast({
        type: 'success',
        title: `${empName} clocked in`,
        description: `Recorded ${rec.clockIn} (${rec.status}) on ${formatDate(rec.date, settings.dateFormat)}.`,
      });
      setLatenessReason('');
    } catch (err) {
      setQuickError(err instanceof Error ? err.message : 'Unable to clock in.');
    }
  };

  const handleClockOut = async () => {
    setQuickError(null);
    try {
      const rec = await clockOutStaff({
        employeeId: quickEmpId,
        date: quickDate,
        clockOutTime: quickTime,
      });
      const empName = staffMap.get(quickEmpId)?.fullName ?? quickEmpId;
      addToast({
        type: 'success',
        title: `${empName} clocked out`,
        description: `Clocked out at ${rec.clockOut} • Working hours: ${calculateHoursWorked(rec.clockIn, rec.clockOut)}.`,
      });
    } catch (err) {
      setQuickError(err instanceof Error ? err.message : 'Unable to clock out.');
    }
  };

  const openAdd = () => {
    setEditing(null);
    setFormEmpId(staff[0]?.id ?? 'EMP-001');
    setFormDate(BUSINESS_CURRENT_DATE);
    setFormIn('08:55');
    setFormOut('19:00');
    setFormStatus('Present');
    setFormLateReason('');
    setFormNotes('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (rec: AttendanceRecord) => {
    setEditing(rec);
    setFormEmpId(rec.employeeId);
    setFormDate(rec.date);
    setFormIn(rec.clockIn);
    setFormOut(rec.clockOut);
    setFormStatus(rec.status);
    setFormLateReason(rec.latenessReason ?? '');
    setFormNotes(rec.notes ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      if (editing) {
        await updateAttendance({
          ...editing,
          employeeId: formEmpId,
          date: formDate,
          clockIn: formStatus === 'Absent' || formStatus === 'On Leave' ? '-' : formIn,
          clockOut: formStatus === 'Absent' || formStatus === 'On Leave' ? '-' : formOut,
          status: formStatus,
          latenessReason: formStatus === 'Late' ? formLateReason.trim() || undefined : undefined,
          notes: formNotes.trim() || undefined,
        });
        addToast({ type: 'success', title: 'Attendance updated' });
      } else {
        await recordAttendance({
          employeeId: formEmpId,
          date: formDate,
          clockIn: formStatus === 'Absent' || formStatus === 'On Leave' ? '-' : formIn,
          clockOut: formStatus === 'Absent' || formStatus === 'On Leave' ? '-' : formOut,
          status: formStatus,
          latenessReason: formStatus === 'Late' ? formLateReason.trim() || undefined : undefined,
          notes: formNotes.trim() || undefined,
        });
        addToast({ type: 'success', title: 'Attendance recorded' });
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save attendance.');
    }
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const rows = filtered.map((a) => ({
      ID: a.id,
      Employee: staffMap.get(a.employeeId)?.fullName ?? a.employeeId,
      'Employee ID': a.employeeId,
      Date: a.date,
      'Clock In': a.clockIn,
      'Clock Out': a.clockOut,
      'Working Hours': calculateHoursWorked(a.clockIn, a.clockOut),
      Status: a.status,
      'Lateness Reason': a.latenessReason ?? '',
      Notes: a.notes ?? '',
    }));
    if (format === 'csv') exportToCSV(rows, 'glow-beauty-attendance.csv');
    else exportToExcel(rows, 'glow-beauty-attendance.xlsx', 'Attendance');
    addToast({ type: 'success', title: `Exported ${rows.length} attendance records` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Attendance</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Staff Clock-In / Clock-Out, working hours calculation, and lateness tracking (separate from payroll).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E7DED1] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                viewMode === 'table' ? 'bg-[#C6A46A] text-white' : 'text-[#8A7B6B]'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                viewMode === 'calendar' ? 'bg-[#C6A46A] text-white' : 'text-[#8A7B6B]'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" /> Calendar
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]/60"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3.5 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]/60"
          >
            <Plus className="h-4 w-4 text-[#A98245]" /> Manual Entry
          </button>
        </div>
      </div>

      {/* Staff Clock-In / Clock-Out Station */}
      <div className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#302820]">Staff Clock-In &amp; Clock-Out</h2>
            <p className="text-xs text-[#8A7B6B]">
              Demo manager station • Scheduled start: {settings.lateArrivalThreshold} (arrivals after this require a lateness reason)
            </p>
          </div>
          {quickExistingRecord && (
            <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs font-medium text-[#302820]">
              Status on {formatDate(quickDate, settings.dateFormat)}: <strong>{quickExistingRecord.status}</strong> (In: {quickExistingRecord.clockIn}, Out: {quickExistingRecord.clockOut})
            </span>
          )}
        </div>

        {quickError && (
          <div className="mb-3 rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3.5 py-2 text-xs text-[#C94C4C]">
            {quickError}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-[#302820]">Employee</label>
            <select
              value={quickEmpId}
              onChange={(e) => {
                setQuickEmpId(e.target.value);
                setQuickError(null);
              }}
              aria-label="Select employee for clock in or out"
              className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm text-[#302820]"
            >
              {activeStaff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#302820]">Work Date</label>
            <input
              type="date"
              value={quickDate}
              onChange={(e) => {
                setQuickDate(e.target.value);
                setQuickError(null);
              }}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm text-[#302820]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#302820]">Local Time</label>
            <input
              type="time"
              value={quickTime}
              onChange={(e) => {
                setQuickTime(e.target.value);
                setQuickError(null);
              }}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm text-[#302820]"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleClockIn}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#C6A46A] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              <LogIn className="h-4 w-4" /> Clock In
            </button>
            <button
              type="button"
              onClick={handleClockOut}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#302820] bg-[#302820] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#463B30]"
            >
              <LogOut className="h-4 w-4" /> Clock Out
            </button>
          </div>
        </div>

        {/* Lateness Reason Section when arriving after threshold and not yet clocked in */}
        {!quickExistingRecord && isQuickLate && (
          <div className="mt-4 rounded-lg border border-[#C58A32]/30 bg-[#C58A32]/8 p-3.5 space-y-2.5">
            <p className="text-xs font-semibold text-[#C58A32]">
              Late Arrival Detected (after {settings.lateArrivalThreshold}) — Please provide a reason:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {LATENESS_SUGGESTIONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setLatenessReason(reason)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    latenessReason === reason
                      ? 'border-[#C58A32] bg-[#C58A32] text-white'
                      : 'border-[#E7DED1] bg-white text-[#302820] hover:bg-[#FAF7F0]'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={latenessReason}
              onChange={(e) => setLatenessReason(e.target.value)}
              placeholder="Enter or clarify reason for late arrival..."
              aria-label="Reason for lateness"
              className="w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm text-[#302820]"
            />
          </div>
        )}
      </div>

      {/* Attendance Dashboard KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard title="Present Today" value={String(dashboardSummary.present)} subtitle={formatDate(BUSINESS_CURRENT_DATE, settings.dateFormat)} icon={UserCheck} tone="green" />
        <KpiCard title="Late Arrivals" value={String(dashboardSummary.late)} subtitle={`After ${settings.lateArrivalThreshold}`} icon={Clock} tone="amber" />
        <KpiCard title="Absent" value={String(dashboardSummary.absent)} subtitle="Today's absences" icon={UserX} tone="red" />
        <KpiCard title="On Leave" value={String(dashboardSummary.onLeave)} subtitle="Approved leave" icon={CalendarCheck} tone="gold" />
        <KpiCard title="Active Shift" value={String(dashboardSummary.activeNotClockedOut)} subtitle="Clocked in, not out" icon={LogIn} tone="espresso" />
        <KpiCard title="Working Hours" value={dashboardSummary.totalWorkingHours} subtitle="Total logged today" icon={Clock} tone="gold" />
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={empFilter}
          onChange={(e) => {
            setEmpFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by employee"
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm text-[#302820]"
        >
          <option value="ALL">All Employees</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>
              {s.fullName}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm text-[#302820]"
        >
          <option value="ALL">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Late">Late</option>
          <option value="Absent">Absent</option>
          <option value="On Leave">On Leave</option>
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by date"
          className="rounded-lg border border-[#E7DED1] px-3 py-2 text-sm text-[#302820]"
        />
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => {
              setMonthFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by month"
            className="w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm text-[#302820]"
          />
          {(empFilter !== 'ALL' || statusFilter !== 'ALL' || dateFilter || monthFilter) && (
            <button
              type="button"
              onClick={() => {
                setEmpFilter('ALL');
                setStatusFilter('ALL');
                setDateFilter('');
                setMonthFilter('');
                setPage(1);
              }}
              className="shrink-0 text-xs font-medium text-[#A98245] hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                <tr>
                  <th className="px-4 py-3 font-medium">Employee</th>
                  <th className="px-4 py-3 font-medium">Employee ID</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Clock In</th>
                  <th className="px-4 py-3 font-medium">Clock Out</th>
                  <th className="px-4 py-3 font-medium">Working Hours</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Lateness Reason</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DED1]">
                {paginated.map((a) => (
                  <tr key={a.id} className="hover:bg-[#FAF7F0]">
                    <td className="px-4 py-3 font-medium text-[#302820]">
                      {staffMap.get(a.employeeId)?.fullName ?? a.employeeId}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#8A7B6B]">{a.employeeId}</td>
                    <td className="px-4 py-3 text-[#8A7B6B] whitespace-nowrap">
                      {formatDate(a.date, settings.dateFormat)}
                    </td>
                    <td className="px-4 py-3 text-[#302820]">{a.clockIn}</td>
                    <td className="px-4 py-3 text-[#302820]">{a.clockOut}</td>
                    <td className="px-4 py-3 text-[#8A7B6B]">
                      {calculateHoursWorked(a.clockIn, a.clockOut)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#8A7B6B]">
                      {a.latenessReason || a.notes || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(a)}
                          title="Edit Attendance"
                          className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(a)}
                          title="Delete Attendance"
                          className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            pageSize={pageSize}
            totalItems={filtered.length}
            onPageChange={setPage}
            onPageSizeChange={(s) => {
              setPageSize(s);
              setPage(1);
            }}
          />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs lg:col-span-2">
            <h2 className="mb-4 text-base font-semibold text-[#302820]">December 2026 Calendar</h2>
            <div className="grid grid-cols-7 gap-2 text-center text-xs">
              {calendarDays.map((day) => {
                const dayRecs = filtered.filter((a) => a.date === day);
                const isSelected = day === selectedDate;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    className={`flex flex-col items-center justify-between rounded-lg border p-2 transition ${
                      isSelected
                        ? 'border-[#C6A46A] bg-[#C6A46A]/15'
                        : 'border-[#E7DED1] hover:bg-[#FAF7F0]'
                    }`}
                  >
                    <span className="font-semibold text-[#302820]">{day.slice(8)}</span>
                    <span className="mt-1 text-[10px] text-[#8A7B6B]">
                      {dayRecs.length > 0 ? `${dayRecs.length} logs` : '—'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs">
            <h3 className="text-base font-semibold text-[#302820]">
              Records for {formatDate(selectedDate, settings.dateFormat)}
            </h3>
            <div className="mt-3 space-y-2">
              {filtered.filter((a) => a.date === selectedDate).length === 0 ? (
                <p className="text-xs text-[#8A7B6B]">No attendance logs for this date.</p>
              ) : (
                filtered
                  .filter((a) => a.date === selectedDate)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#302820]">
                          {staffMap.get(a.employeeId)?.fullName ?? a.employeeId}
                        </p>
                        <p className="text-[#8A7B6B]">
                          {a.clockIn} – {a.clockOut}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Record/Edit Attendance Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Attendance Record' : 'Record Attendance'}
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
              form="att-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Save
            </button>
          </>
        }
      >
        <form id="att-form" onSubmit={handleSave} className="space-y-3">
          {formError && (
            <div className="rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3 py-2 text-xs text-[#C94C4C]">
              {formError}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Employee *</label>
              <select
                value={formEmpId}
                disabled={Boolean(editing)}
                onChange={(e) => setFormEmpId(e.target.value)}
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
              <label className="block text-xs font-medium text-[#302820]">Date *</label>
              <input
                type="date"
                required
                disabled={Boolean(editing)}
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Status *</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as AttendanceStatus)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Clock In</label>
              <input
                type="time"
                value={formIn === '-' ? '' : formIn}
                onChange={(e) => setFormIn(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Clock Out</label>
              <input
                type="time"
                value={formOut === '-' ? '' : formOut}
                onChange={(e) => setFormOut(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>
          {formStatus === 'Late' && (
            <div>
              <label className="block text-xs font-medium text-[#302820]">Lateness Reason</label>
              <input
                type="text"
                value={formLateReason}
                onChange={(e) => setFormLateReason(e.target.value)}
                placeholder="e.g. Transportation delay"
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          )}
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteAttendance(deleteTarget.id);
          addToast({ type: 'info', title: 'Attendance record deleted' });
          setDeleteTarget(null);
        }}
        title="Delete Attendance Record"
        message="Are you sure you want to delete this attendance record?"
        confirmLabel="Delete"
        tone="danger"
      />
    </div>
  );
};
