import React from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  XCircle,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  useTheme,
  type EffectsQuality,
  type ThemeMode,
} from '../context/ThemeContext';
import { Button, Card, SectionHeader } from './ui';

interface AppearanceSettingsProps {
  compactHeader?: boolean;
  onNotify?: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'light',
    label: 'Light',
    description: 'Clean white surfaces with crisp neutral borders.',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Dark',
    description: 'Deep zinc canvas optimized for low-light focus.',
    icon: Moon,
  },
  {
    id: 'system',
    label: 'Follow System',
    description: 'Automatically matches your device appearance.',
    icon: Monitor,
  },
];

const EFFECTS_OPTIONS: Array<{
  id: EffectsQuality;
  label: string;
  description: string;
}> = [
  {
    id: 'high',
    label: 'High',
    description: 'Full layered elevation shadows and gentle hover lift.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    description: 'Subtle shadows and crisp 150–220ms transitions.',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Flat hairline borders with instant zero-latency switches.',
  },
];

export const AppearanceSettings: React.FC<AppearanceSettingsProps> = ({
  compactHeader = false,
  onNotify,
}) => {
  const {
    themeMode,
    resolvedTheme,
    accentId,
    accentPreset,
    effectsQuality,
    setThemeMode,
    setAccentId,
    setEffectsQuality,
    resetAppearance,
  } = useTheme();

  const handleReset = () => {
    resetAppearance();
    onNotify?.('info', 'Appearance reset', 'Restored system theme, EduFin Teal accent, and balanced effects.');
  };

  return (
    <div className="space-y-6 w-full">
      {!compactHeader && (
        <SectionHeader
          title="Appearance"
          description="Customize theme mode, brand accent, and visual depth. Preferences save automatically on this device."
          actions={
            <Button
              variant="secondary"
              size="sm"
              icon={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={handleReset}
            >
              Reset Defaults
            </Button>
          }
        />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          {/* Theme Mode Preview Cards */}
          <Card>
            <div className="mb-4">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Theme Mode
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Currently displaying <span className="font-semibold capitalize">{resolvedTheme}</span> mode.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {THEME_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = themeMode === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setThemeMode(option.id)}
                    aria-pressed={active}
                    className={`text-left rounded-2xl border p-3 transition-all focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-default)] bg-[var(--surface-primary)] hover:bg-[var(--surface-secondary)]'
                    }`}
                  >
                    {/* Mini Theme Wireframe Preview */}
                    <div
                      className="rounded-xl overflow-hidden border mb-3 h-20 grid grid-cols-12"
                      style={{
                        borderColor: option.id === 'dark' ? '#303036' : '#E4E4E7',
                      }}
                      aria-hidden="true"
                    >
                      {option.id === 'system' ? (
                        <>
                          <div className="col-span-6 bg-[#FFFFFF] p-2 flex flex-col justify-between">
                            <div className="h-2 w-8 rounded bg-[#18181B]" />
                            <div className="space-y-1">
                              <div className="h-1.5 w-full rounded bg-[#E4E4E7]" />
                              <div
                                className="h-2.5 w-8 rounded"
                                style={{ backgroundColor: accentPreset.light.accent }}
                              />
                            </div>
                          </div>
                          <div className="col-span-6 bg-[#09090B] p-2 flex flex-col justify-between">
                            <div className="h-2 w-8 rounded bg-[#F4F4F5]" />
                            <div className="space-y-1">
                              <div className="h-1.5 w-full rounded bg-[#303036]" />
                              <div
                                className="h-2.5 w-8 rounded"
                                style={{ backgroundColor: accentPreset.dark.accent }}
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div
                            className="col-span-4 p-2 flex flex-col gap-1.5 border-r"
                            style={{
                              backgroundColor: option.id === 'dark' ? '#111113' : '#F8F9FA',
                              borderColor: option.id === 'dark' ? '#303036' : '#E4E4E7',
                            }}
                          >
                            <div
                              className="h-2 w-2/3 rounded"
                              style={{ backgroundColor: option.id === 'dark' ? '#F4F4F5' : '#18181B' }}
                            />
                            <div
                              className="h-1.5 w-full rounded"
                              style={{
                                backgroundColor:
                                  option.id === 'dark'
                                    ? accentPreset.dark.accent
                                    : accentPreset.light.accent,
                              }}
                            />
                            <div
                              className="h-1.5 w-4/5 rounded"
                              style={{ backgroundColor: option.id === 'dark' ? '#27272A' : '#E4E4E7' }}
                            />
                          </div>
                          <div
                            className="col-span-8 p-2 flex flex-col justify-between"
                            style={{ backgroundColor: option.id === 'dark' ? '#09090B' : '#FFFFFF' }}
                          >
                            <div
                              className="h-2 w-1/2 rounded"
                              style={{ backgroundColor: option.id === 'dark' ? '#F4F4F5' : '#18181B' }}
                            />
                            <div
                              className="h-9 rounded-md border p-1.5 flex flex-col justify-between"
                              style={{
                                backgroundColor: option.id === 'dark' ? '#18181B' : '#F8F9FA',
                                borderColor: option.id === 'dark' ? '#303036' : '#E4E4E7',
                              }}
                            >
                              <div
                                className="h-1.5 w-3/4 rounded"
                                style={{ backgroundColor: option.id === 'dark' ? '#A1A1AA' : '#52525B' }}
                              />
                              <div className="h-2 w-1/2 rounded bg-[#22C55E]/70" />
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{option.label}</span>
                      </span>
                      {active && (
                        <Check
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--accent)' }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Accent Color Picker */}
          <Card>
            <div className="mb-4">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Accent Color
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Applies to primary actions, active navigation, and focus indicators. Semantic status colors remain fixed for clarity.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {ACCENT_PRESETS.map((preset) => {
                const active = accentId === preset.id;
                const displaySwatch =
                  resolvedTheme === 'dark' ? preset.dark.accent : preset.light.accent;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAccentId(preset.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-3 px-3.5 py-3 min-h-[48px] rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-default)] bg-[var(--surface-primary)] hover:bg-[var(--surface-secondary)]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center border border-black/10"
                      style={{ backgroundColor: displaySwatch }}
                      aria-hidden="true"
                    >
                      {active && (
                        <Check
                          className="w-3.5 h-3.5"
                          style={{
                            color:
                              resolvedTheme === 'dark'
                                ? preset.dark.contrast
                                : preset.light.contrast,
                          }}
                        />
                      )}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Effects Quality */}
          <Card>
            <div className="mb-4">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Effects Quality
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Adjust shadow depth and transition motion to match your preference or device.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EFFECTS_OPTIONS.map((opt) => {
                const active = effectsQuality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEffectsQuality(opt.id)}
                    aria-pressed={active}
                    className={`p-3.5 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-default)] bg-[var(--surface-primary)] hover:bg-[var(--surface-secondary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {opt.label}
                      </span>
                      {active && (
                        <Check
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--accent)' }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Live Appearance Preview */}
        <div className="xl:col-span-5 xl:sticky xl:top-24 space-y-4">
          <Card padding="lg" className="space-y-5">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-default)]">
              <div>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Live Appearance Preview
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {accentPreset.label} · {resolvedTheme === 'dark' ? 'Dark' : 'Light'} · {effectsQuality} effects
                </p>
              </div>
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--accent)' }}
                aria-hidden="true"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[var(--text-muted)]">Sample Loan Card</p>
              <div className="rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                      Anna University, Chennai
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums mt-0.5">
                      EDU-2026-8419 · 4 yrs
                    </p>
                  </div>
                  <p className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                    ₹12,00,000
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-default)] text-xs font-semibold">
                  <span className="inline-flex items-center gap-1 text-[var(--semantic-info-text)]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    Pending
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--semantic-success-text)]">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Approved
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--semantic-error-text)]">
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Rejected
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Controls & Typography</p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Headings use <strong className="font-display text-[var(--text-primary)]">Space Grotesk</strong>, UI text uses Inter, and amounts use <span className="font-mono tabular-nums text-[var(--text-primary)]">JetBrains Mono</span>.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button size="sm" variant="primary">Primary Action</Button>
                <Button size="sm" variant="secondary">Secondary</Button>
              </div>
            </div>

            {compactHeader && (
              <div className="pt-4 border-t border-[var(--border-default)] flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={handleReset}
                >
                  Reset Defaults
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
