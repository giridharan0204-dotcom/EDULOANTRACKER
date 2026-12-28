import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Calculator,
  CheckCircle2,
  Clock,
  Database,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import {
  LoanStatus,
  type AuthorizedOfficer,
  type LoanApplication,
  type UserProfile,
} from '../types';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  formatCompactCurrency,
  formatCurrency,
  formatTimestamp,
} from '../lib/validation';
import {
  addAuthorizedOfficer,
  isBootstrappedAdminEmail,
  removeAuthorizedOfficer,
  seedDemoApplications,
  subscribeToAllApplications,
  subscribeToOfficers,
  updateLoanApplicationReview,
} from '../services/firestoreService';
import {
  firebaseProjectId,
  firestoreDatabaseId,
  getFriendlyErrorMessage,
} from '../firebase/config';
import { EduFinLogo } from '../components/EduFinLogo';
import { EligibilityLabel, StatusBadge } from '../components/StatusBadge';
import { ApplicationDetailModal } from '../components/ApplicationDetailModal';
import { EmiCalculator } from '../components/EmiCalculator';
import { EligibilityEstimator } from '../components/EligibilityEstimator';
import { ConfirmDialog } from '../components/ConfirmDialog';

type OfficerTab = 'dashboard' | 'applications' | 'officers' | 'tools' | 'setup';

const STATUS_COLORS: Record<LoanStatus, string> = {
  [LoanStatus.PENDING]: '#0284C7',
  [LoanStatus.UNDER_REVIEW]: '#D97706',
  [LoanStatus.APPROVED]: '#059669',
  [LoanStatus.REJECTED]: '#E11D48',
};

interface OfficerPortalProps {
  user: User;
  profile: UserProfile;
  onGoHome: () => void;
  onSwitchToStudent: () => void;
  onRequestLogout: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export const OfficerPortal: React.FC<OfficerPortalProps> = ({
  user,
  profile,
  onGoHome,
  onSwitchToStudent,
  onRequestLogout,
  onNotify,
}) => {
  const isAdmin = isBootstrappedAdminEmail(user.email, user.emailVerified);

  const [tab, setTab] = useState<OfficerTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [appsError, setAppsError] = useState<string | null>(null);

  const [officers, setOfficers] = useState<AuthorizedOfficer[]>([]);
  const [loadingOfficers, setLoadingOfficers] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LoanStatus>('All');
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);

  // Quick table Approve/Reject confirmation state
  const [quickDecision, setQuickDecision] = useState<{
    application: LoanApplication;
    newStatus: LoanStatus.APPROVED | LoanStatus.REJECTED;
  } | null>(null);
  const [quickSaving, setQuickSaving] = useState(false);

  // Admin officer add form
  const [newOfficerUid, setNewOfficerUid] = useState('');
  const [newOfficerName, setNewOfficerName] = useState('');
  const [newOfficerEmail, setNewOfficerEmail] = useState('');
  const [addingOfficer, setAddingOfficer] = useState(false);
  const [officerToRevoke, setOfficerToRevoke] = useState<AuthorizedOfficer | null>(null);
  const [revokingOfficer, setRevokingOfficer] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [activeTool, setActiveTool] = useState<'emi' | 'eligibility'>('emi');

  useEffect(() => {
    setLoadingApps(true);
    setAppsError(null);
    const unsub = subscribeToAllApplications(
      (items) => {
        setApplications(items);
        setLoadingApps(false);
        setSelectedApp((prev) =>
          prev ? items.find((i) => i.applicationId === prev.applicationId) || prev : null
        );
      },
      (err) => {
        setAppsError(getFriendlyErrorMessage(err));
        setLoadingApps(false);
      }
    );
    return unsub;
  }, []);

  useEffect(() => {
    if (tab !== 'officers') return;
    setLoadingOfficers(true);
    const unsub = subscribeToOfficers(
      (items) => {
        setOfficers(items);
        setLoadingOfficers(false);
      },
      () => {
        setLoadingOfficers(false);
      }
    );
    return unsub;
  }, [tab]);

  const metrics = useMemo(() => {
    const total = applications.length;
    const pendingInitial = applications.filter((a) => a.status === LoanStatus.PENDING).length;
    const underReview = applications.filter((a) => a.status === LoanStatus.UNDER_REVIEW).length;
    const pending = pendingInitial + underReview;
    const approved = applications.filter((a) => a.status === LoanStatus.APPROVED).length;
    const rejected = applications.filter((a) => a.status === LoanStatus.REJECTED).length;
    const totalRequested = applications.reduce((sum, a) => sum + (a.loanAmount || 0), 0);

    const distributionData = [
      {
        name: 'Pending',
        value: pendingInitial,
        amount: applications.filter((a) => a.status === LoanStatus.PENDING).reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.PENDING],
      },
      {
        name: 'Under Review',
        value: underReview,
        amount: applications.filter((a) => a.status === LoanStatus.UNDER_REVIEW).reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.UNDER_REVIEW],
      },
      {
        name: 'Approved',
        value: approved,
        amount: applications.filter((a) => a.status === LoanStatus.APPROVED).reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.APPROVED],
      },
      {
        name: 'Rejected',
        value: rejected,
        amount: applications.filter((a) => a.status === LoanStatus.REJECTED).reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.REJECTED],
      },
    ];

    return { total, pending, pendingInitial, underReview, approved, rejected, totalRequested, distributionData };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesSearch =
        !q ||
        app.studentName.toLowerCase().includes(q) ||
        app.applicationId.toLowerCase().includes(q) ||
        app.college.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [applications, searchTerm, statusFilter]);

  const handleConfirmQuickDecision = async () => {
    if (!quickDecision || quickSaving) return;
    setQuickSaving(true);
    try {
      const { application, newStatus } = quickDecision;
      const defaultNote =
        newStatus === LoanStatus.APPROVED
          ? 'Approved via Bank Officer dashboard.'
          : 'Rejected via Bank Officer dashboard. Contact your officer for further details.';

      await updateLoanApplicationReview({
        officer: user,
        officerName: profile.name,
        application,
        newStatus,
        remarks: application.remarks?.trim() || defaultNote,
      });

      onNotify(
        'success',
        `Application ${newStatus}`,
        `${application.applicationId} updated in Firestore.`
      );
      setQuickDecision(null);
    } catch (err) {
      onNotify('error', 'Decision update failed', getFriendlyErrorMessage(err));
    } finally {
      setQuickSaving(false);
    }
  };

  const handleSeedDemo = async () => {
    if (seeding || !isAdmin) return;
    setSeeding(true);
    try {
      const count = await seedDemoApplications(user, profile.name);
      if (count === 0) {
        onNotify('info', 'Demo records already exist', 'All 4 fictional sample applications are already present in Firestore.');
      } else {
        onNotify('success', `Added ${count} fictional applications`, 'Charts and KPI metrics updated live from Firestore.');
      }
    } catch (err) {
      onNotify('error', 'Failed to seed demo records', getFriendlyErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleAddOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (addingOfficer || !isAdmin) return;
    setAddingOfficer(true);
    try {
      await addAuthorizedOfficer(user, {
        uid: newOfficerUid,
        name: newOfficerName,
        email: newOfficerEmail,
      });
      setNewOfficerUid('');
      setNewOfficerName('');
      setNewOfficerEmail('');
      onNotify('success', 'Officer authorized', 'The account now has Bank Officer permissions.');
    } catch (err) {
      onNotify('error', 'Could not authorize officer', getFriendlyErrorMessage(err));
    } finally {
      setAddingOfficer(false);
    }
  };

  const handleConfirmRevoke = async () => {
    if (!officerToRevoke || revokingOfficer) return;
    setRevokingOfficer(true);
    try {
      await removeAuthorizedOfficer(officerToRevoke.uid);
      onNotify('success', 'Access revoked', `${officerToRevoke.name} removed from authorized officers.`);
      setOfficerToRevoke(null);
    } catch (err) {
      onNotify('error', 'Revoke failed', getFriendlyErrorMessage(err));
    } finally {
      setRevokingOfficer(false);
    }
  };

  const navItems: Array<{ id: OfficerTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', icon: FileSpreadsheet },
    { id: 'officers', label: 'Authorized Officers', icon: Users },
    { id: 'tools', label: 'Financial Tools', icon: Calculator },
    { id: 'setup', label: 'Database & Rules', icon: Database },
  ];

  const handleSelectTab = (next: OfficerTab) => {
    setTab(next);
    setSidebarOpen(false);
  };

  const initials = (profile.name || 'O')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const canActOnRow = (app: LoanApplication) => {
    const isTerminal = app.status === LoanStatus.APPROVED || app.status === LoanStatus.REJECTED;
    return !isTerminal || isAdmin;
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fintech Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 fintech-sidebar-surface text-white flex flex-col transform transition-transform duration-200 lg:translate-x-0 lg:static shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded"
          >
            <EduFinLogo variant="light" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Bank Officer navigation">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Bank Officer Portal
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-5 mt-5 border-t border-white/10">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Preview Flow
            </p>
            <button
              type="button"
              onClick={onSwitchToStudent}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-teal-300 hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Student Portal</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/5 border border-white/10">
            <div className="w-8 h-8 rounded-lg bg-teal-600/30 border border-teal-400/30 text-teal-200 font-display text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{profile.name}</p>
              <p className="text-[11px] text-teal-300 truncate">
                {isAdmin ? 'Lead Officer (Admin)' : 'Bank Officer'}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={onGoHome}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={onRequestLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs text-slate-500 truncate">
              Bank Officer Portal /{' '}
              <span className="text-navy-900 font-semibold">
                {navItems.find((i) => i.id === tab)?.label}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && applications.length === 0 && !loadingApps && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {seeding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Load Demo Data</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSelectTab('applications')}
              className="px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              Review Queue
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {appsError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
              {appsError}
            </div>
          )}

          {/* DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                    Officer Management Dashboard
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Portfolio metrics and charts calculated live from Cloud Firestore.
                  </p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedDemo}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-60 self-start sm:self-auto whitespace-nowrap"
                  >
                    {seeding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Seed 4 Fictional Records</span>
                  </button>
                )}
              </div>

              {/* 5 Dynamic KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="fintech-card fintech-card-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">Total</p>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-navy-800 flex items-center justify-center">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-navy-900">
                    {loadingApps ? '—' : metrics.total}
                  </p>
                </div>

                <div className="fintech-card fintech-card-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">Pending</p>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-amber-700">
                    {loadingApps ? '—' : metrics.pending}
                  </p>
                </div>

                <div className="fintech-card fintech-card-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">Approved</p>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-emerald-700">
                    {loadingApps ? '—' : metrics.approved}
                  </p>
                </div>

                <div className="fintech-card fintech-card-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-500">Rejected</p>
                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-rose-700">
                    {loadingApps ? '—' : metrics.rejected}
                  </p>
                </div>

                <div className="col-span-2 md:col-span-1 rounded-[14px] fintech-hero-surface text-white p-5 shadow-md shadow-navy-950/15">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-300">Requested</p>
                    <div className="w-8 h-8 rounded-lg bg-white/10 text-teal-300 flex items-center justify-center">
                      <Wallet className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-xl font-bold text-white">
                    {loadingApps ? '—' : formatCompactCurrency(metrics.totalRequested)}
                  </p>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="fintech-card p-6">
                  <h2 className="text-sm font-bold text-navy-900 mb-1">
                    Application Status Distribution
                  </h2>
                  <p className="text-xs text-slate-500 mb-4">Count by current review stage</p>
                  <div className="h-64 w-full">
                    {metrics.total === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-500">
                        Submit or seed applications to display status distribution.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={metrics.distributionData.filter((d) => d.value > 0)}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={90}
                            paddingAngle={3}
                          >
                            {metrics.distributionData
                              .filter((d) => d.value > 0)
                              .map((entry) => (
                                <Cell key={entry.name} fill={entry.color} />
                              ))}
                          </Pie>
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="fintech-card p-6">
                  <h2 className="text-sm font-bold text-navy-900 mb-1">
                    Requested Loan Amount by Status
                  </h2>
                  <p className="text-xs text-slate-500 mb-4">Total INR volume across review stages</p>
                  <div className="h-64 w-full">
                    {metrics.total === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-500">
                        Submit or seed applications to display loan volume chart.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={metrics.distributionData}
                          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11, fill: '#64748B' }}
                            axisLine={{ stroke: '#CBD5E1' }}
                            tickLine={false}
                          />
                          <YAxis
                            tickFormatter={(v) => formatCompactCurrency(Number(v))}
                            tick={{ fontSize: 11, fill: '#64748B' }}
                            axisLine={false}
                            tickLine={false}
                            width={72}
                          />
                          <Tooltip
                            formatter={(val) => formatCurrency(Number(val))}
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              borderColor: '#E2E8F0',
                              borderRadius: '10px',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="amount" name="Requested Amount" radius={[6, 6, 0, 0]}>
                            {metrics.distributionData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Applications Table */}
              <div className="fintech-card overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <h2 className="text-base font-bold text-navy-900">Recent Applications</h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('applications')}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                  >
                    View All Applications
                  </button>
                </div>

                {loadingApps ? (
                  <div className="p-6 space-y-3 animate-pulse">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-10 bg-slate-100 rounded-lg" />
                    ))}
                  </div>
                ) : applications.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-semibold text-navy-900">No applications in Firestore yet</p>
                    <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                      Switch to the Student Portal to submit a real loan application, or seed 4 fictional records to preview portfolio analytics.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-6 whitespace-nowrap">Application ID</th>
                          <th className="py-3 px-4 whitespace-nowrap">Student</th>
                          <th className="py-3 px-4 whitespace-nowrap">Institution</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Requested</th>
                          <th className="py-3 px-4 whitespace-nowrap">Status</th>
                          <th className="py-3 px-6 text-right whitespace-nowrap">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {applications.slice(0, 6).map((app) => (
                          <tr key={app.applicationId} className="hover:bg-slate-50/90 transition-colors">
                            <td className="py-3.5 px-6 font-mono tabular-nums text-xs font-medium text-navy-900 whitespace-nowrap">
                              {app.applicationId}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-slate-900">{app.studentName}</p>
                              <p className="text-xs text-slate-500">{app.course}</p>
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 text-xs max-w-[200px] truncate">
                              {app.college}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-navy-900 whitespace-nowrap">
                              {formatCurrency(app.loanAmount)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {canActOnRow(app) && app.status !== LoanStatus.APPROVED && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuickDecision({
                                        application: app,
                                        newStatus: LoanStatus.APPROVED,
                                      })
                                    }
                                    className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors"
                                    title="Approve application"
                                  >
                                    Approve
                                  </button>
                                )}
                                {canActOnRow(app) && app.status !== LoanStatus.REJECTED && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuickDecision({
                                        application: app,
                                        newStatus: LoanStatus.REJECTED,
                                      })
                                    }
                                    className="px-2.5 py-1 text-xs font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md transition-colors"
                                    title="Reject application"
                                  >
                                    Reject
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedApp(app)}
                                  className="px-2.5 py-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
                                >
                                  Details
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ALL APPLICATIONS */}
          {tab === 'applications' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                  All Loan Applications
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Search by student name or application ID, filter by status, and approve, reject, or review details.
                </p>
              </div>

              <div className="fintech-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search student name, application ID, or college..."
                    className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['All', LoanStatus.PENDING, LoanStatus.UNDER_REVIEW, LoanStatus.APPROVED, LoanStatus.REJECTED] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
                          statusFilter === st
                            ? 'bg-white text-navy-900 shadow-sm'
                            : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="fintech-card overflow-hidden">
                {loadingApps ? (
                  <div className="p-6 space-y-3 animate-pulse">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-12 bg-slate-100 rounded-lg" />
                    ))}
                  </div>
                ) : filteredApplications.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-sm font-semibold text-navy-900">
                      No applications match your search or status filter.
                    </p>
                    {(searchTerm || statusFilter !== 'All') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm('');
                          setStatusFilter('All');
                        }}
                        className="mt-3 text-xs font-semibold text-teal-700 hover:text-teal-900"
                      >
                        Reset filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-5 whitespace-nowrap">Application ID</th>
                          <th className="py-3 px-4 whitespace-nowrap">Student & Course</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Family Income</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Loan Amount</th>
                          <th className="py-3 px-4 whitespace-nowrap">Pre-Check</th>
                          <th className="py-3 px-4 whitespace-nowrap">Status</th>
                          <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredApplications.map((app) => (
                          <tr key={app.applicationId} className="hover:bg-slate-50/90 transition-colors">
                            <td className="py-3.5 px-5 font-mono tabular-nums text-xs font-medium text-navy-900 whitespace-nowrap">
                              <p>{app.applicationId}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {app.applicationDate || formatTimestamp(app.updatedAt)}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-slate-900">{app.studentName}</p>
                              <p className="text-xs text-slate-500">{app.college} · {app.course}</p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                              {formatCurrency(app.familyIncome)}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-navy-900 whitespace-nowrap">
                              {formatCurrency(app.loanAmount)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <EligibilityLabel band={app.eligibilityBand} />
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {canActOnRow(app) && app.status !== LoanStatus.APPROVED && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuickDecision({
                                        application: app,
                                        newStatus: LoanStatus.APPROVED,
                                      })
                                    }
                                    className="px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors"
                                  >
                                    Approve
                                  </button>
                                )}
                                {canActOnRow(app) && app.status !== LoanStatus.REJECTED && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuickDecision({
                                        application: app,
                                        newStatus: LoanStatus.REJECTED,
                                      })
                                    }
                                    className="px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-md transition-colors"
                                  >
                                    Reject
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedApp(app)}
                                  className="px-3 py-1.5 text-xs font-semibold text-navy-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                                >
                                  View Details
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AUTHORIZED OFFICERS */}
          {tab === 'officers' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                  Authorized Bank Officers
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage who can access the Bank Officer Portal and update loan application statuses in Firestore.
                </p>
              </div>

              <div className="fintech-card p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-bold text-navy-900">Bootstrapped Administrator</h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      <span className="font-mono font-medium text-navy-900">{BOOTSTRAPPED_ADMIN_EMAIL}</span> is permanently authorized with verified email enforcement in <span className="font-mono">firestore.rules</span> and can authorize or revoke additional bank officer UIDs below.
                    </p>
                  </div>
                </div>
              </div>

              {isAdmin && (
                <form onSubmit={handleAddOfficer} className="fintech-card p-6">
                  <h2 className="text-sm font-bold text-navy-900 mb-4">Authorize New Bank Officer</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="off-uid" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Firebase Auth UID
                      </label>
                      <input
                        id="off-uid"
                        type="text"
                        required
                        value={newOfficerUid}
                        onChange={(e) => setNewOfficerUid(e.target.value)}
                        placeholder="e.g., x9K2mPqR..."
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="off-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Officer Name
                      </label>
                      <input
                        id="off-name"
                        type="text"
                        required
                        value={newOfficerName}
                        onChange={(e) => setNewOfficerName(e.target.value)}
                        placeholder="e.g., Kavya Menon"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="off-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Verified Email
                      </label>
                      <input
                        id="off-email"
                        type="email"
                        required
                        value={newOfficerEmail}
                        onChange={(e) => setNewOfficerEmail(e.target.value)}
                        placeholder="officer@bank.edu"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={addingOfficer}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
                    >
                      {addingOfficer ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                      <span>Authorize Officer</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="fintech-card overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-sm font-bold text-navy-900">Additional Authorized Officers</h2>
                </div>
                {loadingOfficers ? (
                  <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading officers...</span>
                  </div>
                ) : officers.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No additional bank officers have been added to the allowlist yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-6">Name</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">UID</th>
                          {isAdmin && <th className="py-3 px-6 text-right">Action</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {officers.map((off) => (
                          <tr key={off.uid}>
                            <td className="py-3 px-6 font-medium text-slate-900">{off.name}</td>
                            <td className="py-3 px-4 text-slate-600">{off.email}</td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-500">{off.uid}</td>
                            {isAdmin && (
                              <td className="py-3 px-6 text-right">
                                <button
                                  type="button"
                                  onClick={() => setOfficerToRevoke(off)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Revoke</span>
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TOOLS */}
          {tab === 'tools' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                    Officer Financial Tools
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Quick reference calculators to verify student affordability during underwriting.
                  </p>
                </div>
                <div className="inline-flex p-1 bg-slate-200/80 rounded-lg shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTool('emi')}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      activeTool === 'emi' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    EMI Calculator
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTool('eligibility')}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      activeTool === 'eligibility' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Eligibility Estimator
                  </button>
                </div>
              </div>
              {activeTool === 'emi' ? <EmiCalculator /> : <EligibilityEstimator />}
            </div>
          )}

          {/* SETUP & RULES */}
          {tab === 'setup' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h1 className="font-display text-2xl font-bold text-navy-900 tracking-tight">
                  Firebase Database & Security Rules
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Connection metadata and collection architecture deployed with EduFin.
                </p>
              </div>

              <div className="fintech-card p-6 space-y-3 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2 border-b border-slate-100">
                  <span className="text-slate-500">Firebase Project ID</span>
                  <span className="font-mono text-navy-900 font-medium">{firebaseProjectId || 'Not configured'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2 border-b border-slate-100">
                  <span className="text-slate-500">Firestore Database ID</span>
                  <span className="font-mono text-navy-900 font-medium">{firestoreDatabaseId || 'Not configured'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2 border-b border-slate-100">
                  <span className="text-slate-500">Collections</span>
                  <span className="font-mono text-xs text-navy-900">
                    users · officers · loanApplications · statusHistory
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2">
                  <span className="text-slate-500">Your Signed-In UID</span>
                  <span className="font-mono text-xs text-navy-900">{user.uid}</span>
                </div>
              </div>

              <div className="fintech-card p-6">
                <h2 className="text-sm font-bold text-navy-900 mb-3">Security Guarantees</h2>
                <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
                  <li>· Default-deny catch-all across every unspecified Firestore path.</li>
                  <li>· Verified email (<span className="font-mono text-xs">email_verified == true</span>) required for all write operations.</li>
                  <li>· Students can strictly read only their own <span className="font-mono text-xs">users</span>, <span className="font-mono text-xs">loanApplications</span>, and <span className="font-mono text-xs">statusHistory</span> records.</li>
                  <li>· Immutable server timestamps (<span className="font-mono text-xs">request.time</span>), strict schema allowlists (<span className="font-mono text-xs">hasOnly</span>), and atomic statusHistory logging.</li>
                </ul>
              </div>
            </div>
          )}
        </main>
      </div>

      <ApplicationDetailModal
        application={selectedApp}
        currentUser={user}
        currentUserName={profile.name}
        mode="officer"
        isBootstrappedAdmin={isAdmin}
        onClose={() => setSelectedApp(null)}
        onNotify={(type, title, desc) => onNotify(type, title, desc)}
      />

      <ConfirmDialog
        open={Boolean(quickDecision)}
        title={
          quickDecision?.newStatus === LoanStatus.APPROVED
            ? 'Approve loan application?'
            : 'Reject loan application?'
        }
        description={
          quickDecision
            ? quickDecision.newStatus === LoanStatus.APPROVED
              ? `Confirm approval of ${formatCurrency(quickDecision.application.loanAmount)} for ${quickDecision.application.studentName} (${quickDecision.application.applicationId}). This updates the student portal in real time.`
              : `Confirm rejection of ${quickDecision.application.studentName} (${quickDecision.application.applicationId}). You can also add custom remarks via View Details.`
            : ''
        }
        confirmLabel={quickDecision?.newStatus === LoanStatus.APPROVED ? 'Approve' : 'Reject'}
        variant={quickDecision?.newStatus === LoanStatus.APPROVED ? 'success' : 'danger'}
        loading={quickSaving}
        onCancel={() => setQuickDecision(null)}
        onConfirm={() => void handleConfirmQuickDecision()}
      />

      <ConfirmDialog
        open={Boolean(officerToRevoke)}
        title="Revoke officer authorization?"
        description={`Remove ${officerToRevoke?.name || ''} (${officerToRevoke?.email || ''}) from the authorized Bank Officer allowlist immediately?`}
        confirmLabel="Revoke Access"
        variant="danger"
        loading={revokingOfficer}
        onCancel={() => setOfficerToRevoke(null)}
        onConfirm={() => void handleConfirmRevoke()}
      />
    </div>
  );
};
