import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Home,
  LayoutDashboard,
  Landmark,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Palette,
  Scale,
  Search,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import {
  LoanStatus,
  type LoanApplication,
  type UserProfile,
} from '../types';
import {
  formatCompactCurrency,
  formatCurrency,
  formatTimestamp,
} from '../lib/validation';
import { subscribeToStudentApplications } from '../services/firestoreService';
import { getFriendlyErrorMessage } from '../firebase/config';
import { useTheme } from '../context/ThemeContext';
import { EduFinLogo } from '../components/EduFinLogo';
import { EligibilityLabel, StatusBadge } from '../components/StatusBadge';
import { ApplicationProgressTracker } from '../components/ApplicationProgressTracker';
import { LoanApplicationForm } from '../components/LoanApplicationForm';
import { EligibilityEstimator } from '../components/EligibilityEstimator';
import { EmiCalculator } from '../components/EmiCalculator';
import { ApplicationDetailModal } from '../components/ApplicationDetailModal';
import { AppearanceSettings } from '../components/AppearanceSettings';
import {
  Button,
  Card,
  EmptyState,
  SectionHeader,
  SegmentedControl,
  Skeleton,
} from '../components/ui';

type StudentTab = 'overview' | 'apply' | 'track' | 'eligibility' | 'emi' | 'appearance';

interface StudentPortalProps {
  user: User;
  profile: UserProfile;
  isOfficer: boolean;
  onGoHome: () => void;
  onSwitchToOfficer: () => void;
  onRequestLogout: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({
  user,
  profile,
  isOfficer,
  onGoHome,
  onSwitchToOfficer,
  onRequestLogout,
  onNotify,
}) => {
  const { resolvedTheme, setThemeMode } = useTheme();
  const [tab, setTab] = useState<StudentTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LoanStatus>('All');
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [formPrefill, setFormPrefill] = useState<{
    familyIncome?: string;
    loanAmount?: string;
    courseDuration?: string;
  } | null>(null);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    const unsubscribe = subscribeToStudentApplications(
      user.uid,
      (items) => {
        setApplications(items);
        setLoading(false);
        setSelectedApp((prev) =>
          prev ? items.find((item) => item.applicationId === prev.applicationId) || prev : null
        );
      },
      (err) => {
        setLoadError(getFriendlyErrorMessage(err));
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user.uid]);

  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter(
      (a) => a.status === LoanStatus.PENDING || a.status === LoanStatus.UNDER_REVIEW
    ).length;
    const approved = applications.filter((a) => a.status === LoanStatus.APPROVED).length;
    const totalRequested = applications.reduce((sum, a) => sum + (a.loanAmount || 0), 0);
    return { total, pending, approved, totalRequested };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.applicationId.toLowerCase().includes(q) ||
        app.college.toLowerCase().includes(q) ||
        app.course.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, searchTerm, statusFilter]);

  const navItems: Array<{
    id: StudentTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'apply', label: 'Apply for Loan', icon: FilePlus2 },
    { id: 'track', label: 'Track Applications', icon: FileText },
    { id: 'eligibility', label: 'Eligibility', icon: Scale },
    { id: 'emi', label: 'EMI Calculator', icon: Calculator },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  const handleSelectTab = (next: StudentTab) => {
    setTab(next);
    setSidebarOpen(false);
  };

  const primaryApp = applications[0] || null;
  const initials = (profile.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] text-[var(--text-primary)] flex">
      {/* Mobile Sidebar Backdrop */}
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

        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto" aria-label="Student Portal navigation">
          <p className="px-3 pb-1.5 text-xs font-medium text-[var(--text-muted)]">
            Student Portal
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

          {isOfficer && (
            <div className="pt-4 mt-4 border-t border-[var(--border-default)]">
              <p className="px-3 pb-1.5 text-xs font-medium text-[var(--text-muted)]">
                Switch Portal
              </p>
              <button
                type="button"
                onClick={onSwitchToOfficer}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[48px] lg:min-h-[42px] rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Bank Officer Portal</span>
              </button>
            </div>
          )}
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
              <p className="text-[11px] text-[var(--text-muted)] truncate">{profile.email}</p>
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
              Student Portal /{' '}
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
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleSelectTab('apply')}
              icon={<FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />}
            >
              Apply Now
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
          {loadError && (
            <div
              className="mb-6 p-4 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--semantic-error-soft)',
                borderColor: 'var(--semantic-error-border)',
                color: 'var(--semantic-error-text)',
              }}
            >
              {loadError}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <SectionHeader
                title={`Welcome back, ${profile.name.split(' ')[0]}`}
                description="Monitor application progress, read officer remarks, and manage your financing plan."
                actions={
                  <>
                    <Button variant="secondary" size="sm" onClick={() => handleSelectTab('eligibility')}>
                      Check Eligibility
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => handleSelectTab('apply')}>
                      New Application
                    </Button>
                  </>
                }
              />

              {/* 4 KPI Status Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card interactive padding="md">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Applications</p>
                    <FileText className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono tabular-nums text-2xl font-bold text-[var(--text-primary)]">
                    {loading ? '—' : stats.total}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Submitted under your account</p>
                </Card>

                <Card interactive padding="md">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">In Progress</p>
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
                    {loading ? '—' : stats.pending}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Pending or Under Review</p>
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
                    {loading ? '—' : stats.approved}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Approved by bank officer</p>
                </Card>

                <Card interactive padding="md">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Total Requested</p>
                    <Wallet
                      className="w-4 h-4"
                      style={{ color: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className="mt-3 font-mono tabular-nums text-2xl font-bold"
                    style={{ color: 'var(--accent-soft-text)' }}
                  >
                    {loading ? '—' : formatCompactCurrency(stats.totalRequested)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Combined loan requests</p>
                </Card>
              </div>

              {/* Latest Application Progress */}
              {loading ? (
                <Card padding="lg" className="space-y-4">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-72" />
                  <Skeleton className="h-14 w-full" />
                </Card>
              ) : primaryApp ? (
                <Card padding="lg" className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--border-default)]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                          {primaryApp.college}
                        </h2>
                        <StatusBadge status={primaryApp.status} />
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {primaryApp.course} ·{' '}
                        <span className="font-mono tabular-nums">{primaryApp.applicationId}</span> ·{' '}
                        Applied {primaryApp.applicationDate || formatTimestamp(primaryApp.createdAt)}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-xs text-[var(--text-muted)]">Requested Loan Amount</p>
                      <p className="font-mono tabular-nums text-xl font-bold text-[var(--text-primary)]">
                        {formatCurrency(primaryApp.loanAmount)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[var(--text-secondary)] mb-4">
                      Application Progress
                    </p>
                    <ApplicationProgressTracker status={primaryApp.status} />
                  </div>

                  <div className="rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <MessageSquare
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          Bank Officer Remarks
                        </p>
                        <p className="mt-0.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                          {primaryApp.remarks ||
                            'Your application is waiting for bank officer review. Remarks will appear here automatically.'}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedApp(primaryApp)}
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              ) : (
                <EmptyState
                  icon={<FilePlus2 className="w-6 h-6" aria-hidden="true" />}
                  title="No loan applications yet"
                  description="Start your first education loan application to receive a unique tracking ID and live progress updates from a bank officer."
                  action={
                    <Button variant="primary" size="sm" onClick={() => handleSelectTab('apply')}>
                      <span>Apply for Loan</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  }
                />
              )}

              {/* Recent Applications Table */}
              {applications.length > 1 && (
                <Card padding="none" className="overflow-hidden">
                  <div className="px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between gap-4">
                    <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                      All Applications
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('track')}
                      className="text-xs font-semibold hover:underline whitespace-nowrap"
                      style={{ color: 'var(--accent-soft-text)' }}
                    >
                      Open Tracker
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[var(--surface-secondary)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-default)]">
                        <tr>
                          <th className="py-3 px-6 whitespace-nowrap">Application ID</th>
                          <th className="py-3 px-4 whitespace-nowrap">Institution & Course</th>
                          <th className="py-3 px-4 text-right whitespace-nowrap">Loan Amount</th>
                          <th className="py-3 px-4 whitespace-nowrap">Status</th>
                          <th className="py-3 px-6 text-right whitespace-nowrap">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {applications.slice(0, 5).map((app) => (
                          <tr
                            key={app.applicationId}
                            className="hover:bg-[var(--surface-secondary)] transition-colors"
                          >
                            <td className="py-3.5 px-6 font-mono tabular-nums text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
                              {app.applicationId}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-medium text-[var(--text-primary)]">{app.college}</p>
                              <p className="text-xs text-[var(--text-secondary)]">{app.course}</p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[var(--text-primary)] whitespace-nowrap">
                              {formatCurrency(app.loanAmount)}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedApp(app)}
                                className="text-xs font-semibold hover:underline"
                                style={{ color: 'var(--accent-soft-text)' }}
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* APPLY */}
          {tab === 'apply' && (
            <LoanApplicationForm
              user={user}
              profile={profile}
              initialPrefill={formPrefill}
              onCancel={() => handleSelectTab('overview')}
              onSubmitted={() => {
                setFormPrefill(null);
                handleSelectTab('track');
              }}
              onNotify={(type, title, desc) => onNotify(type, title, desc)}
            />
          )}

          {/* TRACK */}
          {tab === 'track' && (
            <div className="space-y-5">
              <SectionHeader
                title="Track Applications"
                description="Real-time view of every education loan submitted under your account."
                actions={
                  <Button variant="primary" size="sm" onClick={() => handleSelectTab('apply')}>
                    Apply Now
                  </Button>
                }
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
                    placeholder="Search by application ID, college, or course..."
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

              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <Card key={i} padding="md" className="space-y-3">
                      <Skeleton className="h-5 w-52" />
                      <Skeleton className="h-10 w-full" />
                    </Card>
                  ))}
                </div>
              ) : filteredApplications.length === 0 ? (
                <EmptyState
                  icon={<FileText className="w-6 h-6" aria-hidden="true" />}
                  title={
                    applications.length === 0
                      ? 'You have not submitted any loan applications yet'
                      : 'No matching applications found'
                  }
                  description={
                    applications.length === 0
                      ? 'Submit an education loan application to track every stage live.'
                      : 'Try adjusting your search keywords or status filter.'
                  }
                  action={
                    applications.length > 0 ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSearchTerm('');
                          setStatusFilter('All');
                        }}
                      >
                        Clear filters
                      </Button>
                    ) : (
                      <Button variant="primary" size="sm" onClick={() => handleSelectTab('apply')}>
                        Apply for Loan
                      </Button>
                    )
                  }
                />
              ) : (
                <div className="space-y-4">
                  {filteredApplications.map((app) => (
                    <Card key={app.applicationId} interactive padding="md" className="space-y-5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                              {app.college}
                            </h2>
                            <StatusBadge status={app.status} />
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {app.course} · {app.courseDuration} yrs ·{' '}
                            <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
                              {app.applicationId}
                            </span>
                            {' · '}
                            Pre-check: <EligibilityLabel band={app.eligibilityBand} />
                          </p>
                        </div>

                        <div className="flex items-center gap-5 shrink-0">
                          <div className="md:text-right">
                            <p className="text-[11px] text-[var(--text-muted)]">Requested Amount</p>
                            <p className="font-mono tabular-nums text-lg font-bold text-[var(--text-primary)]">
                              {formatCurrency(app.loanAmount)}
                            </p>
                          </div>
                          <Button variant="secondary" size="sm" onClick={() => setSelectedApp(app)}>
                            View Details
                          </Button>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[var(--border-subtle)]">
                        <ApplicationProgressTracker status={app.status} compact />
                      </div>

                      {app.remarks && (
                        <div className="rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)] px-4 py-3 text-xs text-[var(--text-secondary)] flex items-start gap-2">
                          <MessageSquare
                            className="w-3.5 h-3.5 shrink-0 mt-0.5"
                            style={{ color: 'var(--accent)' }}
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="text-[var(--text-primary)]">Officer remarks:</strong>{' '}
                            {app.remarks}
                          </span>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ELIGIBILITY */}
          {tab === 'eligibility' && (
            <div className="space-y-5">
              <SectionHeader
                title="Loan Eligibility Estimator"
                description="Run a rule-based pre-check before submitting your official loan application."
              />
              <EligibilityEstimator
                onApplyPrefill={(prefill) => {
                  setFormPrefill(prefill);
                  handleSelectTab('apply');
                }}
              />
            </div>
          )}

          {/* EMI */}
          {tab === 'emi' && (
            <div className="space-y-5">
              <SectionHeader
                title="EMI Repayment Calculator"
                description="Model your monthly installment, total interest burden, and yearly repayment split."
              />
              <EmiCalculator />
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
        mode="student"
        onClose={() => setSelectedApp(null)}
        onNotify={(type, title, desc) => onNotify(type, title, desc)}
      />
    </div>
  );
};
