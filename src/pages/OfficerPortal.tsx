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
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Palette,
  Plus,
  Search,
  ShieldCheck,
  Sun,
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
  formatFileSize,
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
import { downloadBonafideCertificate } from '../services/storageService';
import {
  firebaseProjectId,
  firestoreDatabaseId,
  getFriendlyErrorMessage,
} from '../firebase/config';
import { useTheme } from '../context/ThemeContext';
import { EduFinLogo } from '../components/EduFinLogo';
import { EligibilityLabel, StatusBadge } from '../components/StatusBadge';
import { ApplicationDetailModal } from '../components/ApplicationDetailModal';
import { CertificateViewerModal } from '../components/CertificateViewerModal';
import { EmiCalculator } from '../components/EmiCalculator';
import { EligibilityEstimator } from '../components/EligibilityEstimator';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { AppearanceSettings } from '../components/AppearanceSettings';
import {
  Button,
  Card,
  EmptyState,
  InputField,
  SectionHeader,
  SegmentedControl,
  Skeleton,
} from '../components/ui';

type OfficerTab =
  | 'dashboard'
  | 'applications'
  | 'officers'
  | 'tools'
  | 'setup'
  | 'appearance';

/**
 * Semantic status colors — strictly independent of user-selected accent color.
 */
const STATUS_COLORS: Record<LoanStatus, string> = {
  [LoanStatus.PENDING]: '#3B82F6',
  [LoanStatus.UNDER_REVIEW]: '#F59E0B',
  [LoanStatus.APPROVED]: '#22C55E',
  [LoanStatus.REJECTED]: '#EF4444',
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
  const { resolvedTheme, setThemeMode } = useTheme();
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
  const [viewerApp, setViewerApp] = useState<LoanApplication | null>(null);
  const [downloadingCertId, setDownloadingCertId] = useState<string | null>(null);

  const [quickDecision, setQuickDecision] = useState<{
    application: LoanApplication;
    newStatus: LoanStatus.APPROVED | LoanStatus.REJECTED;
  } | null>(null);
  const [quickSaving, setQuickSaving] = useState(false);

  const [newOfficerUid, setNewOfficerUid] = useState('');
  const [newOfficerName, setNewOfficerName] = useState('');
  const [newOfficerEmail, setNewOfficerEmail] = useState('');
  const [addingOfficer, setAddingOfficer] = useState(false);
  const [officerToRevoke, setOfficerToRevoke] = useState<AuthorizedOfficer | null>(null);
  const [revokingOfficer, setRevokingOfficer] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [activeTool, setActiveTool] = useState<'emi' | 'eligibility'>('emi');

  const handleDownloadCertificate = async (app: LoanApplication) => {
    const cert = app.bonafideCertificate;
    if (!cert || downloadingCertId) return;
    setDownloadingCertId(app.applicationId);
    try {
      const outcome = await downloadBonafideCertificate(cert);
      onNotify(
        'success',
        outcome === 'downloaded' ? 'Download started' : 'Opened certificate',
        `${app.studentName} · ${cert.fileName}`
      );
    } catch (err) {
      onNotify('error', 'Download failed', getFriendlyErrorMessage(err));
    } finally {
      setDownloadingCertId(null);
    }
  };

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
        amount: applications
          .filter((a) => a.status === LoanStatus.PENDING)
          .reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.PENDING],
      },
      {
        name: 'Under Review',
        value: underReview,
        amount: applications
          .filter((a) => a.status === LoanStatus.UNDER_REVIEW)
          .reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.UNDER_REVIEW],
      },
      {
        name: 'Approved',
        value: approved,
        amount: applications
          .filter((a) => a.status === LoanStatus.APPROVED)
          .reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.APPROVED],
      },
      {
        name: 'Rejected',
        value: rejected,
        amount: applications
          .filter((a) => a.status === LoanStatus.REJECTED)
          .reduce((s, a) => s + a.loanAmount, 0),
        color: STATUS_COLORS[LoanStatus.REJECTED],
      },
    ];

    return {
      total,
      pending,
      pendingInitial,
      underReview,
      approved,
      rejected,
      totalRequested,
      distributionData,
    };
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
        onNotify(
          'info',
          'Demo records already exist',
          'All 4 fictional sample applications are already present in Firestore.'
        );
      } else {
        onNotify(
          'success',
          `Added ${count} fictional applications`,
          'Charts and KPI metrics updated live from Firestore.'
        );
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
      onNotify(
        'success',
        'Access revoked',
        `${officerToRevoke.name} removed from authorized officers.`
      );
      setOfficerToRevoke(null);
    } catch (err) {
      onNotify('error', 'Revoke failed', getFriendlyErrorMessage(err));
    } finally {
      setRevokingOfficer(false);
    }
  };

  const navItems: Array<{
    id: OfficerTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', icon: FileSpreadsheet },
    { id: 'officers', label: 'Authorized Officers', icon: Users },
    { id: 'tools', label: 'Financial Tools', icon: Calculator },
    { id: 'setup', label: 'Database & Rules', icon: Database },
    { id: 'appearance', label: 'Appearance', icon: Palette },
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
    const isTerminal =
      app.status === LoanStatus.APPROVED || app.status === LoanStatus.REJECTED;
    return !isTerminal || isAdmin;
  };

  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? '#303036' : '#E4E4E7';
  const tickColor = isDark ? '#A1A1AA' : '#52525B';
  const tooltipBg = isDark ? '#27272A' : '#FFFFFF';
  const tooltipText = isDark ? '#F4F4F5' : '#18181B';

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] text-[var(--text-primary)] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 256px Theme-Aware M3 Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[var(--bg-primary)] border-r border-[var(--border-default)] flex flex-col transform transition-transform duration-200 lg:translate-x-0 lg:static shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[var(--border-default)] shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            className="focus-visible:outline-2 focus-visible:outline-[var(--accent)] rounded-md"
          >
            <EduFinLogo variant="auto" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-secondary)]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto" aria-label="Bank Officer navigation">
          <p className="px-3 pb-1.5 text-xs font-medium text-[var(--text-muted)]">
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
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[48px] lg:min-h-[42px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[var(--border-default)]">
            <p className="px-3 pb-1.5 text-xs font-medium text-[var(--text-muted)]">
              Preview Flow
            </p>
            <button
              type="button"
              onClick={onSwitchToStudent}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[48px] lg:min-h-[42px] rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Student Portal</span>
            </button>
          </div>
        </nav>

        <div className="p-3.5 border-t border-[var(--border-default)] space-y-2.5 shrink-0">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)]">
            <div
              className="w-8 h-8 rounded-lg font-display text-xs font-bold flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {profile.name}
              </p>
              <p
                className="text-[11px] truncate font-medium"
                style={{ color: 'var(--accent-soft-text)' }}
              >
                {isAdmin ? 'Lead Officer (Admin)' : 'Bank Officer'}
              </p>
            </div>
          </div>

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={onGoHome}
              className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[44px] lg:min-h-[38px] rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={onRequestLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 min-h-[44px] lg:min-h-[38px] rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[var(--bg-primary)] border-b border-[var(--border-default)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs text-[var(--text-muted)] truncate">
              Bank Officer Portal /{' '}
              <span className="text-[var(--text-primary)] font-semibold">
                {navItems.find((i) => i.id === tab)?.label}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors"
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {isAdmin && applications.length === 0 && !loadingApps && (
              <Button variant="secondary" size="sm" loading={seeding} onClick={handleSeedDemo}>
                Load Demo Data
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleSelectTab('applications')}
            >
              Review Queue
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
          {appsError && (
            <div
              className="mb-6 p-4 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--semantic-error-soft)',
                borderColor: 'var(--semantic-error-border)',
                color: 'var(--semantic-error-text)',
              }}
            >
              {appsError}
            </div>
          )}

          {/* DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <SectionHeader
                title="Officer Management Dashboard"
                description="Portfolio metrics and charts calculated live from Cloud Firestore."
                actions={
                  isAdmin ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={seeding}
                      onClick={handleSeedDemo}
                    >
                      Seed 4 Fictional Records
                    </Button>
                  ) : undefined
                }
              />

              {/* 5 Dynamic KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                <Card interactive padding="md">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Total</p>
                    <FileText className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-[var(--text-primary)]">
                    {loadingApps ? '—' : metrics.total}
                  </p>
                </Card>

                <Card interactive padding="md">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Pending</p>
                    <Clock
                      className="w-4 h-4"
                      style={{ color: 'var(--semantic-warning-text)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className="mt-3 font-mono tabular-nums text-2xl font-bold"
                    style={{ color: 'var(--semantic-warning-text)' }}
                  >
                    {loadingApps ? '—' : metrics.pending}
                  </p>
                </Card>

                <Card interactive padding="md">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Approved</p>
                    <CheckCircle2
                      className="w-4 h-4"
                      style={{ color: 'var(--semantic-success-text)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className="mt-3 font-mono tabular-nums text-2xl font-bold"
                    style={{ color: 'var(--semantic-success-text)' }}
                  >
                    {loadingApps ? '—' : metrics.approved}
                  </p>
                </Card>

                <Card interactive padding="md">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Rejected</p>
                    <XCircle
                      className="w-4 h-4"
                      style={{ color: 'var(--semantic-error-text)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className="mt-3 font-mono tabular-nums text-2xl font-bold"
                    style={{ color: 'var(--semantic-error-text)' }}
                  >
                    {loadingApps ? '—' : metrics.rejected}
                  </p>
                </Card>

                <Card interactive padding="md" className="col-span-2 md:col-span-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Requested</p>
                    <Wallet
                      className="w-4 h-4"
                      style={{ color: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className="mt-3 font-mono tabular-nums text-xl font-bold"
                    style={{ color: 'var(--accent-soft-text)' }}
                  >
                    {loadingApps ? '—' : formatCompactCurrency(metrics.totalRequested)}
                  </p>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card padding="md">
                  <h2 className="font-display text-sm font-bold text-[var(--text-primary)] mb-1">
                    Application Status Distribution
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mb-4">
                    Count by current review stage
                  </p>
                  <div className="h-64 w-full">
                    {metrics.total === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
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
                          <Tooltip
                            contentStyle={{
                              backgroundColor: tooltipBg,
                              borderColor: gridColor,
                              color: tooltipText,
                              borderRadius: '10px',
                              fontSize: '12px',
                            }}
                            itemStyle={{ color: tooltipText }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px', color: tickColor }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </Card>

                <Card padding="md">
                  <h2 className="font-display text-sm font-bold text-[var(--text-primary)] mb-1">
                    Requested Loan Amount by Status
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mb-4">
                    Total INR volume across review stages
                  </p>
                  <div className="h-64 w-full">
                    {metrics.total === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                        Submit or seed applications to display loan volume chart.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={metrics.distributionData}
                          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11, fill: tickColor }}
                            axisLine={{ stroke: gridColor }}
                            tickLine={false}
                          />
                          <YAxis
                            tickFormatter={(v) => formatCompactCurrency(Number(v))}
                            tick={{ fontSize: 11, fill: tickColor }}
                            axisLine={false}
                            tickLine={false}
                            width={72}
                          />
                          <Tooltip
                            formatter={(val) => formatCurrency(Number(val))}
                            contentStyle={{
                              backgroundColor: tooltipBg,
                              borderColor: gridColor,
                              color: tooltipText,
                              borderRadius: '10px',
                              fontSize: '12px',
                            }}
                            itemStyle={{ color: tooltipText }}
                            labelStyle={{ color: tickColor, fontWeight: 600 }}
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
                </Card>
              </div>

              {/* Recent Applications Table */}
              <Card padding="none" className="overflow-hidden">
                <div className="px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Recent Applications
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('applications')}
                    className="text-xs font-semibold hover:underline"
                    style={{ color: 'var(--accent-soft-text)' }}
                  >
                    View All Applications
                  </button>
                </div>

                {loadingApps ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-10 w-full" />
                    ))}
                  </div>
                ) : applications.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      No applications in Firestore yet
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                      Switch to the Student Portal to submit a real loan application, or seed 4 fictional records to preview portfolio analytics.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[var(--surface-secondary)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                        <tr>
                          <th className="py-3 px-6 whitespace-nowrap">Application ID</th>
                          <th className="py-3 px-4 whitespace-nowrap">Student</th>
                          <th className="py-3 px-4 whitespace-nowrap">Institution</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Requested</th>
                          <th className="py-3 px-4 whitespace-nowrap">Certificate</th>
                          <th className="py-3 px-4 whitespace-nowrap">Status</th>
                          <th className="py-3 px-6 text-right whitespace-nowrap">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {applications.slice(0, 6).map((app) => (
                          <tr
                            key={app.applicationId}
                            className="hover:bg-[var(--surface-secondary)] transition-colors"
                          >
                            <td className="py-3.5 px-6 font-mono tabular-nums text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
                              {app.applicationId}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-[var(--text-primary)]">
                                {app.studentName}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)]">{app.course}</p>
                            </td>
                            <td className="py-3.5 px-4 text-[var(--text-secondary)] text-xs max-w-[200px] truncate">
                              {app.college}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[var(--text-primary)] whitespace-nowrap">
                              {formatCurrency(app.loanAmount)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {app.bonafideCertificate ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setViewerApp(app)}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-lg border border-[var(--border-default)] bg-[var(--surface-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
                                    style={{ color: 'var(--accent-soft-text)' }}
                                    title={`View ${app.bonafideCertificate.fileName}`}
                                  >
                                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>View</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={downloadingCertId === app.applicationId}
                                    onClick={() => void handleDownloadCertificate(app)}
                                    className="p-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors disabled:opacity-50"
                                    aria-label={`Download Bonafide Certificate for ${app.studentName}`}
                                    title={`Download ${app.bonafideCertificate.fileName}`}
                                  >
                                    {downloadingCertId === app.applicationId ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                    ) : (
                                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                    )}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-[var(--text-muted)]">—</span>
                              )}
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
                                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors"
                                    style={{
                                      color: 'var(--semantic-success-text)',
                                      backgroundColor: 'var(--semantic-success-soft)',
                                      borderColor: 'var(--semantic-success-border)',
                                    }}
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
                                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors"
                                    style={{
                                      color: 'var(--semantic-error-text)',
                                      backgroundColor: 'var(--semantic-error-soft)',
                                      borderColor: 'var(--semantic-error-border)',
                                    }}
                                  >
                                    Reject
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedApp(app)}
                                  className="px-2.5 py-1.5 text-xs font-semibold hover:underline"
                                  style={{ color: 'var(--accent-soft-text)' }}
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
              </Card>
            </div>
          )}

          {/* ALL APPLICATIONS */}
          {tab === 'applications' && (
            <div className="space-y-5">
              <SectionHeader
                title="All Loan Applications"
                description="Search by student name or application ID, filter by status, and approve, reject, or review details."
              />

              <Card padding="sm" className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search student name, application ID, or college..."
                    className="m3-input w-full pl-10 pr-3.5 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm"
                  />
                </div>

                <SegmentedControl
                  ariaLabel="Filter applications by status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: 'All', label: 'All' },
                    { value: LoanStatus.PENDING, label: 'Pending' },
                    { value: LoanStatus.UNDER_REVIEW, label: 'Under Review' },
                    { value: LoanStatus.APPROVED, label: 'Approved' },
                    { value: LoanStatus.REJECTED, label: 'Rejected' },
                  ]}
                />
              </Card>

              <Card padding="none" className="overflow-hidden">
                {loadingApps ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : filteredApplications.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={<FileSpreadsheet className="w-6 h-6" aria-hidden="true" />}
                      title="No applications match your filters"
                      description="Try broadening your search keywords or resetting the status filter."
                      action={
                        (searchTerm || statusFilter !== 'All') ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setSearchTerm('');
                              setStatusFilter('All');
                            }}
                          >
                            Reset filters
                          </Button>
                        ) : undefined
                      }
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[var(--surface-secondary)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                        <tr>
                          <th className="py-3 px-5 whitespace-nowrap">Application ID</th>
                          <th className="py-3 px-4 whitespace-nowrap">Student & Course</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Family Income</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Loan Amount</th>
                          <th className="py-3 px-4 whitespace-nowrap">Pre-Check</th>
                          <th className="py-3 px-4 whitespace-nowrap">Bonafide</th>
                          <th className="py-3 px-4 whitespace-nowrap">Status</th>
                          <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {filteredApplications.map((app) => (
                          <tr
                            key={app.applicationId}
                            className="hover:bg-[var(--surface-secondary)] transition-colors"
                          >
                            <td className="py-3.5 px-5 font-mono tabular-nums text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
                              <p>{app.applicationId}</p>
                              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                                {app.applicationDate || formatTimestamp(app.updatedAt)}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-[var(--text-primary)]">
                                {app.studentName}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)]">
                                {app.college} · {app.course}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-[var(--text-secondary)] whitespace-nowrap">
                              {formatCurrency(app.familyIncome)}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[var(--text-primary)] whitespace-nowrap">
                              {formatCurrency(app.loanAmount)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <EligibilityLabel band={app.eligibilityBand} />
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {app.bonafideCertificate ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setViewerApp(app)}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-lg border border-[var(--border-default)] bg-[var(--surface-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
                                    style={{ color: 'var(--accent-soft-text)' }}
                                    title={`View ${app.bonafideCertificate.fileName}`}
                                  >
                                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>View</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={downloadingCertId === app.applicationId}
                                    onClick={() => void handleDownloadCertificate(app)}
                                    className="p-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors disabled:opacity-50"
                                    aria-label={`Download Bonafide Certificate for ${app.studentName}`}
                                    title={`Download ${app.bonafideCertificate.fileName}`}
                                  >
                                    {downloadingCertId === app.applicationId ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                    ) : (
                                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                    )}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-[var(--text-muted)]">Not attached</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {canActOnRow(app) && app.status !== LoanStatus.APPROVED && (
                                  <Button
                                    size="sm"
                                    variant="success"
                                    onClick={() =>
                                      setQuickDecision({
                                        application: app,
                                        newStatus: LoanStatus.APPROVED,
                                      })
                                    }
                                  >
                                    Approve
                                  </Button>
                                )}
                                {canActOnRow(app) && app.status !== LoanStatus.REJECTED && (
                                  <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() =>
                                      setQuickDecision({
                                        application: app,
                                        newStatus: LoanStatus.REJECTED,
                                      })
                                    }
                                  >
                                    Reject
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => setSelectedApp(app)}
                                >
                                  View Details
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* AUTHORIZED OFFICERS */}
          {tab === 'officers' && (
            <div className="space-y-6">
              <SectionHeader
                title="Authorized Bank Officers"
                description="Manage who can access the Bank Officer Portal and update loan application statuses in Firestore."
              />

              <Card>
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="w-5 h-5 shrink-0 mt-0.5"
                    style={{ color: 'var(--accent)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      Bootstrapped Administrator
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      <span className="font-mono font-medium text-[var(--text-primary)]">
                        {BOOTSTRAPPED_ADMIN_EMAIL}
                      </span>{' '}
                      is permanently authorized with verified email enforcement in{' '}
                      <span className="font-mono">firestore.rules</span> and can authorize or revoke additional bank officer UIDs below.
                    </p>
                  </div>
                </div>
              </Card>

              {isAdmin && (
                <Card>
                  <form onSubmit={handleAddOfficer}>
                    <h2 className="font-display text-sm font-bold text-[var(--text-primary)] mb-4">
                      Authorize New Bank Officer
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <InputField
                        id="off-uid"
                        label="Firebase Auth UID"
                        mono
                        required
                        value={newOfficerUid}
                        onChange={(e) => setNewOfficerUid(e.target.value)}
                        placeholder="e.g., x9K2mPqR..."
                      />
                      <InputField
                        id="off-name"
                        label="Officer Name"
                        required
                        value={newOfficerName}
                        onChange={(e) => setNewOfficerName(e.target.value)}
                        placeholder="e.g., Kavya Menon"
                      />
                      <InputField
                        id="off-email"
                        label="Verified Email"
                        type="email"
                        required
                        value={newOfficerEmail}
                        onChange={(e) => setNewOfficerEmail(e.target.value)}
                        placeholder="officer@bank.edu"
                      />
                    </div>
                    <div className="mt-4 flex justify-end">
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        loading={addingOfficer}
                        icon={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
                      >
                        Authorize Officer
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              <Card padding="none" className="overflow-hidden">
                <div className="px-6 py-4 border-b border-[var(--border-default)]">
                  <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    Additional Authorized Officers
                  </h2>
                </div>
                {loadingOfficers ? (
                  <div className="p-8 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading officers...</span>
                  </div>
                ) : officers.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                    No additional bank officers have been added to the allowlist yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[var(--surface-secondary)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                        <tr>
                          <th className="py-3 px-6">Name</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">UID</th>
                          {isAdmin && <th className="py-3 px-6 text-right">Action</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {officers.map((off) => (
                          <tr key={off.uid}>
                            <td className="py-3 px-6 font-medium text-[var(--text-primary)]">
                              {off.name}
                            </td>
                            <td className="py-3 px-4 text-[var(--text-secondary)]">{off.email}</td>
                            <td className="py-3 px-4 font-mono text-xs text-[var(--text-muted)]">
                              {off.uid}
                            </td>
                            {isAdmin && (
                              <td className="py-3 px-6 text-right">
                                <button
                                  type="button"
                                  onClick={() => setOfficerToRevoke(off)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                                  style={{ color: 'var(--semantic-error-text)' }}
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
              </Card>
            </div>
          )}

          {/* TOOLS */}
          {tab === 'tools' && (
            <div className="space-y-5">
              <SectionHeader
                title="Officer Financial Tools"
                description="Quick reference calculators to verify student affordability during underwriting."
                actions={
                  <SegmentedControl
                    ariaLabel="Select financial tool"
                    value={activeTool}
                    onChange={setActiveTool}
                    options={[
                      { value: 'emi', label: 'EMI Calculator' },
                      { value: 'eligibility', label: 'Eligibility Estimator' },
                    ]}
                  />
                }
              />
              {activeTool === 'emi' ? <EmiCalculator /> : <EligibilityEstimator />}
            </div>
          )}

          {/* SETUP & RULES */}
          {tab === 'setup' && (
            <div className="space-y-6 max-w-4xl">
              <SectionHeader
                title="Firebase Database & Security Rules"
                description="Connection metadata and collection architecture deployed with EduFin."
              />

              <Card className="space-y-2 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)]">Firebase Project ID</span>
                  <span className="font-mono text-[var(--text-primary)] font-medium">
                    {firebaseProjectId || 'Not configured'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)]">Firestore Database ID</span>
                  <span className="font-mono text-[var(--text-primary)] font-medium">
                    {firestoreDatabaseId || 'Not configured'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2.5 border-b border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)]">Collections</span>
                  <span className="font-mono text-xs text-[var(--text-primary)]">
                    users · officers · loanApplications · statusHistory
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 py-2.5">
                  <span className="text-[var(--text-secondary)]">Your Signed-In UID</span>
                  <span className="font-mono text-xs text-[var(--text-primary)] break-all">
                    {user.uid}
                  </span>
                </div>
              </Card>

              <Card>
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">
                  Security Guarantees
                </h2>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  <li>· Default-deny catch-all across every unspecified Firestore path.</li>
                  <li>
                    · Verified email (<span className="font-mono text-xs">email_verified == true</span>) required for all write operations.
                  </li>
                  <li>
                    · Students can strictly read only their own <span className="font-mono text-xs">users</span>, <span className="font-mono text-xs">loanApplications</span>, and <span className="font-mono text-xs">statusHistory</span> records.
                  </li>
                  <li>
                    · Immutable server timestamps (<span className="font-mono text-xs">request.time</span>), strict schema allowlists (<span className="font-mono text-xs">hasOnly</span>), and atomic statusHistory logging.
                  </li>
                  <li>
                    · Bonafide Certificates are stored privately in Firebase Storage (<span className="font-mono text-xs">storage.rules</span>) with PDF/JPG/JPEG/PNG and 5 MB enforcement, readable only by the applicant and authorized bank officers.
                  </li>
                </ul>
              </Card>
            </div>
          )}

          {/* APPEARANCE */}
          {tab === 'appearance' && <AppearanceSettings onNotify={onNotify} />}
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

      {viewerApp?.bonafideCertificate && (
        <CertificateViewerModal
          open={Boolean(viewerApp)}
          title={`Bonafide Certificate · ${viewerApp.studentName}`}
          url={viewerApp.bonafideCertificate.downloadUrl}
          fileName={viewerApp.bonafideCertificate.fileName}
          fileType={viewerApp.bonafideCertificate.fileType}
          fileSizeLabel={formatFileSize(viewerApp.bonafideCertificate.fileSize)}
          onClose={() => setViewerApp(null)}
          onDownload={() => void handleDownloadCertificate(viewerApp)}
          downloading={downloadingCertId === viewerApp.applicationId}
        />
      )}
    </div>
  );
};
