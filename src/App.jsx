import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  collection,
  getDocs,
} from 'firebase/firestore';
import {
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Trash2,
  Mail,
  Send,
  Edit3,
  HeartPulse,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Copy,
  Check,
  FileText,
  Briefcase,
  RefreshCw,
  ExternalLink,
  X,
  Info,
  Sparkles,
  CalendarDays,
  ShieldCheck,
} from 'lucide-react';

// ============================================================================
// SAFE FIREBASE INITIALIZATION
// ============================================================================
const LIVE_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCo4gmboV9sn4Y8PgT5h1ADHU04RV7PEOw',
  authDomain: 'kniakrls-pto.firebaseapp.com',
  projectId: 'kniakrls-pto',
  storageBucket: 'kniakrls-pto.firebasestorage.app',
  messagingSenderId: '742036028607',
  appId: '1:742036028607:web:a37c048100a07593d75a0a',
};

let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'kniakrls-pto-live';

try {
  const firebaseConfig =
    typeof __firebase_config !== 'undefined' && __firebase_config
      ? typeof __firebase_config === 'string'
        ? JSON.parse(__firebase_config)
        : __firebase_config
      : LIVE_FIREBASE_CONFIG;
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.warn('Firebase not configured, running in local state mode:', err);
}

// ============================================================================
// INITIAL 2027 SEED DATA
// ============================================================================
const INITIAL_2027_DATA = {
  years: [2027],
  activeYear: 2027,
  employeesByYear: {
    2027: [
      {
        id: 'emp-1',
        name: 'Trevor Castle',
        role: 'Operations / News Director',
        email: 'trevorcastle@kniakrls.com',
        supervisorEmail: '',
        hireDate: '2018-04-12',
        birthday: '1985-05-14',
        startingPto: 20,
        bonusHistory: [],
        sickLogs: [],
      },
      {
        id: 'emp-2',
        name: 'Sarah Jenkins',
        role: 'Morning Show Co-Host',
        email: 'sarah.jenkins@kniakrls.com',
        supervisorEmail: '',
        hireDate: '2021-06-01',
        birthday: '1993-01-22',
        startingPto: 15,
        bonusHistory: [{ date: '2027-01-10', days: 1, reason: 'Remote Broadcast Weekend Coverage' }],
        sickLogs: [
          { id: 'sick-1', date: '2027-01-14', amount: 0.5, period: 'PM' },
        ],
      },
      {
        id: 'emp-3',
        name: 'Marcus Vance',
        role: 'Sports Director',
        email: 'marcus.vance@kniakrls.com',
        supervisorEmail: '',
        hireDate: '2020-08-15',
        birthday: '1990-03-08',
        startingPto: 15,
        bonusHistory: [],
        sickLogs: [],
      },
      {
        id: 'emp-4',
        name: 'Elena Rostova',
        role: 'Account Executive',
        email: 'elena.rostova@kniakrls.com',
        supervisorEmail: '',
        hireDate: '2023-02-20',
        birthday: '1995-09-19',
        startingPto: 12,
        bonusHistory: [],
        sickLogs: [],
      },
      {
        id: 'emp-5',
        name: 'Devon Brooks',
        role: 'Broadcast Engineer & Producer',
        email: 'devon.brooks@kniakrls.com',
        supervisorEmail: '',
        hireDate: '2024-09-10',
        birthday: '1997-11-02',
        startingPto: 10,
        bonusHistory: [],
        sickLogs: [],
      },
      {
        id: 'emp-6',
        name: 'Chloe Miller',
        role: 'Digital Content & Traffic',
        email: 'chloe.miller@kniakrls.com',
        supervisorEmail: '',
        hireDate: '2025-11-03',
        birthday: '1999-07-27',
        startingPto: 10,
        bonusHistory: [],
        sickLogs: [],
      },
    ],
  },
  requests: [
    {
      id: 'req-101',
      year: 2027,
      employeeId: 'emp-3',
      employeeName: 'Marcus Vance',
      employeeEmail: 'marcus.vance@kniakrls.com',
      status: 'approved',
      submittedAt: '2027-01-04T09:15:00Z',
      reviewedAt: '2027-01-04T11:30:00Z',
      managerNote: 'Approved — high school basketball coverage arranged.',
      notes: 'Winter family trip to Colorado.',
      entries: [
        {
          id: 'ent-1',
          mode: 'range',
          startDate: '2027-01-18',
          endDate: '2027-01-20',
          dayType: 'full',
          days: 3,
          category: 'pto',
        },
      ],
    },
    {
      id: 'req-102',
      year: 2027,
      employeeId: 'emp-2',
      employeeName: 'Sarah Jenkins',
      employeeEmail: 'sarah.jenkins@kniakrls.com',
      status: 'pending',
      submittedAt: '2027-01-08T14:20:00Z',
      reviewedAt: null,
      managerNote: '',
      notes: 'Long weekend wedding out of state (skipping Sat/Sun since we are already off).',
      entries: [
        {
          id: 'ent-2a',
          mode: 'single',
          startDate: '2027-02-12',
          endDate: '2027-02-12',
          dayType: 'full',
          days: 1,
          category: 'pto',
        },
        {
          id: 'ent-2b',
          mode: 'range',
          startDate: '2027-02-15',
          endDate: '2027-02-16',
          dayType: 'full',
          days: 2,
          category: 'pto',
        },
      ],
    },
    {
      id: 'req-103',
      year: 2027,
      employeeId: 'emp-5',
      employeeName: 'Devon Brooks',
      employeeEmail: 'devon.brooks@kniakrls.com',
      status: 'pending',
      submittedAt: '2027-01-09T10:05:00Z',
      reviewedAt: null,
      managerNote: '',
      notes: 'Afternoon off for family event + 1 unpaid personal day.',
      entries: [
        {
          id: 'ent-3a',
          mode: 'single',
          startDate: '2027-01-29',
          endDate: '2027-01-29',
          dayType: 'half-pm',
          days: 0.5,
          category: 'pto',
        },
        {
          id: 'ent-3b',
          mode: 'single',
          startDate: '2027-02-01',
          endDate: '2027-02-01',
          dayType: 'full',
          days: 1,
          category: 'unpaid',
        },
      ],
    },
  ],
};

// ============================================================================
// DATE & CALCULATION HELPERS
// ============================================================================
function parseLocalYMD(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(dateStr) {
  const d = parseLocalYMD(dateStr);
  if (!d) return dateStr;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatShortDate(dateStr) {
  const d = parseLocalYMD(dateStr);
  if (!d) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function countBusinessDays(startStr, endStr, excludeWeekends = false) {
  const start = parseLocalYMD(startStr);
  const end = parseLocalYMD(endStr);
  if (!start || !end || end < start) return 0;

  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (!excludeWeekends || (day !== 0 && day !== 6)) {
      count += 1;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

function expandEntryDates(entry, excludeWeekends = false) {
  const start = parseLocalYMD(entry.startDate);
  const end = entry.mode === 'range' ? parseLocalYMD(entry.endDate || entry.startDate) : start;
  if (!start || !end || end < start) return [];

  const dates = [];
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    const isWeekend = day === 0 || day === 6;
    if (entry.mode === 'single' || !excludeWeekends || !isWeekend) {
      dates.push(formatYMD(cur));
    }
    cur.setDate(cur.getDate() + 1);
  }
  // Fallback if user selected weekend-only range
  if (dates.length === 0) {
    const fallback = new Date(start);
    while (fallback <= end) {
      dates.push(formatYMD(fallback));
      fallback.setDate(fallback.getDate() + 1);
    }
  }
  return dates;
}

function summarizeEntry(entry) {
  const datePart =
    entry.mode === 'range' && entry.endDate && entry.endDate !== entry.startDate
      ? `${formatShortDate(entry.startDate)} – ${formatDisplayDate(entry.endDate)}`
      : formatDisplayDate(entry.startDate);

  const typeLabel =
    entry.dayType === 'half-am'
      ? 'Half Day (AM)'
      : entry.dayType === 'half-pm'
      ? 'Half Day (PM)'
      : `${entry.days} ${Number(entry.days) === 1 ? 'Day' : 'Days'}`;

  const catLabel = entry.category === 'unpaid' ? 'Unpaid' : 'Paid PTO';
  return `${datePart} • ${typeLabel} (${catLabel})`;
}

// ============================================================================
// CUSTOM THEMED CALENDAR DROPDOWN PICKER COMPONENT
// ============================================================================
function DateDropdownPicker({ value, onChange, minDate, maxDate, placeholder = 'Select date' }) {
  const [open, setOpen] = useState(false);
  const containerRef = React.useRef(null);

  const parsedValue = parseLocalYMD(value);
  const parsedMin = parseLocalYMD(minDate);
  const parsedMax = parseLocalYMD(maxDate);

  const [viewYear, setViewYear] = useState(() =>
    parsedValue ? parsedValue.getFullYear() : parsedMin ? parsedMin.getFullYear() : 2027
  );
  const [viewMonth, setViewMonth] = useState(() =>
    parsedValue ? parsedValue.getMonth() : 0
  );

  // Sync displayed calendar month/year whenever value or minDate changes
  useEffect(() => {
    const target = parseLocalYMD(value) || parseLocalYMD(minDate);
    if (target) {
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth());
    }
  }, [value, minDate]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(
      2,
      '0'
    )}`;
    const cellDate = new Date(viewYear, viewMonth, d);
    const isDisabled =
      (parsedMin && cellDate < parsedMin) || (parsedMax && cellDate > parsedMax);
    cells.push({
      day: d,
      dateStr,
      isSelected: value === dateStr,
      isWeekend: cellDate.getDay() === 0 || cellDate.getDay() === 6,
      isDisabled,
    });
  }

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 bg-[#141414] border rounded-lg px-3 py-2 text-xs font-semibold text-left transition cursor-pointer ${
          open
            ? 'border-[#b7231a] ring-1 ring-[#b7231a]/50 text-white'
            : 'border-zinc-700 hover:border-zinc-500 text-white'
        }`}
      >
        <span className="truncate">{value ? formatDisplayDate(value) : placeholder}</span>
        <Calendar className="w-3.5 h-3.5 text-[#b7231a] shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 mt-1.5 z-50 w-72 bg-[#141414] border border-zinc-700 rounded-xl shadow-2xl p-3.5">
          {/* Month / Year Navigation Header */}
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg bg-[#1e1e1e] hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition"
              aria-label="Previous Month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="bg-[#0d0d0d] border border-zinc-700 rounded-md px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-[#b7231a]"
              >
                {monthNames.map((mName, idx) => (
                  <option key={mName} value={idx}>
                    {mName}
                  </option>
                ))}
              </select>
              <span className="text-xs font-extrabold text-zinc-300 px-1">{viewYear}</span>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg bg-[#1e1e1e] hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition"
              aria-label="Next Month"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
              <div
                key={w}
                className="text-center text-[10px] font-bold uppercase text-zinc-500 py-1"
              >
                {w}
              </div>
            ))}
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, idx) => {
              if (!cell) {
                return <div key={`blank-${idx}`} className="h-8" />;
              }

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  disabled={cell.isDisabled}
                  onClick={() => {
                    onChange(cell.dateStr);
                    setOpen(false);
                  }}
                  className={`h-8 rounded-lg text-xs font-bold flex items-center justify-center transition ${
                    cell.isDisabled
                      ? 'text-zinc-700 cursor-not-allowed'
                      : cell.isSelected
                      ? 'bg-[#b7231a] text-white shadow-md shadow-[#b7231a]/40'
                      : cell.isWeekend
                      ? 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200'
                      : 'text-zinc-200 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth & Sync State
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('connecting'); // 'connecting' | 'synced' | 'local'

  // Core Domain State
  const [years, setYears] = useState(INITIAL_2027_DATA.years);
  const [activeYear, setActiveYear] = useState(INITIAL_2027_DATA.activeYear);
  const [employeesByYear, setEmployeesByYear] = useState(INITIAL_2027_DATA.employeesByYear);
  const [requests, setRequests] = useState(INITIAL_2027_DATA.requests);

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('request'); // 'request' | 'history' | 'manager' | 'calendar' | 'staff'
  const [toast, setToast] = useState(null);
  const [historyEmpId, setHistoryEmpId] = useState('emp-2');

  // Manager PIN Lock State
  const [isManagerUnlocked, setIsManagerUnlocked] = useState(false);
  const [managerPin] = useState('1998');
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pendingProtectedAction, setPendingProtectedAction] = useState(null);

  // Email Dispatch Modal State
  const [emailModal, setEmailModal] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // New Year Rollover Modal
  const [showNewYearModal, setShowNewYearModal] = useState(false);
  const [newYearInput, setNewYearInput] = useState(2028);
  const [rolloverResetPto, setRolloverResetPto] = useState(true);
  const [rolloverDefaultDays, setRolloverDefaultDays] = useState('');

  // Manager Approval Note Modal / Inline
  const [reviewNotes, setReviewNotes] = useState({});

  // Staff Modals (Add Hire, Edit Allowance, Log Sick Day)
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [newEmpForm, setNewEmpForm] = useState({
    name: '',
    role: '',
    email: '',
    supervisorEmail: '',
    hireDate: `${activeYear}-01-15`,
    birthday: '',
    startingPto: 10,
  });

  const [editAllowanceEmp, setEditAllowanceEmp] = useState(null);
  const [allowanceMode, setAllowanceMode] = useState('add'); // 'add' | 'set'
  const [allowanceDays, setAllowanceDays] = useState(1);
  const [allowanceReason, setAllowanceReason] = useState('');

  const [sickModalEmp, setSickModalEmp] = useState(null);
  const [sickForm, setSickForm] = useState({
    date: `${activeYear}-01-15`,
    amount: 1,
    period: 'Full Day',
  });
  const [deleteEmpConfirm, setDeleteEmpConfirm] = useState(null);

  // Calendar State
  const [calMonth, setCalMonth] = useState(0); // 0 = Jan
  const [showPendingOnCal, setShowPendingOnCal] = useState(true);
  const [selectedCalDate, setSelectedCalDate] = useState(null);

  // Employee Request Form State
  const [reqEmpId, setReqEmpId] = useState('emp-2');
  const [reqEmailOverride, setReqEmailOverride] = useState('');
  const [reqNotes, setReqNotes] = useState('');
  const [reqEntries, setReqEntries] = useState([
    {
      id: 'draft-1',
      mode: 'single',
      startDate: `${activeYear}-03-12`,
      endDate: `${activeYear}-03-12`,
      dayType: 'full',
      days: 1,
      category: 'pto',
      excludeWeekends: false,
    },
  ]);

  // Trigger helper toast
  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // ==========================================================================
  // FIREBASE AUTH & FIRESTORE REAL-TIME SYNC
  // ==========================================================================
  useEffect(() => {
    if (!auth) {
      setSyncStatus('local');
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth error, falling back to local state:', err);
        setSyncStatus('local');
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;

    const stateDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'pto_state', 'master');

    const unsubscribe = onSnapshot(
      stateDocRef,
      async (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.years) setYears(data.years);
          if (data.activeYear) setActiveYear(data.activeYear);
          if (data.employeesByYear) {
            const dedupedByYear = {};
            Object.entries(data.employeesByYear).forEach(([yr, list]) => {
              const seen = new Set();
              dedupedByYear[yr] = (list || []).filter((emp) => {
                if (!emp?.id || seen.has(emp.id)) return false;
                seen.add(emp.id);
                return true;
              });
            });
            setEmployeesByYear(dedupedByYear);
          }
          if (data.requests) setRequests(data.requests);
          setSyncStatus('synced');
        } else {
          // Initialize Firestore document with 2027 seed data
          try {
            await setDoc(stateDocRef, INITIAL_2027_DATA);
            setSyncStatus('synced');
          } catch (e) {
            console.warn('Could not seed Firestore:', e);
            setSyncStatus('local');
          }
        }
      },
      (error) => {
        console.warn('Firestore snapshot error:', error);
        setSyncStatus('local');
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Persist entire state cleanly to Firestore
  const persistState = async (nextState) => {
    const payload = {
      years: nextState.years ?? years,
      activeYear: nextState.activeYear ?? activeYear,
      employeesByYear: nextState.employeesByYear ?? employeesByYear,
      requests: nextState.requests ?? requests,
      updatedAt: new Date().toISOString(),
    };

    if (user && db) {
      try {
        const stateDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'pto_state', 'master');
        await setDoc(stateDocRef, payload);
      } catch (err) {
        console.warn('Error saving to Firestore:', err);
      }
    }
  };

  // ==========================================================================
  // COMPUTED EMPLOYEE BALANCES FOR ACTIVE YEAR
  // ==========================================================================
  const currentRoster = useMemo(() => {
    return employeesByYear[activeYear] || [];
  }, [employeesByYear, activeYear]);

  const employeeStats = useMemo(() => {
    const yearRequests = requests.filter((r) => r.year === activeYear);

    return currentRoster.map((emp) => {
      const empApproved = yearRequests.filter(
        (r) => r.employeeId === emp.id && r.status === 'approved'
      );
      const empPending = yearRequests.filter(
        (r) => r.employeeId === emp.id && r.status === 'pending'
      );

      let ptoUsed = 0;
      let unpaidUsed = 0;
      empApproved.forEach((req) => {
        req.entries.forEach((ent) => {
          if (ent.category === 'unpaid') {
            unpaidUsed += Number(ent.days) || 0;
          } else {
            ptoUsed += Number(ent.days) || 0;
          }
        });
      });

      let ptoPending = 0;
      empPending.forEach((req) => {
        req.entries.forEach((ent) => {
          if (ent.category !== 'unpaid') {
            ptoPending += Number(ent.days) || 0;
          }
        });
      });

      const sickUsed = (emp.sickLogs || []).reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
      const startingPto = Number(emp.startingPto) || 0;
      const totalPtoDeducted = Number((ptoUsed + sickUsed).toFixed(2));
      const ptoRemaining = Number((startingPto - totalPtoDeducted).toFixed(2));

      return {
        ...emp,
        startingPto,
        ptoUsed: totalPtoDeducted,
        ptoOnlyUsed: Number(ptoUsed.toFixed(2)),
        ptoRemaining,
        ptoPending: Number(ptoPending.toFixed(2)),
        unpaidUsed: Number(unpaidUsed.toFixed(2)),
        sickUsed: Number(sickUsed.toFixed(2)),
      };
    });
  }, [currentRoster, requests, activeYear]);

  const statsMap = useMemo(() => {
    const map = {};
    employeeStats.forEach((e) => {
      map[e.id] = e;
    });
    return map;
  }, [employeeStats]);

  // Sync selected employee email in Request Form
  useEffect(() => {
    if (currentRoster.length > 0 && !currentRoster.find((e) => e.id === reqEmpId)) {
      setReqEmpId(currentRoster[0].id);
    }
    if (currentRoster.length > 0 && !currentRoster.find((e) => e.id === historyEmpId)) {
      setHistoryEmpId(currentRoster[0].id);
    }
  }, [currentRoster, reqEmpId, historyEmpId]);

  useEffect(() => {
    const emp = currentRoster.find((e) => e.id === reqEmpId);
    if (emp) {
      setReqEmailOverride(emp.email || '');
    }
  }, [reqEmpId, currentRoster]);

  // Keep draft dates aligned with activeYear when switching years
  useEffect(() => {
    setReqEntries((prev) =>
      prev.map((ent) => ({
        ...ent,
        startDate: ent.startDate.replace(/^\d{4}/, String(activeYear)),
        endDate: ent.endDate.replace(/^\d{4}/, String(activeYear)),
      }))
    );
    setNewEmpForm((prev) => ({ ...prev, hireDate: `${activeYear}-01-15` }));
    setSickForm((prev) => ({ ...prev, date: `${activeYear}-01-15` }));
  }, [activeYear]);

  // ==========================================================================
  // EMAIL DISPATCH HELPER
  // ==========================================================================
  const launchEmailNotification = ({ to, cc = '', subject, body, contextLabel }) => {
    const cleanCc = cc.trim();
    const mailtoUrl = `mailto:${encodeURIComponent(to)}?${
      cleanCc ? `cc=${encodeURIComponent(cleanCc)}&` : ''
    }subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}${
      cleanCc ? `&cc=${encodeURIComponent(cleanCc)}` : ''
    }&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    // Attempt automatic mail client trigger
    let launchedAutomatically = false;
    try {
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.warn('Mailto launch blocked by sandbox:', e);
    }

    setCopiedEmail(false);
    setEmailModal({
      to,
      cc: cleanCc,
      subject,
      body,
      mailtoUrl,
      gmailUrl,
      contextLabel,
    });

    // If an external email client or browser tab takes focus immediately, close the modal automatically
    const handleBlurAutoClose = () => {
      launchedAutomatically = true;
      setEmailModal(null);
      window.removeEventListener('blur', handleBlurAutoClose);
    };
    window.addEventListener('blur', handleBlurAutoClose);
    setTimeout(() => {
      if (!launchedAutomatically) {
        window.removeEventListener('blur', handleBlurAutoClose);
      }
    }, 2500);
  };

  // ==========================================================================
  // HANDLERS: EMPLOYEE REQUEST SUBMISSION
  // ==========================================================================
  const handleAddDraftEntry = () => {
    const lastEntry = reqEntries[reqEntries.length - 1];
    let nextDate = `${activeYear}-03-15`;
    if (lastEntry?.endDate) {
      const d = parseLocalYMD(lastEntry.endDate);
      if (d) {
        d.setDate(d.getDate() + 3);
        nextDate = formatYMD(d);
      }
    }

    setReqEntries((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mode: 'single',
        startDate: nextDate,
        endDate: nextDate,
        dayType: 'full',
        days: 1,
        category: 'pto',
        excludeWeekends: false,
      },
    ]);
  };

  const handleRemoveDraftEntry = (id) => {
    if (reqEntries.length <= 1) return;
    setReqEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const updateDraftEntry = (id, patch) => {
    setReqEntries((prev) =>
      prev.map((ent) => {
        if (ent.id !== id) return ent;
        const updated = { ...ent, ...patch };

        // Auto-recalculate days when mode, dates, or dayType changes
        if (
          'mode' in patch ||
          'startDate' in patch ||
          'endDate' in patch ||
          'dayType' in patch ||
          'excludeWeekends' in patch
        ) {
          if (updated.mode === 'single') {
            updated.endDate = updated.startDate;
            updated.days =
              updated.dayType === 'half-am' || updated.dayType === 'half-pm' ? 0.5 : 1;
          } else {
            updated.dayType = 'full';
            if (updated.endDate < updated.startDate) {
              updated.endDate = updated.startDate;
            }
            const calc = countBusinessDays(
              updated.startDate,
              updated.endDate,
              Boolean(updated.excludeWeekends)
            );
            updated.days = calc > 0 ? calc : 1;
          }
        }
        return updated;
      })
    );
  };

  const draftTotals = useMemo(() => {
    let pto = 0;
    let unpaid = 0;
    reqEntries.forEach((e) => {
      if (e.category === 'unpaid') unpaid += Number(e.days) || 0;
      else pto += Number(e.days) || 0;
    });
    return {
      pto: Number(pto.toFixed(2)),
      unpaid: Number(unpaid.toFixed(2)),
    };
  }, [reqEntries]);

  const handleSubmitPtoRequest = async (e) => {
    e.preventDefault();
    const emp = statsMap[reqEmpId];
    if (!emp) {
      triggerToast('Please select an employee.', 'error');
      return;
    }

    const finalEmail = reqEmailOverride.trim() || emp.email;
    if (!finalEmail) {
      triggerToast('Please enter a valid employee email address.', 'error');
      return;
    }

    // Update employee email if they added/updated it
    let nextEmployeesByYear = employeesByYear;
    if (finalEmail !== emp.email) {
      nextEmployeesByYear = {
        ...employeesByYear,
        [activeYear]: currentRoster.map((item) =>
          item.id === emp.id ? { ...item, email: finalEmail } : item
        ),
      };
      setEmployeesByYear(nextEmployeesByYear);
    }

    const newRequest = {
      id: `req-${Date.now()}`,
      year: activeYear,
      employeeId: emp.id,
      employeeName: emp.name,
      employeeEmail: finalEmail,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      managerNote: '',
      notes: reqNotes.trim(),
      entries: reqEntries.map((ent) => ({
        id: ent.id,
        mode: ent.mode,
        startDate: ent.startDate,
        endDate: ent.mode === 'range' ? ent.endDate : ent.startDate,
        dayType: ent.dayType,
        days: Number(ent.days) || 0,
        category: ent.category,
        excludeWeekends: Boolean(ent.excludeWeekends),
      })),
    };

    const nextRequests = [newRequest, ...requests];
    setRequests(nextRequests);
    await persistState({
      employeesByYear: nextEmployeesByYear,
      requests: nextRequests,
    });

    // Compose automated email to Trevor Castle
    const lines = newRequest.entries.map((ent, i) => `  ${i + 1}. ${summarizeEntry(ent)}`).join('\n');
    const subject = `[${activeYear} PTO Request] ${emp.name} — ${draftTotals.pto} PTO Day(s)${
      draftTotals.unpaid > 0 ? ` + ${draftTotals.unpaid} Unpaid` : ''
    }`;
    const body = `Hi Trevor,\n\nA new ${activeYear} time-off request has been submitted in the PTO Dashboard.\n\nEmployee: ${emp.name} (${finalEmail})\nCurrent Remaining PTO Balance: ${emp.ptoRemaining} days\n\nRequested Dates:\n${lines}\n\nSummary:\n- Paid PTO Requested: ${draftTotals.pto} day(s)\n- Unpaid Time Off Requested: ${draftTotals.unpaid} day(s)\n- Projected Remaining PTO if Approved: ${Number(
      (emp.ptoRemaining - draftTotals.pto).toFixed(2)
    )} day(s)\n${newRequest.notes ? `\nEmployee Notes: "${newRequest.notes}"\n` : ''}\nPlease open the PTO Dashboard to Approve or Reject this request.`;

    launchEmailNotification({
      to: 'trevorcastle@kniakrls.com',
      subject,
      body,
      contextLabel: 'New Request Notification Sent to Trevor Castle',
    });

    // Reset form
    setReqNotes('');
    setReqEntries([
      {
        id: `draft-${Date.now()}`,
        mode: 'single',
        startDate: `${activeYear}-04-02`,
        endDate: `${activeYear}-04-02`,
        dayType: 'full',
        days: 1,
        category: 'pto',
        excludeWeekends: false,
      },
    ]);
    triggerToast(`PTO request submitted & email prepared for trevorcastle@kniakrls.com`);
  };

  // ==========================================================================
  // HANDLERS: MANAGER APPROVE / REJECT WORKFLOW
  // ==========================================================================
  const handleReviewRequest = async (req, decision) => {
    const emp = statsMap[req.employeeId];
    const mNote = (reviewNotes[req.id] || '').trim();
    const supervisorEmail = (emp?.supervisorEmail || '').trim();

    let reqPtoDays = 0;
    let reqUnpaidDays = 0;
    req.entries.forEach((ent) => {
      if (ent.category === 'unpaid') reqUnpaidDays += Number(ent.days) || 0;
      else reqPtoDays += Number(ent.days) || 0;
    });

    const currentRemaining = emp ? emp.ptoRemaining : 0;
    const updatedRemaining =
      decision === 'approved'
        ? Number((currentRemaining - reqPtoDays).toFixed(2))
        : currentRemaining;

    const nextRequests = requests.map((item) =>
      item.id === req.id
        ? {
            ...item,
            status: decision,
            reviewedAt: new Date().toISOString(),
            managerNote: mNote,
          }
        : item
    );

    setRequests(nextRequests);
    await persistState({ requests: nextRequests });

    const lines = req.entries.map((ent, i) => `  ${i + 1}. ${summarizeEntry(ent)}`).join('\n');
    const statusUpper = decision === 'approved' ? 'APPROVED' : 'REJECTED';
    const subject = `Your ${req.year} PTO Request has been ${statusUpper}`;
    const body = `Hi ${req.employeeName},\n\nYour ${req.year} time-off request has been ${statusUpper} by Trevor Castle.\n\nDates Requested:\n${lines}\n\nRequest Breakdown:\n- Paid PTO Days: ${reqPtoDays}\n- Unpaid Days: ${reqUnpaidDays}\n\nUpdated ${req.year} PTO Balance:\n- Remaining Paid PTO Days Available: ${updatedRemaining} day(s)\n${
      mNote ? `\nManager Note: "${mNote}"\n` : ''
    }\nThank you,\nTrevor Castle`;

    const includeSupervisor = decision === 'approved' && supervisorEmail;

    launchEmailNotification({
      to: req.employeeEmail,
      cc: includeSupervisor ? supervisorEmail : '',
      subject,
      body,
      contextLabel: includeSupervisor
        ? `Decision Email Ready for ${req.employeeName} & Supervisor`
        : `Decision Email Ready for ${req.employeeName}`,
    });

    triggerToast(
      `Request ${statusUpper}. Email prepared for ${req.employeeName}${
        includeSupervisor ? ` & ${supervisorEmail}` : ''
      } (${updatedRemaining} days remaining).`
    );
  };

  // ==========================================================================
  // HANDLERS: MULTI-YEAR MANAGEMENT
  // ==========================================================================
  const handleCreateNewYear = async (e) => {
    e.preventDefault();
    const targetYear = Number(newYearInput);
    if (!targetYear || targetYear < 2027 || targetYear > 2099) {
      triggerToast('Enter a valid year (2027 or later).', 'error');
      return;
    }

    if (years.includes(targetYear)) {
      setActiveYear(targetYear);
      setShowNewYearModal(false);
      triggerToast(`Switched to existing ${targetYear} calendar year.`);
      return;
    }

    const overrideDays = rolloverDefaultDays !== '' ? Number(rolloverDefaultDays) : null;

    const rolledRoster = currentRoster.map((emp) => ({
      ...emp,
      startingPto:
        overrideDays !== null && !isNaN(overrideDays)
          ? overrideDays
          : rolloverResetPto
          ? emp.startingPto
          : emp.startingPto,
      bonusHistory: [],
      sickLogs: [],
    }));

    const nextYears = [...years, targetYear].sort((a, b) => a - b);
    const nextEmployeesByYear = {
      ...employeesByYear,
      [targetYear]: rolledRoster,
    };

    setYears(nextYears);
    setEmployeesByYear(nextEmployeesByYear);
    setActiveYear(targetYear);
    setShowNewYearModal(false);
    await persistState({
      years: nextYears,
      activeYear: targetYear,
      employeesByYear: nextEmployeesByYear,
    });
    triggerToast(`Initialized ${targetYear} PTO year with ${rolledRoster.length} staff members.`);
  };

  // ==========================================================================
  // HANDLERS: STAFF ROSTER, ALLOWANCES & SICK DAYS
  // ==========================================================================
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!newEmpForm.name.trim() || !newEmpForm.email.trim()) {
      triggerToast('Name and email are required.', 'error');
      return;
    }

    const newEmployee = {
      id: `emp-${Date.now()}`,
      name: newEmpForm.name.trim(),
      role: newEmpForm.role.trim() || 'Staff Member',
      email: newEmpForm.email.trim(),
      supervisorEmail: (newEmpForm.supervisorEmail || '').trim(),
      hireDate: newEmpForm.hireDate,
      birthday: (newEmpForm.birthday || '').trim(),
      startingPto: Number(newEmpForm.startingPto) || 0,
      bonusHistory: [],
      sickLogs: [],
    };

    const nextEmployeesByYear = {
      ...employeesByYear,
      [activeYear]: [...currentRoster, newEmployee],
    };

    setEmployeesByYear(nextEmployeesByYear);
    setShowAddEmployeeModal(false);
    setNewEmpForm({
      name: '',
      role: '',
      email: '',
      supervisorEmail: '',
      hireDate: `${activeYear}-01-15`,
      birthday: '',
      startingPto: 10,
    });
    await persistState({ employeesByYear: nextEmployeesByYear });
    triggerToast(`Added ${newEmployee.name} to ${activeYear} roster.`);
  };

  const handleUpdateEmployeeField = async (empId, field, rawValue, successLabel) => {
    const cleaned = (rawValue || '').trim();
    const currentEmp = currentRoster.find((e) => e.id === empId);
    if (!currentEmp || (currentEmp[field] || '') === cleaned) return;

    const nextEmployeesByYear = {
      ...employeesByYear,
      [activeYear]: currentRoster.map((emp) =>
        emp.id === empId ? { ...emp, [field]: cleaned } : emp
      ),
    };
    setEmployeesByYear(nextEmployeesByYear);
    await persistState({ employeesByYear: nextEmployeesByYear });
    if (successLabel) {
      triggerToast(successLabel(currentEmp.name, cleaned));
    }
  };

  const handleUpdateSupervisorEmail = async (empId, nextSupervisorEmail) => {
    await handleUpdateEmployeeField(
      empId,
      'supervisorEmail',
      nextSupervisorEmail,
      (name, val) =>
        val
          ? `Updated supervisor email for ${name}.`
          : `Cleared supervisor email for ${name}.`
    );
  };

  const handleSaveAllowance = async (e) => {
    e.preventDefault();
    if (!editAllowanceEmp) return;

    const deltaOrVal = Number(allowanceDays);
    if (isNaN(deltaOrVal)) return;

    const nextEmployeesByYear = {
      ...employeesByYear,
      [activeYear]: currentRoster.map((emp) => {
        if (emp.id !== editAllowanceEmp.id) return emp;
        const prevStart = Number(emp.startingPto) || 0;
        const newStart =
          allowanceMode === 'add'
            ? Number((prevStart + deltaOrVal).toFixed(2))
            : Number(deltaOrVal.toFixed(2));
        const diff = Number((newStart - prevStart).toFixed(2));

        const historyEntry = {
          date: new Date().toISOString().slice(0, 10),
          days: diff,
          reason:
            allowanceReason.trim() ||
            (allowanceMode === 'add' ? 'Earned Bonus Time Off' : 'Annual Allocation Adjusted'),
        };

        return {
          ...emp,
          startingPto: Math.max(0, newStart),
          bonusHistory: [...(emp.bonusHistory || []), historyEntry],
        };
      }),
    };

    setEmployeesByYear(nextEmployeesByYear);
    setEditAllowanceEmp(null);
    setAllowanceReason('');
    await persistState({ employeesByYear: nextEmployeesByYear });
    triggerToast(`Updated PTO allocation for ${editAllowanceEmp.name}.`);
  };

  const handleLogSickDay = async (e) => {
    e.preventDefault();
    if (!sickModalEmp) return;

    const newLog = {
      id: `sick-${Date.now()}`,
      date: sickForm.date,
      amount: Number(sickForm.amount),
      period: Number(sickForm.amount) === 0.5 ? sickForm.period : 'Full Day',
    };

    const nextEmployeesByYear = {
      ...employeesByYear,
      [activeYear]: currentRoster.map((emp) =>
        emp.id === sickModalEmp.id
          ? { ...emp, sickLogs: [...(emp.sickLogs || []), newLog] }
          : emp
      ),
    };

    setEmployeesByYear(nextEmployeesByYear);
    setSickModalEmp(null);
    setSickForm({
      date: `${activeYear}-01-15`,
      amount: 1,
      period: 'Full Day',
    });
    await persistState({ employeesByYear: nextEmployeesByYear });
    triggerToast(`Logged ${newLog.amount} sick day for ${sickModalEmp.name} (deducted from PTO).`);
  };

  const handleDeleteSickLog = async (empId, sickId) => {
    const nextEmployeesByYear = {
      ...employeesByYear,
      [activeYear]: currentRoster.map((emp) =>
        emp.id === empId
          ? { ...emp, sickLogs: (emp.sickLogs || []).filter((s) => s.id !== sickId) }
          : emp
      ),
    };
    setEmployeesByYear(nextEmployeesByYear);
    await persistState({ employeesByYear: nextEmployeesByYear });
    triggerToast('Sick day entry removed.');
  };

  const handleRemoveEmployee = async (empToRemove) => {
    if (!empToRemove) return;
    const nextEmployeesByYear = {
      ...employeesByYear,
      [activeYear]: currentRoster.filter((emp) => emp.id !== empToRemove.id),
    };
    setEmployeesByYear(nextEmployeesByYear);
    setDeleteEmpConfirm(null);
    await persistState({ employeesByYear: nextEmployeesByYear });
    triggerToast(`Removed ${empToRemove.name} from the ${activeYear} roster.`);
  };

  // ==========================================================================
  // CALENDAR DATA AGGREGATION
  // ==========================================================================
  const calendarEventsByDate = useMemo(() => {
    const map = {}; // 'YYYY-MM-DD' -> array of events

    const pushEvent = (dateKey, evt) => {
      if (!dateKey.startsWith(String(activeYear))) return;
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(evt);
    };

    // 1. Approved & Pending Requests
    requests
      .filter((r) => r.year === activeYear)
      .forEach((req) => {
        if (req.status === 'rejected') return;
        if (req.status === 'pending' && !showPendingOnCal) return;

        req.entries.forEach((ent) => {
          const dates = expandEntryDates(ent, Boolean(ent.excludeWeekends));
          dates.forEach((dStr) => {
            pushEvent(dStr, {
              id: `${req.id}-${ent.id}-${dStr}`,
              employeeName: req.employeeName,
              type:
                ent.category === 'unpaid'
                  ? 'unpaid'
                  : ent.dayType === 'half-am' || ent.dayType === 'half-pm'
                  ? 'pto-half'
                  : 'pto',
              status: req.status,
              label:
                ent.dayType === 'half-am'
                  ? 'Half (AM)'
                  : ent.dayType === 'half-pm'
                  ? 'Half (PM)'
                  : ent.category === 'unpaid'
                  ? 'Unpaid'
                  : 'PTO',
              notes: req.notes,
            });
          });
        });
      });

    // 2. Sick Days
    currentRoster.forEach((emp) => {
      (emp.sickLogs || []).forEach((s) => {
        pushEvent(s.date, {
          id: s.id,
          employeeName: emp.name,
          type: 'sick',
          status: 'logged',
          label: Number(s.amount) === 0.5 ? `Sick ½ (${s.period})` : 'Sick Day',
          notes: '',
        });
      });
    });

    return map;
  }, [requests, currentRoster, activeYear, showPendingOnCal]);

  const calendarGridDays = useMemo(() => {
    const firstDayOfMonth = new Date(activeYear, calMonth, 1);
    const startWeekday = firstDayOfMonth.getDay(); // 0 = Sun
    const daysInMonth = new Date(activeYear, calMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${activeYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(
        2,
        '0'
      )}`;
      cells.push({
        day: d,
        dateStr,
        events: calendarEventsByDate[dateStr] || [],
      });
    }
    return cells;
  }, [activeYear, calMonth, calendarEventsByDate]);

  const pendingRequests = useMemo(
    () => requests.filter((r) => r.year === activeYear && r.status === 'pending'),
    [requests, activeYear]
  );

  const historyRequests = useMemo(
    () => requests.filter((r) => r.year === activeYear && r.status !== 'pending'),
    [requests, activeYear]
  );

  // ==========================================================================
  // UPCOMING BIRTHDAYS & WORK ANNIVERSARIES (CHRONOLOGICAL FROM TODAY)
  // ==========================================================================
  const upcomingMilestones = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const items = [];

    const parseMonthDay = (val) => {
      if (!val) return null;
      if (val.includes('/')) {
        const slashParts = val.split('/').map(Number);
        if (slashParts.length === 3) {
          return { month: slashParts[0], day: slashParts[1], year: slashParts[2] };
        }
        if (slashParts.length === 2) {
          return { month: slashParts[0], day: slashParts[1], year: null };
        }
      }
      const parts = val.split('-').map(Number);
      if (parts.length === 3) {
        return { month: parts[1], day: parts[2], year: parts[0] };
      }
      if (parts.length === 2) {
        return { month: parts[0], day: parts[1], year: null };
      }
      return null;
    };

    const computeNextOccurrence = (month, day) => {
      if (!month || !day || month < 1 || month > 12 || day < 1 || day > 31) return null;
      let candidate = new Date(todayStart.getFullYear(), month - 1, day);
      if (candidate < todayStart) {
        candidate = new Date(todayStart.getFullYear() + 1, month - 1, day);
      }
      const diffMs = candidate.getTime() - todayStart.getTime();
      const daysUntil = Math.round(diffMs / (1000 * 60 * 60 * 24));
      return {
        nextDate: candidate,
        daysUntil,
        formattedDate: candidate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
      };
    };

    currentRoster.forEach((emp) => {
      // 1. Birthday
      const bParsed = parseMonthDay(emp.birthday);
      if (bParsed) {
        const occ = computeNextOccurrence(bParsed.month, bParsed.day);
        if (occ) {
          const turningAge = bParsed.year
            ? occ.nextDate.getFullYear() - bParsed.year
            : null;
          items.push({
            id: `bday-${emp.id}`,
            type: 'birthday',
            employeeName: emp.name,
            role: emp.role,
            formattedDate: occ.formattedDate,
            daysUntil: occ.daysUntil,
            nextDate: occ.nextDate,
            detailLabel:
              turningAge !== null && turningAge >= 1
                ? `Turning ${turningAge}`
                : 'Birthday',
          });
        }
      }

      // 2. Work Anniversary
      const hParsed = parseMonthDay(emp.hireDate);
      if (hParsed) {
        const occ = computeNextOccurrence(hParsed.month, hParsed.day);
        if (occ) {
          const yearsCompleted = hParsed.year
            ? occ.nextDate.getFullYear() - hParsed.year
            : null;
          if (yearsCompleted === null || yearsCompleted >= 1) {
            items.push({
              id: `anniv-${emp.id}`,
              type: 'anniversary',
              employeeName: emp.name,
              role: emp.role,
              formattedDate: occ.formattedDate,
              daysUntil: occ.daysUntil,
              nextDate: occ.nextDate,
              detailLabel:
                yearsCompleted !== null
                  ? `${yearsCompleted} ${yearsCompleted === 1 ? 'Year' : 'Years'} Work Anniversary`
                  : 'Work Anniversary',
            });
          }
        }
      }
    });

    return items.sort((a, b) => a.daysUntil - b.daysUntil);
  }, [currentRoster]);

  // ==========================================================================
  // RENDER
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#b7231a] selection:text-white">
      {/* Top Notification Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-[#141414] border border-[#b7231a] text-white px-4 py-3 rounded-xl shadow-2xl max-w-md animate-fade-in">
          <div className="w-2.5 h-2.5 rounded-full bg-[#b7231a] shrink-0" />
          <p className="text-sm font-medium">{toast.message}</p>
          <button
            onClick={() => setToast(null)}
            className="text-zinc-400 hover:text-white ml-2"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ====================================================================
          HEADER & NAVIGATION BAR
         ==================================================================== */}
      <header className="sticky top-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-zinc-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-4 gap-4">
            {/* Brand Identity */}
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#b7231a] flex items-center justify-center shadow-lg shadow-[#b7231a]/30 shrink-0">
                <CalendarDays className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                    PTO <span className="text-[#b7231a]">DASHBOARD</span>
                  </h1>
                  <span
                    className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      syncStatus === 'synced'
                        ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/60'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        syncStatus === 'synced' ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
                      }`}
                    />
                    Live Sync
                  </span>
                </div>
              </div>
            </div>

            {/* Calendar Year Selector + Start New Year */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center bg-[#141414] border border-zinc-800 rounded-xl p-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 px-2.5">
                  Calendar Year
                </span>
                <select
                  value={activeYear}
                  onChange={(e) => setActiveYear(Number(e.target.value))}
                  className="bg-[#1e1e1e] text-white font-bold text-sm px-3 py-1.5 rounded-lg border border-zinc-700 focus:outline-none focus:border-[#b7231a] cursor-pointer"
                >
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              {isManagerUnlocked ? (
                <>
                  <button
                    onClick={() => {
                      const maxYr = Math.max(...years);
                      setNewYearInput(maxYr + 1);
                      setShowNewYearModal(true);
                    }}
                    className="flex items-center gap-1.5 bg-[#141414] hover:bg-[#1e1e1e] text-zinc-200 border border-zinc-700 hover:border-[#b7231a] px-3.5 py-2 rounded-xl text-xs font-semibold transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#b7231a]" />
                    <span>Start New Year</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsManagerUnlocked(false);
                      if (activeTab === 'manager' || activeTab === 'staff') {
                        setActiveTab('request');
                      }
                      triggerToast('Manager mode locked.');
                    }}
                    className="flex items-center gap-1.5 bg-[#b7231a]/20 hover:bg-[#b7231a]/30 text-[#ff8680] border border-[#b7231a]/60 px-3.5 py-2 rounded-xl text-xs font-bold transition"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Lock Manager</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setPinInput('');
                    setPinError('');
                    setPendingProtectedAction({ type: 'tab', tab: 'manager' });
                    setPinModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 bg-[#141414] hover:bg-[#1e1e1e] text-zinc-200 border border-zinc-700 hover:border-[#b7231a] px-3.5 py-2 rounded-xl text-xs font-semibold transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#b7231a]" />
                  <span>Manager Login</span>
                </button>
              )}
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-3 pt-1 no-scrollbar">
            <button
              onClick={() => setActiveTab('request')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                activeTab === 'request'
                  ? 'bg-[#b7231a] text-white shadow-lg shadow-[#b7231a]/25'
                  : 'bg-[#141414] text-zinc-300 hover:bg-[#1e1e1e] hover:text-white border border-zinc-800/80'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Submit PTO Request</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                activeTab === 'history'
                  ? 'bg-[#b7231a] text-white shadow-lg shadow-[#b7231a]/25'
                  : 'bg-[#141414] text-zinc-300 hover:bg-[#1e1e1e] hover:text-white border border-zinc-800/80'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>My PTO History</span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                activeTab === 'calendar'
                  ? 'bg-[#b7231a] text-white shadow-lg shadow-[#b7231a]/25'
                  : 'bg-[#141414] text-zinc-300 hover:bg-[#1e1e1e] hover:text-white border border-zinc-800/80'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Team PTO Calendar</span>
            </button>

            <button
              onClick={() => {
                if (isManagerUnlocked) {
                  setActiveTab('manager');
                } else {
                  setPinInput('');
                  setPinError('');
                  setPendingProtectedAction({ type: 'tab', tab: 'manager' });
                  setPinModalOpen(true);
                }
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                activeTab === 'manager'
                  ? 'bg-[#b7231a] text-white shadow-lg shadow-[#b7231a]/25'
                  : 'bg-[#141414] text-zinc-300 hover:bg-[#1e1e1e] hover:text-white border border-zinc-800/80'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                Manager Dashboard {!isManagerUnlocked && '🔒'}
              </span>
              {isManagerUnlocked && pendingRequests.length > 0 && (
                <span
                  className={`ml-1 px-2 py-0.5 text-xs font-bold rounded-full ${
                    activeTab === 'manager'
                      ? 'bg-black/40 text-white'
                      : 'bg-[#b7231a] text-white'
                  }`}
                >
                  {pendingRequests.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                if (isManagerUnlocked) {
                  setActiveTab('staff');
                } else {
                  setPinInput('');
                  setPinError('');
                  setPendingProtectedAction({ type: 'tab', tab: 'staff' });
                  setPinModalOpen(true);
                }
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                activeTab === 'staff'
                  ? 'bg-[#b7231a] text-white shadow-lg shadow-[#b7231a]/25'
                  : 'bg-[#141414] text-zinc-300 hover:bg-[#1e1e1e] hover:text-white border border-zinc-800/80'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Staff Roster {!isManagerUnlocked && '🔒'}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* ====================================================================
          MAIN CONTENT CONTAINER
         ==================================================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ==================================================================
            TAB 1: MANAGER DASHBOARD, APPROVALS & BALANCES OVERVIEW
           ================================================================== */}
        {activeTab === 'manager' && isManagerUnlocked && (
          <div className="space-y-8">
            {/* PENDING APPROVALS QUEUE */}
            <section className="bg-[#141414] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-6 py-5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#181818]">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-[#b7231a] animate-pulse" />
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Pending Time-Off Requests ({pendingRequests.length})
                    </h2>
                  </div>
                </div>
              </div>

              {pendingRequests.length === 0 ? (
                <div className="p-10 text-center">
                  <CheckCircle2 className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
                  <p className="text-zinc-300 font-semibold">All caught up for {activeYear}!</p>
                  <p className="text-xs text-zinc-500 mt-1">
                    There are no pending PTO requests awaiting review right now.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-zinc-800/80">
                  {pendingRequests.map((req) => {
                    const emp = statsMap[req.employeeId];
                    let ptoSum = 0;
                    let unpaidSum = 0;
                    req.entries.forEach((ent) => {
                      if (ent.category === 'unpaid') unpaidSum += Number(ent.days) || 0;
                      else ptoSum += Number(ent.days) || 0;
                    });
                    const afterApproval = emp
                      ? Number((emp.ptoRemaining - ptoSum).toFixed(2))
                      : 0;

                    return (
                      <div key={req.id} className="p-6 hover:bg-[#191919]/60 transition">
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                          {/* Request Details */}
                          <div className="space-y-3 flex-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-base font-bold text-white">
                                {req.employeeName}
                              </span>
                              <span className="text-xs text-zinc-400 bg-zinc-900 px-2.5 py-0.5 rounded-md border border-zinc-800">
                                {req.employeeEmail}
                              </span>
                              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60">
                                Pending Review
                              </span>
                            </div>

                            {/* Itemized Multi-Date Breakdown */}
                            <div className="bg-[#0d0d0d] border border-zinc-800/90 rounded-xl p-3.5 space-y-2">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                                Requested Dates ({req.entries.length}{' '}
                                {req.entries.length === 1 ? 'Entry' : 'Entries'})
                              </p>
                              <div className="space-y-1.5">
                                {req.entries.map((ent, idx) => (
                                  <div
                                    key={ent.id || idx}
                                    className="flex flex-wrap items-center justify-between gap-2 text-sm bg-[#141414] px-3 py-2 rounded-lg border border-zinc-800/80"
                                  >
                                    <span className="font-medium text-zinc-100">
                                      {summarizeEntry(ent)}
                                    </span>
                                    <span
                                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                                        ent.category === 'unpaid'
                                          ? 'bg-zinc-800 text-amber-300 border border-amber-700/40'
                                          : 'bg-[#b7231a]/20 text-[#ff6b63] border border-[#b7231a]/40'
                                      }`}
                                    >
                                      {ent.category === 'unpaid'
                                        ? `${ent.days} Unpaid`
                                        : `-${ent.days} PTO`}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {req.notes && (
                              <p className="text-xs text-zinc-300 italic bg-zinc-900/70 border-l-2 border-[#b7231a] pl-3 py-1.5">
                                &ldquo;{req.notes}&rdquo;
                              </p>
                            )}

                            {/* Balance Impact Pill Bar */}
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                              <span className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-zinc-300">
                                Current Remaining:{' '}
                                <strong className="text-white">
                                  {emp ? emp.ptoRemaining : 0} days
                                </strong>
                              </span>
                              <span className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-zinc-300">
                                Request Impact:{' '}
                                <strong className="text-[#ff6b63]">-{ptoSum} PTO</strong>
                                {unpaidSum > 0 && (
                                  <span className="text-amber-300 ml-1.5">
                                    (+{unpaidSum} Unpaid)
                                  </span>
                                )}
                              </span>
                              <span
                                className={`border px-3 py-1.5 rounded-lg font-semibold ${
                                  afterApproval < 0
                                    ? 'bg-red-950/50 border-red-700 text-red-300'
                                    : 'bg-emerald-950/30 border-emerald-800/60 text-emerald-300'
                                }`}
                              >
                                After Approval: {afterApproval} days left
                              </span>
                            </div>
                          </div>

                          {/* Manager Decision Controls */}
                          <div className="w-full lg:w-80 shrink-0 bg-[#0d0d0d] border border-zinc-800 rounded-xl p-4 space-y-3">
                            <label className="block text-xs font-semibold text-zinc-400">
                              Optional Note to Employee (included in email)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., Approved, enjoy your trip!"
                              value={reviewNotes[req.id] || ''}
                              onChange={(e) =>
                                setReviewNotes((prev) => ({
                                  ...prev,
                                  [req.id]: e.target.value,
                                }))
                              }
                              className="w-full bg-[#141414] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#b7231a]"
                            />
                            <div className="grid grid-cols-2 gap-2.5 pt-1">
                              <button
                                onClick={() => handleReviewRequest(req, 'approved')}
                                className="flex items-center justify-center gap-1.5 bg-[#b7231a] hover:bg-[#9c1d15] text-white font-bold text-xs py-2.5 px-3 rounded-xl shadow-lg shadow-[#b7231a]/25 transition cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Approve</span>
                              </button>
                              <button
                                onClick={() => handleReviewRequest(req, 'rejected')}
                                className="flex items-center justify-center gap-1.5 bg-[#1e1e1e] hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-bold text-xs py-2.5 px-3 rounded-xl transition cursor-pointer"
                              >
                                <XCircle className="w-4 h-4 text-zinc-400" />
                                <span>Reject</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* EMPLOYEE ANNUAL BALANCES OVERVIEW TABLE */}
            <section className="bg-[#141414] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-6 py-5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#181818]">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {activeYear} Employee PTO Balances
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowAddEmployeeModal(true)}
                    className="inline-flex items-center gap-1.5 bg-[#b7231a] hover:bg-[#9c1d15] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add Mid-Year Hire</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-[#0f0f0f] text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      <th className="py-3.5 px-5">Employee</th>
                      <th className="py-3.5 px-4 text-center">Started Year With</th>
                      <th className="py-3.5 px-4 text-center">Total Used</th>
                      <th className="py-3.5 px-4 text-center">PTO Remaining</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70 text-sm">
                    {employeeStats.map((emp) => {
                      const lowBalance = emp.ptoRemaining <= 2;
                      return (
                        <tr key={emp.id} className="hover:bg-[#1a1a1a]/70 transition">
                          <td className="py-4 px-5">
                            <div className="font-bold text-white">{emp.name}</div>
                            <div className="text-xs text-zinc-400">
                              {emp.role} • {emp.email}
                            </div>
                          </td>

                          <td className="py-4 px-4 text-center">
                            <div className="font-semibold text-white">{emp.startingPto} d</div>
                          </td>

                          <td className="py-4 px-4 text-center">
                            <div className="font-semibold text-zinc-300">{emp.ptoUsed} d</div>
                          </td>

                          <td className="py-4 px-4 text-center">
                            <span
                              className={`inline-flex items-center gap-1 font-extrabold px-3 py-1 rounded-lg border ${
                                emp.ptoRemaining < 0
                                  ? 'bg-red-950/70 text-red-300 border-red-700'
                                  : lowBalance
                                  ? 'bg-amber-950/50 text-amber-300 border-amber-700/70'
                                  : 'bg-[#b7231a]/15 text-white border-[#b7231a]/50'
                              }`}
                            >
                              {emp.ptoRemaining} d
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* RECENT DECISION HISTORY */}
            {historyRequests.length > 0 && (
              <section className="bg-[#141414] border border-zinc-800 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-zinc-800 bg-[#181818]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                    Reviewed Requests History ({activeYear})
                  </h3>
                </div>
                <div className="divide-y divide-zinc-800/70">
                  {historyRequests.map((req) => (
                    <div
                      key={req.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-white">{req.employeeName}</span>
                          <span
                            className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              req.status === 'approved'
                                ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/60'
                                : 'bg-red-950/70 text-red-400 border border-red-800/60'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">
                          {req.entries.map((ent) => summarizeEntry(ent)).join('  |  ')}
                        </p>
                      </div>
                      {req.managerNote && (
                        <span className="text-xs text-zinc-400 italic">
                          Note: &ldquo;{req.managerNote}&rdquo;
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ==================================================================
            TAB 2: EMPLOYEE PTO REQUEST SUBMISSION FORM (MULTI-ENTRY)
           ================================================================== */}
        {activeTab === 'request' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-[#141414] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-6 py-6 border-b border-zinc-800 bg-gradient-to-r from-[#1a1a1a] to-[#141414] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#b7231a] mb-1">
                    Staff Self-Service Portal • {activeYear}
                  </span>
                  <h2 className="text-2xl font-extrabold text-white">Submit Time-Off Request</h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Add single dates, date ranges, half-days, or unpaid days on one request. Submitting automatically notifies{' '}
                    <span className="text-zinc-200 font-semibold">trevorcastle@kniakrls.com</span>.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmitPtoRequest} className="p-6 sm:p-8 space-y-6">
                {/* Employee Selection & Live Balance Banner */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                      Employee Name *
                    </label>
                    <select
                      value={reqEmpId}
                      onChange={(e) => setReqEmpId(e.target.value)}
                      required
                      className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-4 py-3 text-sm font-semibold text-white focus:outline-none focus:border-[#b7231a]"
                    >
                      {currentRoster.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({statsMap[emp.id]?.ptoRemaining ?? emp.startingPto} PTO days left)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                      Your Email (for Approval/Rejection Notification) *
                    </label>
                    <input
                      type="email"
                      required
                      value={reqEmailOverride}
                      onChange={(e) => setReqEmailOverride(e.target.value)}
                      placeholder="you@kniakrls.com"
                      className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                    />
                  </div>
                </div>

                {/* Employee Current Balance Readout */}
                {statsMap[reqEmpId] && (
                  <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#b7231a]/15 border border-[#b7231a]/40 flex items-center justify-center text-[#b7231a] font-extrabold">
                        {statsMap[reqEmpId].ptoRemaining}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">
                          {statsMap[reqEmpId].name}&apos;s {activeYear} Balance
                        </p>
                        <p className="text-xs text-zinc-400">
                          Started with {statsMap[reqEmpId].startingPto} days • Used{' '}
                          {statsMap[reqEmpId].ptoUsed} days • Remaining:{' '}
                          <span className="text-white font-semibold">
                            {statsMap[reqEmpId].ptoRemaining} days
                          </span>
                        </p>
                      </div>
                    </div>
                    {statsMap[reqEmpId].ptoPending > 0 && (
                      <span className="text-xs bg-amber-950/50 text-amber-300 border border-amber-800/60 px-3 py-1 rounded-lg">
                        +{statsMap[reqEmpId].ptoPending} days currently pending
                      </span>
                    )}
                  </div>
                )}

                {/* Multi-Entry Dates Section */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                        Dates &amp; Time Off Entries
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Need Friday and Monday/Tuesday off? Add two separate entries below so you don&apos;t count Sat/Sun.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddDraftEntry}
                      className="inline-flex items-center gap-1.5 bg-[#1e1e1e] hover:bg-zinc-800 text-white border border-zinc-700 hover:border-[#b7231a] px-3.5 py-2 rounded-xl text-xs font-bold transition self-start"
                    >
                      <Plus className="w-4 h-4 text-[#b7231a]" />
                      <span>Add Another Date / Range</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {reqEntries.map((entry, index) => (
                      <div
                        key={entry.id}
                        className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-4 space-y-4 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#b7231a] uppercase tracking-wider">
                            Entry #{index + 1}
                          </span>
                          {reqEntries.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDraftEntry(entry.id)}
                              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-red-400 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
                          {/* Mode: Single Date vs Date Range */}
                          <div className="lg:col-span-3">
                            <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                              Selection Type
                            </label>
                            <select
                              value={entry.mode}
                              onChange={(e) =>
                                updateDraftEntry(entry.id, { mode: e.target.value })
                              }
                              className="w-full bg-[#141414] border border-zinc-700 rounded-lg px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-[#b7231a]"
                            >
                              <option value="single">Single Date</option>
                              <option value="range">Date Range</option>
                            </select>
                          </div>

                          {/* Start Date */}
                          <div className={entry.mode === 'range' ? 'lg:col-span-3' : 'lg:col-span-3'}>
                            <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                              {entry.mode === 'range' ? 'Start Date' : 'Date'}
                            </label>
                            <DateDropdownPicker
                              value={entry.startDate}
                              minDate={`${activeYear}-01-01`}
                              maxDate={`${activeYear}-12-31`}
                              onChange={(val) =>
                                updateDraftEntry(entry.id, { startDate: val })
                              }
                            />
                          </div>

                          {/* End Date (if Range) OR Half/Full Day Selector (if Single) */}
                          {entry.mode === 'range' ? (
                            <div className="lg:col-span-3">
                              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                                End Date
                              </label>
                              <DateDropdownPicker
                                value={entry.endDate}
                                minDate={entry.startDate}
                                maxDate={`${activeYear}-12-31`}
                                onChange={(val) =>
                                  updateDraftEntry(entry.id, { endDate: val })
                                }
                              />
                            </div>
                          ) : (
                            <div className="lg:col-span-3">
                              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                                Full or Half Day
                              </label>
                              <select
                                value={entry.dayType}
                                onChange={(e) =>
                                  updateDraftEntry(entry.id, { dayType: e.target.value })
                                }
                                className="w-full bg-[#141414] border border-zinc-700 rounded-lg px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-[#b7231a]"
                              >
                                <option value="full">Full Day (1.0)</option>
                                <option value="half-am">Half Day — AM (0.5)</option>
                                <option value="half-pm">Half Day — PM (0.5)</option>
                              </select>
                            </div>
                          )}

                          {/* Leave Category: Paid PTO vs Unpaid */}
                          <div className="lg:col-span-3">
                            <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                              Leave Bucket
                            </label>
                            <select
                              value={entry.category}
                              onChange={(e) =>
                                updateDraftEntry(entry.id, { category: e.target.value })
                              }
                              className="w-full bg-[#141414] border border-zinc-700 rounded-lg px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-[#b7231a]"
                            >
                              <option value="pto">Paid PTO (Uses Bucket)</option>
                              <option value="unpaid">Non-Paid / Unpaid Time Off</option>
                            </select>
                          </div>
                        </div>

                        {/* Range Options & Exact Days Override */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/80 text-xs">
                          {entry.mode === 'range' ? (
                            <label className="inline-flex items-center gap-2 text-zinc-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(entry.excludeWeekends)}
                                onChange={(e) =>
                                  updateDraftEntry(entry.id, {
                                    excludeWeekends: e.target.checked,
                                  })
                                }
                                className="accent-[#b7231a] rounded"
                              />
                              <span>Exclude Sat &amp; Sun (if not regularly scheduled)</span>
                            </label>
                          ) : (
                            <span className="text-zinc-400">{summarizeEntry(entry)}</span>
                          )}

                          <div className="flex items-center gap-2">
                            <span className="text-zinc-400">Days Counted:</span>
                            <input
                              type="number"
                              step="0.5"
                              min="0.5"
                              max="60"
                              value={entry.days}
                              onChange={(e) =>
                                updateDraftEntry(entry.id, {
                                  days: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-20 bg-[#141414] border border-zinc-700 rounded-lg px-2.5 py-1 text-center font-bold text-white focus:outline-none focus:border-[#b7231a]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Optional Notes */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                    Notes / Coverage Details (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={reqNotes}
                    onChange={(e) => setReqNotes(e.target.value)}
                    placeholder="Add any context or shift coverage notes for Trevor..."
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#b7231a]"
                  />
                </div>

                {/* Request Total & Submit Bar */}
                <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="text-zinc-300">
                        Total Paid PTO:{' '}
                        <strong className="text-white text-base">{draftTotals.pto} days</strong>
                      </span>
                      {draftTotals.unpaid > 0 && (
                        <span className="text-amber-300">
                          • Unpaid Time Off: <strong>{draftTotals.unpaid} days</strong>
                        </span>
                      )}
                    </div>
                    {statsMap[reqEmpId] && (
                      <p className="text-xs text-zinc-400">
                        Projected remaining PTO balance after approval:{' '}
                        <strong
                          className={
                            statsMap[reqEmpId].ptoRemaining - draftTotals.pto < 0
                              ? 'text-red-400'
                              : 'text-emerald-400'
                          }
                        >
                          {Number(
                            (statsMap[reqEmpId].ptoRemaining - draftTotals.pto).toFixed(2)
                          )}{' '}
                          days
                        </strong>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-[#b7231a] hover:bg-[#9c1d15] text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-[#b7231a]/30 transition cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Request &amp; Email Trevor</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ==================================================================
            TAB: MY PTO HISTORY (EMPLOYEE SELF-SERVICE BALANCE & LOG)
           ================================================================== */}
        {activeTab === 'history' && (() => {
          const selectedEmp = statsMap[historyEmpId] || employeeStats[0];
          const empYearReqs = selectedEmp
            ? requests.filter(
                (r) => r.year === activeYear && r.employeeId === selectedEmp.id
              )
            : [];

          const approvedReqs = empYearReqs.filter((r) => r.status === 'approved');
          const pendingReqs = empYearReqs.filter((r) => r.status === 'pending');
          const rejectedReqs = empYearReqs.filter((r) => r.status === 'rejected');

          // Build unified chronological history of all approved PTO/unpaid + sick days
          const unifiedLog = [];
          if (selectedEmp) {
            approvedReqs.forEach((req) => {
              req.entries.forEach((ent) => {
                const isHalf = ent.dayType === 'half-am' || ent.dayType === 'half-pm';
                const periodSuffix =
                  ent.dayType === 'half-am'
                    ? ' (AM)'
                    : ent.dayType === 'half-pm'
                    ? ' (PM)'
                    : '';
                const dateLabel =
                  ent.mode === 'range' && ent.endDate && ent.endDate !== ent.startDate
                    ? `${formatShortDate(ent.startDate)} – ${formatDisplayDate(ent.endDate)}`
                    : formatDisplayDate(ent.startDate);

                unifiedLog.push({
                  id: `${req.id}-${ent.id}`,
                  sortDate: ent.startDate,
                  dateLabel,
                  amount: Number(ent.days) || 0,
                  typeLabel:
                    ent.category === 'unpaid'
                      ? 'Unpaid'
                      : isHalf
                      ? `PTO Half${periodSuffix}`
                      : 'PTO',
                  isSick: false,
                  isUnpaid: ent.category === 'unpaid',
                  note: req.notes || req.managerNote || '',
                });
              });
            });

            (selectedEmp.sickLogs || []).forEach((s) => {
              const isHalf = Number(s.amount) === 0.5;
              unifiedLog.push({
                id: s.id,
                sortDate: s.date,
                dateLabel: formatDisplayDate(s.date),
                amount: Number(s.amount) || 0,
                typeLabel: isHalf ? `Sick Half (${s.period})` : 'Sick',
                isSick: true,
                isUnpaid: false,
                note: '',
              });
            });

            unifiedLog.sort((a, b) => a.sortDate.localeCompare(b.sortDate));
          }

          return (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="bg-[#141414] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="px-6 py-6 border-b border-zinc-800 bg-gradient-to-r from-[#1a1a1a] to-[#141414] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-white">My PTO History</h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Select your name to view your {activeYear} starting PTO, days taken off, pending requests, and remaining balance.
                    </p>
                  </div>

                  <div className="w-full sm:w-64">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Select Staff Member
                    </label>
                    <select
                      value={selectedEmp?.id || ''}
                      onChange={(e) => setHistoryEmpId(e.target.value)}
                      className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#b7231a]"
                    >
                      {currentRoster.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedEmp && (
                  <div className="p-6 sm:p-8 space-y-6">
                    {/* 3-Card Balance Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                          Started {activeYear} With
                        </span>
                        <div className="text-2xl font-extrabold text-white mt-1">
                          {selectedEmp.startingPto}{' '}
                          <span className="text-xs font-semibold text-zinc-400">days</span>
                        </div>
                        {(selectedEmp.bonusHistory || []).length > 0 && (
                          <p className="text-[11px] text-emerald-400 mt-1">
                            Includes {selectedEmp.bonusHistory.length} bonus/adjustment entry
                          </p>
                        )}
                      </div>

                      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                          Total Used (PTO &amp; Sick)
                        </span>
                        <div className="text-2xl font-extrabold text-zinc-200 mt-1">
                          {selectedEmp.ptoUsed}{' '}
                          <span className="text-xs font-semibold text-zinc-400">days</span>
                        </div>
                        {selectedEmp.unpaidUsed > 0 && (
                          <p className="text-[11px] text-amber-300 mt-1">
                            +{selectedEmp.unpaidUsed} unpaid day(s) tracked separately
                          </p>
                        )}
                      </div>

                      <div className="bg-[#0d0d0d] border border-[#b7231a]/60 rounded-xl p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff8680]">
                          Remaining PTO Balance
                        </span>
                        <div className="text-2xl font-extrabold text-white mt-1">
                          {selectedEmp.ptoRemaining}{' '}
                          <span className="text-xs font-semibold text-zinc-400">days</span>
                        </div>
                        {selectedEmp.ptoPending > 0 && (
                          <p className="text-[11px] text-amber-300 mt-1">
                            {selectedEmp.ptoPending} day(s) currently pending approval
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Pending Requests Section (if any) */}
                    {pendingReqs.length > 0 && (
                      <div className="bg-amber-950/20 border border-amber-800/50 rounded-xl p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Pending Requests Awaiting Approval ({pendingReqs.length})</span>
                          </h3>
                        </div>
                        <div className="space-y-2">
                          {pendingReqs.map((req) => (
                            <div
                              key={req.id}
                              className="bg-[#0d0d0d] border border-zinc-800 rounded-lg p-3 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                            >
                              <div className="space-y-1">
                                <div className="font-semibold text-white">
                                  {req.entries.map((ent) => summarizeEntry(ent)).join('  •  ')}
                                </div>
                                {req.notes && (
                                  <div className="text-zinc-400 italic">&ldquo;{req.notes}&rdquo;</div>
                                )}
                              </div>
                              <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-950/70 text-amber-300 border border-amber-800/60 self-start sm:self-center">
                                Pending
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Chronological Log of Approved Days Taken Off */}
                    <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                          Chronological Days Taken Off ({activeYear})
                        </h3>
                        <span className="text-xs text-zinc-400">
                          {unifiedLog.length} {unifiedLog.length === 1 ? 'entry' : 'entries'}
                        </span>
                      </div>

                      {unifiedLog.length === 0 ? (
                        <p className="text-xs text-zinc-500 py-4 text-center">
                          No approved PTO or sick days recorded yet for {activeYear}.
                        </p>
                      ) : (
                        <div className="divide-y divide-zinc-800/80">
                          {unifiedLog.map((item) => (
                            <div
                              key={item.id}
                              className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-bold text-white text-sm">
                                  {item.dateLabel}
                                </span>
                                <span className="text-zinc-400">
                                  ({item.amount} {item.amount === 1 ? 'day' : 'days'})
                                </span>
                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                    item.isSick
                                      ? 'bg-zinc-800 text-amber-300 border border-amber-700/40'
                                      : item.isUnpaid
                                      ? 'bg-zinc-900 text-zinc-300 border border-zinc-700'
                                      : 'bg-[#b7231a]/20 text-[#ff8680] border border-[#b7231a]/40'
                                  }`}
                                >
                                  {item.typeLabel}
                                </span>
                              </div>
                              {item.note && (
                                <span className="text-zinc-400 italic">{item.note}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bonus / Allowance Adjustments (if any) */}
                    {(selectedEmp.bonusHistory || []).length > 0 && (
                      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-4 space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                          PTO Allowance Adjustments ({activeYear})
                        </h3>
                        <div className="space-y-1.5">
                          {selectedEmp.bonusHistory.map((b, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between text-xs bg-[#141414] px-3 py-2 rounded-lg border border-zinc-800"
                            >
                              <span className="text-zinc-200">{b.reason}</span>
                              <span className="font-bold text-emerald-400">
                                {b.days >= 0 ? `+${b.days}` : b.days} day(s)
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Declined Requests (if any) */}
                    {rejectedReqs.length > 0 && (
                      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-4 space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                          Declined Requests ({rejectedReqs.length})
                        </h3>
                        <div className="space-y-1.5">
                          {rejectedReqs.map((req) => (
                            <div
                              key={req.id}
                              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs bg-[#141414] px-3 py-2 rounded-lg border border-zinc-800 text-zinc-400"
                            >
                              <span>
                                {req.entries.map((ent) => summarizeEntry(ent)).join(' • ')}
                              </span>
                              {req.managerNote && (
                                <span className="italic text-zinc-500">
                                  Note: &ldquo;{req.managerNote}&rdquo;
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ==================================================================
            TAB 3: INTERACTIVE TEAM PTO CALENDAR
           ================================================================== */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            {/* Calendar Controls & Legend */}
            <div className="bg-[#141414] border border-zinc-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCalMonth((m) => (m === 0 ? 11 : m - 1))}
                  className="p-2.5 rounded-xl bg-[#1e1e1e] hover:bg-zinc-800 border border-zinc-700 text-white transition"
                  aria-label="Previous Month"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2">
                  <select
                    value={calMonth}
                    onChange={(e) => setCalMonth(Number(e.target.value))}
                    className="bg-[#0d0d0d] border border-zinc-700 rounded-xl px-4 py-2 text-base font-extrabold text-white focus:outline-none focus:border-[#b7231a]"
                  >
                    {[
                      'January',
                      'February',
                      'March',
                      'April',
                      'May',
                      'June',
                      'July',
                      'August',
                      'September',
                      'October',
                      'November',
                      'December',
                    ].map((name, idx) => (
                      <option key={name} value={idx}>
                        {name} {activeYear}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => setCalMonth((m) => (m === 11 ? 0 : m + 1))}
                  className="p-2.5 rounded-xl bg-[#1e1e1e] hover:bg-zinc-800 border border-zinc-700 text-white transition"
                  aria-label="Next Month"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Color Legend & Pending Toggle */}
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#b7231a] text-white font-semibold">
                  Approved PTO
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#b7231a]/25 text-[#ff8680] border border-[#b7231a] font-semibold">
                  Half-Day PTO
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/80 text-amber-300 border border-amber-700/70 font-semibold">
                  Unpaid Off
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 border border-zinc-600 font-semibold">
                  Sick / Half-Sick
                </span>
                <label className="inline-flex items-center gap-1.5 text-zinc-300 ml-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPendingOnCal}
                    onChange={(e) => setShowPendingOnCal(e.target.checked)}
                    className="accent-[#b7231a]"
                  />
                  <span>Show Pending</span>
                </label>
              </div>
            </div>

            {/* 7-Column Calendar Grid */}
            <div className="bg-[#141414] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="grid grid-cols-7 bg-[#0d0d0d] border-b border-zinc-800">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div
                    key={d}
                    className="py-3 text-center text-xs font-bold uppercase tracking-wider text-zinc-400"
                  >
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 auto-rows-fr bg-zinc-800/60 gap-px">
                {calendarGridDays.map((cell, idx) => {
                  if (!cell) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="min-h-[115px] bg-[#0c0c0c]/90 p-2"
                      />
                    );
                  }

                  const isWeekend = idx % 7 === 0 || idx % 7 === 6;

                  return (
                    <div
                      key={cell.dateStr}
                      onClick={() => setSelectedCalDate(cell)}
                      className={`min-h-[115px] p-2 transition cursor-pointer flex flex-col justify-between ${
                        isWeekend
                          ? 'bg-[#101010] hover:bg-[#171717]'
                          : 'bg-[#141414] hover:bg-[#1c1c1c]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                            cell.events.length > 0
                              ? 'bg-zinc-800 text-white'
                              : isWeekend
                              ? 'text-zinc-600'
                              : 'text-zinc-400'
                          }`}
                        >
                          {cell.day}
                        </span>
                        {cell.events.length > 0 && (
                          <span className="text-[10px] font-bold text-zinc-400">
                            {cell.events.length} off
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 overflow-y-auto max-h-[85px]">
                        {cell.events.map((ev) => {
                          let badgeClass = 'bg-[#b7231a] text-white';
                          if (ev.status === 'pending') {
                            badgeClass =
                              'bg-transparent text-zinc-200 border border-dashed border-[#b7231a]';
                          } else if (ev.type === 'pto-half') {
                            badgeClass =
                              'bg-[#b7231a]/25 text-[#ff8680] border border-[#b7231a]/70';
                          } else if (ev.type === 'unpaid') {
                            badgeClass =
                              'bg-amber-950/80 text-amber-300 border border-amber-700/70';
                          } else if (ev.type === 'sick') {
                            badgeClass =
                              'bg-zinc-800 text-zinc-200 border border-zinc-600';
                          }

                          return (
                            <div
                              key={ev.id}
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded truncate ${badgeClass}`}
                              title={`${ev.employeeName} — ${ev.label}${
                                ev.status === 'pending' ? ' (Pending)' : ''
                              }`}
                            >
                              {ev.employeeName.split(' ')[0]} • {ev.label}
                              {ev.status === 'pending' ? ' ?' : ''}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================
            TAB 4: STAFF ROSTER, MID-YEAR HIRES & SICK DAY LOGS
           ================================================================== */}
        {activeTab === 'staff' && isManagerUnlocked && (
          <div className="space-y-6">
            <div className="flex items-center justify-center">
              <button
                onClick={() => setShowAddEmployeeModal(true)}
                className="inline-flex items-center gap-2 bg-[#b7231a] hover:bg-[#9c1d15] text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg shadow-[#b7231a]/25 transition"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Employee / New Hire</span>
              </button>
            </div>

            {/* UPCOMING BIRTHDAYS & WORK ANNIVERSARIES SECTION */}
            <section className="bg-[#141414] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-6 py-4 border-b border-zinc-800 bg-[#181818] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#b7231a]" />
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      Birthdays &amp; Work Anniversaries
                    </h3>
                  </div>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 bg-[#0d0d0d] border border-zinc-800 px-3 py-1 rounded-full self-start sm:self-auto">
                  {upcomingMilestones.length} Upcoming{' '}
                  {upcomingMilestones.length === 1 ? 'Milestone' : 'Milestones'}
                </span>
              </div>

              {upcomingMilestones.length === 0 ? (
                <div className="p-6 text-center text-xs text-zinc-400">
                  Add employee birthdays or hire dates on their cards below to see upcoming milestones here.
                </div>
              ) : (
                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto">
                  {upcomingMilestones.map((m) => {
                    const isToday = m.daysUntil === 0;
                    const isSoon = m.daysUntil > 0 && m.daysUntil <= 14;
                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl p-3.5 border flex items-center justify-between gap-3 transition ${
                          isToday
                            ? 'bg-[#b7231a]/20 border-[#b7231a]'
                            : isSoon
                            ? 'bg-[#1a1414] border-[#b7231a]/50'
                            : 'bg-[#0d0d0d] border-zinc-800/90'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white truncate">
                              {m.employeeName}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                m.type === 'birthday'
                                  ? 'bg-[#b7231a]/25 text-[#ff8680] border border-[#b7231a]/50'
                                  : 'bg-zinc-800 text-amber-300 border border-amber-700/40'
                              }`}
                            >
                              {m.type === 'birthday' ? '🎂 Birthday' : '🏅 Anniversary'}
                            </span>
                            <span className="text-xs text-zinc-300 font-medium">
                              {m.detailLabel !== 'Birthday' ? m.detailLabel : ''}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-sm font-extrabold text-white">
                            {m.formattedDate}
                          </div>
                          <div
                            className={`text-[11px] font-bold mt-0.5 ${
                              isToday
                                ? 'text-[#ff8680]'
                                : isSoon
                                ? 'text-amber-300'
                                : 'text-zinc-500'
                            }`}
                          >
                            {isToday
                              ? 'Today!'
                              : m.daysUntil === 1
                              ? 'Tomorrow'
                              : `In ${m.daysUntil} days`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {employeeStats.map((emp) => {
                // Combine approved PTO/unpaid requests and sick days into one chronological list
                const empApprovedReqs = requests.filter(
                  (r) =>
                    r.year === activeYear &&
                    r.employeeId === emp.id &&
                    r.status === 'approved'
                );

                const chronologicalLogs = [];

                empApprovedReqs.forEach((req) => {
                  req.entries.forEach((ent) => {
                    const isHalf =
                      ent.dayType === 'half-am' || ent.dayType === 'half-pm';
                    const periodSuffix =
                      ent.dayType === 'half-am'
                        ? ' (AM)'
                        : ent.dayType === 'half-pm'
                        ? ' (PM)'
                        : '';
                    const dateLabel =
                      ent.mode === 'range' &&
                      ent.endDate &&
                      ent.endDate !== ent.startDate
                        ? `${formatShortDate(ent.startDate)} – ${formatDisplayDate(
                            ent.endDate
                          )}`
                        : formatDisplayDate(ent.startDate);

                    chronologicalLogs.push({
                      id: `${req.id}-${ent.id}`,
                      sortDate: ent.startDate,
                      dateLabel,
                      amount: Number(ent.days) || 0,
                      categoryLabel:
                        ent.category === 'unpaid'
                          ? 'Unpaid'
                          : isHalf
                          ? `PTO Half${periodSuffix}`
                          : 'PTO',
                      isSick: false,
                      isUnpaid: ent.category === 'unpaid',
                      note: req.notes || '',
                      sickId: null,
                    });
                  });
                });

                (emp.sickLogs || []).forEach((s) => {
                  const isHalf = Number(s.amount) === 0.5;
                  chronologicalLogs.push({
                    id: s.id,
                    sortDate: s.date,
                    dateLabel: formatDisplayDate(s.date),
                    amount: Number(s.amount) || 0,
                    categoryLabel: isHalf ? `Sick Half (${s.period})` : 'Sick',
                    isSick: true,
                    isUnpaid: false,
                    note: '',
                    sickId: s.id,
                  });
                });

                chronologicalLogs.sort((a, b) =>
                  a.sortDate.localeCompare(b.sortDate)
                );

                return (
                  <div
                    key={emp.id}
                    className="bg-[#141414] border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-white">{emp.name}</h3>
                          <p className="text-xs text-zinc-400">
                            {emp.role} • {emp.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-block text-xs font-extrabold bg-[#b7231a]/20 text-white border border-[#b7231a]/60 px-3 py-1 rounded-lg">
                            {emp.ptoRemaining} / {emp.startingPto} PTO Left
                          </span>
                          <button
                            type="button"
                            onClick={() => setDeleteEmpConfirm(emp)}
                            className="p-1.5 rounded-lg bg-[#0d0d0d] hover:bg-red-950/60 text-zinc-400 hover:text-red-400 border border-zinc-800 hover:border-red-800/60 transition"
                            title={`Remove ${emp.name} from ${activeYear}`}
                            aria-label={`Remove ${emp.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Hire Date & Birthday Row */}
                      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="bg-[#0d0d0d] border border-zinc-800/90 rounded-xl p-2.5">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                            Hire Date
                          </label>
                          <input
                            type="date"
                            defaultValue={
                              emp.hireDate && /^\d{4}-\d{2}-\d{2}$/.test(emp.hireDate)
                                ? emp.hireDate
                                : ''
                            }
                            key={`hire-${emp.id}-${emp.hireDate || ''}`}
                            onBlur={(e) =>
                              handleUpdateEmployeeField(
                                emp.id,
                                'hireDate',
                                e.target.value,
                                (name, val) =>
                                  val
                                    ? `Updated hire date for ${name}.`
                                    : `Cleared hire date for ${name}.`
                              )
                            }
                            className="w-full bg-[#141414] border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#b7231a]"
                          />
                        </div>

                        <div className="bg-[#0d0d0d] border border-zinc-800/90 rounded-xl p-2.5">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                            Birthday
                          </label>
                          <input
                            type="date"
                            defaultValue={
                              emp.birthday && /^\d{4}-\d{2}-\d{2}$/.test(emp.birthday)
                                ? emp.birthday
                                : ''
                            }
                            key={`bday-${emp.id}-${emp.birthday || ''}`}
                            onBlur={(e) =>
                              handleUpdateEmployeeField(
                                emp.id,
                                'birthday',
                                e.target.value,
                                (name, val) =>
                                  val
                                    ? `Updated birthday for ${name}.`
                                    : `Cleared birthday for ${name}.`
                              )
                            }
                            className="w-full bg-[#141414] border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#b7231a]"
                          />
                        </div>
                      </div>

                      {/* Optional Supervisor Email Field */}
                      <div className="mt-2.5 bg-[#0d0d0d] border border-zinc-800/90 rounded-xl p-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Supervisor Email (Optional — CC&apos;d on Approvals)
                        </label>
                        <input
                          type="email"
                          defaultValue={emp.supervisorEmail || ''}
                          key={`sup-${emp.id}-${emp.supervisorEmail || ''}`}
                          onBlur={(e) =>
                            handleUpdateSupervisorEmail(emp.id, e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.currentTarget.blur();
                            }
                          }}
                          placeholder="Leave blank if you are their direct supervisor"
                          className="w-full bg-[#141414] border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#b7231a]"
                        />
                      </div>

                      {/* Chronological Days Taken Off */}
                      <div className="mt-3 bg-[#0d0d0d] border border-zinc-800/90 rounded-xl p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                            Days Taken Off ({activeYear})
                          </span>
                          <span className="text-[11px] text-zinc-500">
                            {chronologicalLogs.length}{' '}
                            {chronologicalLogs.length === 1 ? 'entry' : 'entries'}
                          </span>
                        </div>

                        {chronologicalLogs.length === 0 ? (
                          <p className="text-xs text-zinc-500">
                            No days taken off recorded in {activeYear}.
                          </p>
                        ) : (
                          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                            {chronologicalLogs.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between text-xs bg-[#141414] px-2.5 py-1.5 rounded-lg border border-zinc-800"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-white">
                                    {item.dateLabel}
                                  </span>
                                  <span className="text-zinc-400">
                                    ({item.amount} {item.amount === 1 ? 'day' : 'days'})
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                      item.isSick
                                        ? 'bg-zinc-800 text-amber-300 border border-amber-700/40'
                                        : item.isUnpaid
                                        ? 'bg-zinc-900 text-zinc-300 border border-zinc-700'
                                        : 'bg-[#b7231a]/20 text-[#ff8680] border border-[#b7231a]/40'
                                    }`}
                                  >
                                    {item.categoryLabel}
                                  </span>
                                  {item.note && (
                                    <span className="text-zinc-500 truncate max-w-[160px]">
                                      — {item.note}
                                    </span>
                                  )}
                                </div>
                                {item.sickId && (
                                  <button
                                    onClick={() => handleDeleteSickLog(emp.id, item.sickId)}
                                    className="text-zinc-500 hover:text-red-400 ml-2 shrink-0"
                                    title="Delete sick entry"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-zinc-800/80">
                      <button
                        onClick={() => {
                          setEditAllowanceEmp(emp);
                          setAllowanceMode('add');
                          setAllowanceDays(1);
                          setAllowanceReason('');
                        }}
                        className="flex items-center justify-center gap-1.5 bg-[#1e1e1e] hover:bg-zinc-800 text-white border border-zinc-700 text-xs font-bold py-2.5 rounded-xl transition"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#b7231a]" />
                        <span>Adjust Annual PTO</span>
                      </button>
                      <button
                        onClick={() => setSickModalEmp(emp)}
                        className="flex items-center justify-center gap-1.5 bg-[#1e1e1e] hover:bg-zinc-800 text-white border border-zinc-700 text-xs font-bold py-2.5 rounded-xl transition"
                      >
                        <HeartPulse className="w-3.5 h-3.5 text-amber-400" />
                        <span>Log Sick Day</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ====================================================================
          MODAL: CONFIRM REMOVE EMPLOYEE FROM ACTIVE YEAR
         ==================================================================== */}
      {deleteEmpConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#b7231a]" />
                <h3 className="font-bold text-base text-white">Remove Employee</h3>
              </div>
              <button
                onClick={() => setDeleteEmpConfirm(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-zinc-300 leading-relaxed">
                Are you sure you want to remove{' '}
                <strong className="text-white">{deleteEmpConfirm.name}</strong> from the{' '}
                <strong className="text-white">{activeYear}</strong> roster?
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                This removes them from {activeYear} balances, the request dropdown, and upcoming milestones while keeping any prior calendar years intact.
              </p>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteEmpConfirm(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveEmployee(deleteEmpConfirm)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#b7231a] hover:bg-[#9c1d15] text-white"
                >
                  Remove from {activeYear}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: ADD EMPLOYEE / NEW HIRE
         ==================================================================== */}
      {showAddEmployeeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#b7231a]" />
                <h3 className="font-bold text-base text-white">
                  Add Employee / New Hire ({activeYear})
                </h3>
              </div>
              <button
                onClick={() => setShowAddEmployeeModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Jordan Taylor"
                    value={newEmpForm.name}
                    onChange={(e) =>
                      setNewEmpForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Role / Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., News Reporter"
                    value={newEmpForm.role}
                    onChange={(e) =>
                      setNewEmpForm((prev) => ({ ...prev, role: e.target.value }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Employee Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="jordan@kniakrls.com"
                    value={newEmpForm.email}
                    onChange={(e) =>
                      setNewEmpForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Supervisor Email (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="Leave blank if direct report"
                    value={newEmpForm.supervisorEmail}
                    onChange={(e) =>
                      setNewEmpForm((prev) => ({
                        ...prev,
                        supervisorEmail: e.target.value,
                      }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Hire Date
                  </label>
                  <input
                    type="date"
                    value={newEmpForm.hireDate}
                    onChange={(e) =>
                      setNewEmpForm((prev) => ({ ...prev, hireDate: e.target.value }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Birthday (Optional)
                  </label>
                  <input
                    type="date"
                    value={newEmpForm.birthday}
                    onChange={(e) =>
                      setNewEmpForm((prev) => ({ ...prev, birthday: e.target.value }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    {activeYear} PTO Days *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    required
                    value={newEmpForm.startingPto}
                    onChange={(e) =>
                      setNewEmpForm((prev) => ({
                        ...prev,
                        startingPto: e.target.value,
                      }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#b7231a]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddEmployeeModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#b7231a] hover:bg-[#9c1d15] text-white"
                >
                  Add to {activeYear} Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: ADJUST ANNUAL PTO ALLOWANCE
         ==================================================================== */}
      {editAllowanceEmp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <h3 className="font-bold text-base text-white">
                Adjust {activeYear} PTO — {editAllowanceEmp.name}
              </h3>
              <button
                onClick={() => setEditAllowanceEmp(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAllowance} className="p-6 space-y-4">
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-3 text-xs text-zinc-300">
                Current Starting PTO:{' '}
                <strong className="text-white">{editAllowanceEmp.startingPto} days</strong> •
                Remaining:{' '}
                <strong className="text-white">{editAllowanceEmp.ptoRemaining} days</strong>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Adjustment Type
                </label>
                <select
                  value={allowanceMode}
                  onChange={(e) => setAllowanceMode(e.target.value)}
                  className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                >
                  <option value="add">Add / Subtract Earned Bonus Days</option>
                  <option value="set">Set Exact Starting PTO Total</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  {allowanceMode === 'add'
                    ? 'Days to Add (use negative to subtract)'
                    : `New ${activeYear} Starting PTO Days`}
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={allowanceDays}
                  onChange={(e) => setAllowanceDays(e.target.value)}
                  className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#b7231a]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Reason / Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Extra day earned for weekend coverage"
                  value={allowanceReason}
                  onChange={(e) => setAllowanceReason(e.target.value)}
                  className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditAllowanceEmp(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#b7231a] hover:bg-[#9c1d15] text-white"
                >
                  Save PTO Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: LOG SICK DAY / HALF SICK DAY
         ==================================================================== */}
      {sickModalEmp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base text-white">
                  Log Sick Day — {sickModalEmp.name}
                </h3>
              </div>
              <button
                onClick={() => setSickModalEmp(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogSickDay} className="p-6 space-y-4">
              <p className="text-xs text-zinc-400">
                Sick days automatically deduct from{' '}
                <strong className="text-white">{sickModalEmp.name}&apos;s</strong>{' '}
                {activeYear} PTO balance ({sickModalEmp.ptoRemaining} days remaining).
              </p>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Date *
                </label>
                <DateDropdownPicker
                  value={sickForm.date}
                  minDate={`${activeYear}-01-01`}
                  maxDate={`${activeYear}-12-31`}
                  onChange={(val) =>
                    setSickForm((prev) => ({ ...prev, date: val }))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Duration *
                  </label>
                  <select
                    value={sickForm.amount}
                    onChange={(e) =>
                      setSickForm((prev) => ({
                        ...prev,
                        amount: Number(e.target.value),
                      }))
                    }
                    className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                  >
                    <option value={1}>Full Sick Day (1.0)</option>
                    <option value={0.5}>Half Sick Day (0.5)</option>
                  </select>
                </div>

                {Number(sickForm.amount) === 0.5 && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                      Half-Day Period
                    </label>
                    <select
                      value={sickForm.period}
                      onChange={(e) =>
                        setSickForm((prev) => ({ ...prev, period: e.target.value }))
                      }
                      className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#b7231a]"
                    >
                      <option value="AM">AM (Morning)</option>
                      <option value="PM">PM (Afternoon)</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSickModalEmp(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#b7231a] hover:bg-[#9c1d15] text-white"
                >
                  Log Sick Day
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: START NEW CALENDAR YEAR (2028, 2029, ETC.)
         ==================================================================== */}
      {showNewYearModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-[#b7231a]" />
                <h3 className="font-bold text-base text-white">Start New PTO Calendar Year</h3>
              </div>
              <button
                onClick={() => setShowNewYearModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewYear} className="p-6 space-y-4">
              <p className="text-xs text-zinc-400 leading-relaxed">
                Creates a fresh calendar year with your current {activeYear} staff roster and resets used PTO balances to 0 while keeping {activeYear} records archived.
              </p>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  New Calendar Year *
                </label>
                <input
                  type="number"
                  min={2027}
                  max={2099}
                  required
                  value={newYearInput}
                  onChange={(e) => setNewYearInput(e.target.value)}
                  className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#b7231a]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Optional Default PTO Override (leave blank to keep each person&apos;s current allowance)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="Keep individual starting PTO"
                  value={rolloverDefaultDays}
                  onChange={(e) => setRolloverDefaultDays(e.target.value)}
                  className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#b7231a]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewYearModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#b7231a] hover:bg-[#9c1d15] text-white"
                >
                  Create {newYearInput} Year
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: EMAIL NOTIFICATION DISPATCH
         ==================================================================== */}
      {emailModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#b7231a]" />
                <h3 className="font-bold text-base text-white">
                  {emailModal.contextLabel || 'Email Notification Ready'}
                </h3>
              </div>
              <button
                onClick={() => setEmailModal(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-3.5 space-y-1.5 text-xs">
                <div>
                  <span className="text-zinc-400 font-semibold">To: </span>
                  <span className="text-white font-bold">{emailModal.to}</span>
                </div>
                {emailModal.cc && (
                  <div>
                    <span className="text-zinc-400 font-semibold">CC: </span>
                    <span className="text-white font-bold">{emailModal.cc}</span>
                  </div>
                )}
                <div>
                  <span className="text-zinc-400 font-semibold">Subject: </span>
                  <span className="text-zinc-200">{emailModal.subject}</span>
                </div>
                <pre className="mt-2 pt-2 border-t border-zinc-800 whitespace-pre-wrap font-sans text-zinc-300 max-h-44 overflow-y-auto">
                  {emailModal.body}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `To: ${emailModal.to}${
                        emailModal.cc ? `\nCC: ${emailModal.cc}` : ''
                      }\nSubject: ${emailModal.subject}\n\n${emailModal.body}`
                    );
                    setCopiedEmail(true);
                    triggerToast('Email text copied to clipboard.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
                >
                  {copiedEmail ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
                </button>

                <a
                  href={emailModal.gmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setEmailModal(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] hover:bg-zinc-800 text-white border border-zinc-700"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#b7231a]" />
                  <span>Open in Gmail</span>
                </a>

                <a
                  href={emailModal.mailtoUrl}
                  onClick={() => setEmailModal(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#b7231a] hover:bg-[#9c1d15] text-white"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Open in Email App</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: CALENDAR DAY DETAIL DRAWER
         ==================================================================== */}
      {selectedCalDate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <h3 className="font-bold text-base text-white">
                {formatDisplayDate(selectedCalDate.dateStr)}
              </h3>
              <button
                onClick={() => setSelectedCalDate(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              {selectedCalDate.events.length === 0 ? (
                <p className="text-sm text-zinc-400 text-center py-4">
                  Full team scheduled — nobody is off on this date.
                </p>
              ) : (
                selectedCalDate.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-[#0d0d0d] border border-zinc-800 rounded-xl p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm text-white">{ev.employeeName}</p>
                      {ev.notes && <p className="text-xs text-zinc-400 mt-0.5">{ev.notes}</p>}
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                        ev.type === 'sick'
                          ? 'bg-zinc-800 text-zinc-200'
                          : ev.type === 'unpaid'
                          ? 'bg-amber-950/80 text-amber-300'
                          : 'bg-[#b7231a] text-white'
                      }`}
                    >
                      {ev.label} {ev.status === 'pending' ? '(Pending)' : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: MANAGER PIN UNLOCK
         ==================================================================== */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-zinc-700 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-[#181818]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#b7231a]" />
                <h3 className="font-bold text-base text-white">Manager Access Required</h3>
              </div>
              <button
                onClick={() => {
                  setPinModalOpen(false);
                  setPinError('');
                }}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pinInput.trim() === managerPin) {
                  setIsManagerUnlocked(true);
                  setPinModalOpen(false);
                  setPinInput('');
                  setPinError('');
                  if (pendingProtectedAction?.type === 'tab') {
                    setActiveTab(pendingProtectedAction.tab);
                  }
                  triggerToast('Manager Dashboard unlocked.');
                } else {
                  setPinError('Incorrect PIN. Please try again.');
                }
              }}
              className="p-6 space-y-4"
            >
              <p className="text-xs text-zinc-400 leading-relaxed">
                Enter your Manager PIN to view employee PTO balances, approve/reject requests, or edit staff allowances.
              </p>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Manager PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  required
                  placeholder="Enter Manager PIN"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  className="w-full bg-[#0d0d0d] border border-zinc-700 rounded-xl px-4 py-3 text-center text-lg tracking-widest font-bold text-white focus:outline-none focus:border-[#b7231a]"
                />
                {pinError && <p className="text-xs text-red-400 mt-1.5">{pinError}</p>}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1e1e1e] text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#b7231a] hover:bg-[#9c1d15] text-white"
                >
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
