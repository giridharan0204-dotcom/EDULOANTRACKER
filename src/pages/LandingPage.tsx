import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  Landmark,
  Menu,
  Moon,
  Palette,
  Scale,
  ShieldCheck,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { EduFinLogo } from '../components/EduFinLogo';
import { EmiCalculator } from '../components/EmiCalculator';
import { EligibilityEstimator } from '../components/EligibilityEstimator';
import { AppearanceSettings } from '../components/AppearanceSettings';
import { useTheme } from '../context/ThemeContext';
import { Button, Card, SegmentedControl } from '../components/ui';

const HERO_IMAGE = '/src/assets/images/hero_campus_finance_1798447144469.jpg';
const STUDENT_IMAGE = '/src/assets/images/portal_student_study_1798447145713.jpg';
const BANKING_IMAGE = '/src/assets/images/portal_banking_review_1798447145756.jpg';

interface LandingPageProps {
  isSignedIn: boolean;
  isOfficer: boolean;
  onOpenStudentPortal: () => void;
  onOpenOfficerPortal: () => void;
  onGetStarted: () => void;
  onNotify?: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isSignedIn,
  isOfficer,
  onOpenStudentPortal,
  onOpenOfficerPortal,
  onGetStarted,
  onNotify,
}) => {
  const { resolvedTheme, setThemeMode } = useTheme();
  const [activeTool, setActiveTool] = useState<'eligibility' | 'emi'>('eligibility');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [studentImgFailed, setStudentImgFailed] = useState(false);
  const [bankingImgFailed, setBankingImgFailed] = useState(false);

  const processSteps = [
    {
      step: '01',
      title: 'Estimate & Submit',
      description:
        'Check illustrative eligibility, plan monthly EMIs, and submit a validated education loan application with an instant unique tracking ID.',
      icon: FileCheck2,
    },
    {
      step: '02',
      title: 'Officer Review',
      description:
        'Authorized bank officers inspect applicant income, institution details, and course duration directly inside the underwriting workspace.',
      icon: Landmark,
    },
    {
      step: '03',
      title: 'Live Decision Sync',
      description:
        'Every status move from Pending to Under Review, Approved, or Rejected reflects immediately in the student portal with clear remarks.',
      icon: CheckCircle2,
    },
  ];

  const benefits = [
    {
      title: 'Zero Blind Spots',
      description:
        'Real-time Firestore synchronization removes branch visits and guesswork across every stage of loan review.',
      icon: Clock,
    },
    {
      title: 'Upfront Affordability',
      description:
        'Standard reducing-balance EMI modeling including zero-interest subsidies helps families borrow responsibly.',
      icon: TrendingUp,
    },
    {
      title: 'Verified Security',
      description:
        'Role-based access ensures students view only their own records while every decision writes an immutable audit log.',
      icon: ShieldCheck,
    },
    {
      title: 'Structured Criteria',
      description:
        'Rule-based pre-checks account for annual family income, requested loan size, and academic program duration.',
      icon: Scale,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] text-[var(--text-primary)] flex flex-col">
      {/* Top Bar Contract: Zone 1 Brand | Zone 2 4 Nav Links | Zone 3 1 Primary Action */}
      <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-default)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent)] rounded-md"
          >
            <EduFinLogo variant="auto" />
          </a>

          <nav
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--text-secondary)]"
            aria-label="Primary navigation"
          >
            <a
              href="#process"
              className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              Process
            </a>
            <a
              href="#benefits"
              className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              Benefits
            </a>
            <a
              href="#eligibility"
              className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              Eligibility
            </a>
            <a
              href="#calculators"
              className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              Calculators
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" variant="primary" onClick={onGetStarted}>
              {isSignedIn ? 'Open Dashboard' : 'Get Started'}
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-default)] bg-[var(--bg-primary)] px-4 py-3 flex flex-col gap-1 text-sm font-medium text-[var(--text-primary)]">
            <a
              href="#process"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 px-2 rounded-lg hover:bg-[var(--surface-secondary)]"
            >
              Process
            </a>
            <a
              href="#benefits"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 px-2 rounded-lg hover:bg-[var(--surface-secondary)]"
            >
              Benefits
            </a>
            <a
              href="#eligibility"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 px-2 rounded-lg hover:bg-[var(--surface-secondary)]"
            >
              Eligibility
            </a>
            <a
              href="#calculators"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 px-2 rounded-lg hover:bg-[var(--surface-secondary)]"
            >
              Calculators
            </a>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Clean Minimal Material Design 3 Hero */}
        <section className="bg-[var(--bg-primary)] border-b border-[var(--border-default)]">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: 'var(--accent-soft-text)' }}
                >
                  Education Lending Platform · Smart Banking for Brighter Futures
                </p>
                <h1
                  className="mt-4 font-display font-bold text-[var(--text-primary)] tracking-tight leading-[1.06]"
                  style={{
                    fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)',
                    textWrap: 'balance',
                  }}
                >
                  Modern banking built for ambitious students
                </h1>
                <p className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
                  Apply for education loans online, model your monthly EMI upfront, and receive real-time review updates from authorized bank officers inside one secure platform.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button
                    size="lg"
                    variant="primary"
                    onClick={onOpenStudentPortal}
                    icon={<GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  >
                    <span>Student Portal</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Button>

                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={onOpenOfficerPortal}
                    icon={<Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  >
                    {isOfficer ? 'Bank Officer Dashboard' : 'Bank Officer Portal'}
                  </Button>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
                  <span>Firebase Authentication · Real-time Firestore · Role security</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {resolvedTheme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAppearanceOpen(true)}
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Customize</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative w-full h-72 sm:h-96 lg:h-full min-h-[360px] rounded-[20px] overflow-hidden border border-[var(--border-default)] bg-[var(--surface-secondary)]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Students collaborating inside a sunlit modern university atrium"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                      <Building2
                        className="w-12 h-12 mb-3"
                        style={{ color: 'var(--accent)' }}
                      />
                      <p className="font-display font-bold text-lg text-[var(--text-primary)]">
                        EduFin Campus Banking
                      </p>
                      <p className="text-sm text-[var(--text-secondary)] mt-1">
                        Connecting students and lending teams directly.
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-white">
                    <div>
                      <p className="text-xs font-medium text-white/80">Connected Lending Flow</p>
                      <p className="mt-0.5 text-sm font-semibold">
                        Pending → Under Review → Decision in real time
                      </p>
                    </div>
                    <p className="font-mono tabular-nums text-xs text-white/80">
                      EMI · Eligibility · Tracking
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column institutional strip */}
          <div className="border-t border-[var(--border-default)] bg-[var(--bg-secondary)]">
            <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-default)]">
              <div className="py-5 sm:pr-6">
                <p className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                  Pending First
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Every submission receives a tracked ID and Pending status.
                </p>
              </div>
              <div className="py-5 sm:px-6">
                <p className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                  Live Sync
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Firestore listeners push officer decisions instantaneously.
                </p>
              </div>
              <div className="py-5 sm:px-6">
                <p className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                  Standard EMI
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Exact reducing-balance formula with 0% subsidy support.
                </p>
              </div>
              <div className="py-5 sm:pl-6">
                <p className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                  Role Security
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Students access only their own records and remarks.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Three-Step Loan Application Process */}
        <section
          id="process"
          className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
        >
          <div className="max-w-2xl mb-10">
            <p
              className="text-xs font-semibold"
              style={{ color: 'var(--accent-soft-text)' }}
            >
              How It Works
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              From application to approval in three clear steps
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
              No duplicate forms or branch follow-ups. Every step runs inside one connected workflow backed by Cloud Firestore.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {processSteps.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} interactive padding="lg" className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-soft-text)',
                        }}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono tabular-nums text-sm font-semibold text-[var(--text-muted)]">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="bg-[var(--bg-primary)] border-y border-[var(--border-default)]">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] w-full rounded-[20px] overflow-hidden border border-[var(--border-default)] bg-[var(--surface-secondary)]">
                  {!studentImgFailed ? (
                    <img
                      src={STUDENT_IMAGE}
                      alt="University student reviewing education financing details on a laptop"
                      referrerPolicy="no-referrer"
                      onError={() => setStudentImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <GraduationCap className="w-12 h-12" style={{ color: 'var(--accent)' }} />
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <p
                  className="text-xs font-semibold"
                  style={{ color: 'var(--accent-soft-text)' }}
                >
                  Platform Benefits
                </p>
                <h2
                  className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Built for student clarity and institutional rigor
                </h2>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {benefits.map((benefit) => {
                    const Icon = benefit.icon;
                    return (
                      <div
                        key={benefit.title}
                        className="p-5 rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border-default)]"
                      >
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center mb-3.5"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent-soft-text)',
                          }}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                          {benefit.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                          {benefit.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Eligibility Guide Section */}
        <section
          id="eligibility"
          className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <p
                className="text-xs font-semibold"
                style={{ color: 'var(--accent-soft-text)' }}
              >
                Eligibility Guide
              </p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Transparent benchmarks before you formally apply
              </h2>
              <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                Our rule-based estimator provides an immediate illustrative indication based on your declared annual family income, requested loan amount, and course duration.
              </p>

              <div className="mt-7 divide-y divide-[var(--border-default)] border-y border-[var(--border-default)]">
                <div className="py-4 flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      Strong Benchmark
                    </h3>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                      Requested amount is within 85% of the duration-adjusted income threshold.
                    </p>
                  </div>
                  <span
                    className="font-mono tabular-nums text-xs font-semibold shrink-0"
                    style={{ color: 'var(--semantic-success-text)' }}
                  >
                    ≤ 85%
                  </span>
                </div>
                <div className="py-4 flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      Moderate Benchmark
                    </h3>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                      Within 85%–115% of the benchmark; co-applicant details help strengthen review.
                    </p>
                  </div>
                  <span
                    className="font-mono tabular-nums text-xs font-semibold shrink-0"
                    style={{ color: 'var(--semantic-warning-text)' }}
                  >
                    85–115%
                  </span>
                </div>
                <div className="py-4 flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      Detailed Review
                    </h3>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                      Above 115% of the indicative threshold; officer assesses collateral or phased plans.
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[var(--text-secondary)] shrink-0">
                    &gt; 115%
                  </span>
                </div>
              </div>

              <p className="mt-4 text-xs text-[var(--text-muted)] leading-relaxed">
                All estimator bands are illustrative planning guides and do not represent an official bank sanction or credit guarantee.
              </p>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2">
              <div className="aspect-[4/3] w-full rounded-[20px] overflow-hidden border border-[var(--border-default)] bg-[var(--surface-secondary)]">
                {!bankingImgFailed ? (
                  <img
                    src={BANKING_IMAGE}
                    alt="Minimalist banking advisory meeting room"
                    referrerPolicy="no-referrer"
                    onError={() => setBankingImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Landmark className="w-12 h-12" style={{ color: 'var(--accent)' }} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Calculators */}
        <section id="calculators" className="bg-[var(--bg-primary)] border-t border-[var(--border-default)]">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
              <div>
                <p
                  className="text-xs font-semibold"
                  style={{ color: 'var(--accent-soft-text)' }}
                >
                  Interactive Tools
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                  Estimate eligibility and calculate EMIs
                </h2>
              </div>

              <SegmentedControl
                ariaLabel="Choose financial tool"
                value={activeTool}
                onChange={setActiveTool}
                options={[
                  { value: 'eligibility', label: 'Eligibility Estimator' },
                  { value: 'emi', label: 'EMI Calculator' },
                ]}
              />
            </div>

            {activeTool === 'eligibility' ? (
              <EligibilityEstimator onApplyPrefill={() => onOpenStudentPortal()} />
            ) : (
              <EmiCalculator />
            )}
          </div>
        </section>

        {/* Clean CTA Band */}
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <Card
            padding="lg"
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          >
            <div className="max-w-xl">
              <p
                className="text-xs font-semibold"
                style={{ color: 'var(--accent-soft-text)' }}
              >
                Ready to Start
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                Launch your education loan application today
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Sign in securely to submit your loan details, monitor bank officer remarks, and track every milestone in real time.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button size="lg" variant="primary" onClick={onOpenStudentPortal}>
                <span>Student Portal</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="secondary" onClick={onOpenOfficerPortal}>
                Bank Officer Portal
              </Button>
            </div>
          </Card>
        </section>
      </main>

      {/* Structured Footer */}
      <footer className="bg-[var(--bg-primary)] border-t border-[var(--border-default)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[var(--border-default)]">
            <div className="sm:col-span-2">
              <EduFinLogo variant="auto" />
              <p className="mt-3 text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
                Smart Banking for Brighter Futures. An integrated education loan platform connecting students and authorized bank officers with real-time decision tracking.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-3">Portals</h3>
              <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                <li>
                  <button
                    type="button"
                    onClick={onOpenStudentPortal}
                    className="hover:text-[var(--text-primary)] transition-colors"
                  >
                    Student Portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenOfficerPortal}
                    className="hover:text-[var(--text-primary)] transition-colors"
                  >
                    Bank Officer Portal
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-3">Explore</h3>
              <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                <li>
                  <a href="#process" className="hover:text-[var(--text-primary)] transition-colors">
                    Application Process
                  </a>
                </li>
                <li>
                  <a href="#eligibility" className="hover:text-[var(--text-primary)] transition-colors">
                    Eligibility Guide
                  </a>
                </li>
                <li>
                  <a href="#calculators" className="hover:text-[var(--text-primary)] transition-colors">
                    EMI Calculator
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setAppearanceOpen(true)}
                    className="hover:text-[var(--text-primary)] transition-colors"
                  >
                    Appearance Settings
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>© {new Date().getFullYear()} EduFin. All rights reserved.</span>
            <span>Secured with Firebase Authentication & Cloud Firestore</span>
          </div>
        </div>
      </footer>

      {/* Appearance Settings Modal */}
      {appearanceOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="appearance-modal-title"
        >
          <div className="w-full max-w-5xl max-h-[90vh] m3-modal-panel flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[var(--border-default)] bg-[var(--surface-secondary)] shrink-0">
              <div>
                <h2
                  id="appearance-modal-title"
                  className="font-display text-lg font-bold text-[var(--text-primary)]"
                >
                  Appearance & Theme
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Switch theme mode, accent color, and visual depth across EduFin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppearanceOpen(false)}
                className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
                aria-label="Close appearance settings"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-[var(--bg-secondary)]">
              <AppearanceSettings compactHeader onNotify={onNotify} />
            </div>
            <div className="px-6 py-3.5 border-t border-[var(--border-default)] bg-[var(--surface-secondary)] flex justify-end shrink-0">
              <Button variant="primary" size="sm" onClick={() => setAppearanceOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
