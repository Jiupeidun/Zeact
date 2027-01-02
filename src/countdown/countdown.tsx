import {
  useEffect, useMemo, useRef, useState, type CSSProperties,
} from 'react';
import { CHART_FONT_FAMILY, chartPalette } from '../trade/chart-theme';
import type { ChartTheme } from '../trade/use-realtime-line-chart';

export type CountdownSize = 'sm' | 'md' | 'lg';
export type CountdownLabels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};
export type CountdownValue = {
  days?: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export interface CountdownDisplayProps {
  value: CountdownValue;
  labels?: Partial<CountdownLabels>;
  showDays?: boolean | 'auto';
  showLabels?: boolean;
  size?: CountdownSize;
  theme?: ChartTheme;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  role?: 'timer' | 'img';
}

export interface CountdownProps extends Omit<CountdownDisplayProps, 'value' | 'role'> {
  target: number | Date | string;
  now?: number;
  onComplete?: () => void;
}

export const DEFAULT_COUNTDOWN_LABELS: CountdownLabels = {
  days: 'Days',
  hours: 'Hrs',
  minutes: 'Min',
  seconds: 'Sec',
};

const SIZE_SPECS: Record<CountdownSize, {
  digit: number;
  label: number;
  gap: number;
  labelGap: number;
  separatorWidth: number;
  separatorDot: number;
  separatorGap: number;
}> = {
  sm: { digit: 22, label: 9, gap: 5, labelGap: 4, separatorWidth: 4, separatorDot: 2.5, separatorGap: 3.25 },
  md: { digit: 30, label: 10, gap: 8, labelGap: 6, separatorWidth: 6, separatorDot: 3, separatorGap: 4.5 },
  lg: { digit: 44, label: 11, gap: 12, labelGap: 8, separatorWidth: 8, separatorDot: 4, separatorGap: 6.5 },
};

function safeUnit(value: number | undefined) {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value ?? 0)) : 0;
}

function unitDigits(value: number | undefined) {
  return String(safeUnit(value)).padStart(2, '0');
}

function normalizeTarget(target: number | Date | string) {
  if (target instanceof Date) return target.getTime();
  if (typeof target === 'number') return target;
  return Date.parse(target);
}

export function countdownValue(milliseconds: number): CountdownValue {
  const totalSeconds = Number.isFinite(milliseconds)
    ? Math.max(0, Math.ceil(milliseconds / 1_000))
    : 0;
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
}

function resolveLabels(labels: Partial<CountdownLabels> | undefined): CountdownLabels {
  return { ...DEFAULT_COUNTDOWN_LABELS, ...labels };
}

function defaultAriaLabel(value: CountdownValue, showDays: boolean) {
  const parts = [
    ...(showDays ? [{ count: safeUnit(value.days), singular: 'day', plural: 'days' }] : []),
    { count: safeUnit(value.hours), singular: 'hour', plural: 'hours' },
    { count: safeUnit(value.minutes), singular: 'minute', plural: 'minutes' },
    { count: safeUnit(value.seconds), singular: 'second', plural: 'seconds' },
  ];
  return parts.map(({ count, singular, plural }) => `${count} ${count === 1 ? singular : plural}`).join(', ');
}

function CountdownDigits({ value }: { value: string }) {
  return <>{[...value].map((digit, index) => (
    <span key={`${index}-${digit}`} style={{ display: 'inline-block', minWidth: '0.58em', textAlign: 'center' }}>
      {digit}
    </span>
  ))}</>;
}

export function CountdownDisplay({
  value,
  labels: labelOverrides,
  showDays = 'auto',
  showLabels = true,
  size = 'md',
  theme,
  className,
  style,
  ariaLabel,
  role = 'img',
}: CountdownDisplayProps) {
  const spec = SIZE_SPECS[size];
  const labels = resolveLabels(labelOverrides);
  const days = safeUnit(value.days);
  const daysVisible = showDays === true || (showDays !== false && days > 0);
  const units = [
    ...(daysVisible ? [{ key: 'days' as const, value: days, label: labels.days }] : []),
    { key: 'hours' as const, value: safeUnit(value.hours), label: labels.hours },
    { key: 'minutes' as const, value: safeUnit(value.minutes), label: labels.minutes },
    { key: 'seconds' as const, value: safeUnit(value.seconds), label: labels.seconds },
  ];
  const digitLineHeight = Math.round(spec.digit * 1.04);
  const color = theme ? chartPalette(theme).tooltip : 'inherit';

  return <span
    aria-label={ariaLabel ?? defaultAriaLabel(value, daysVisible)}
    className={className}
    role={role}
    style={{ color, display: 'inline-flex', fontFamily: CHART_FONT_FAMILY, ...style }}
  >
    <span
      aria-hidden="true"
      style={{
        alignItems: 'flex-start',
        display: 'inline-flex',
        fontFeatureSettings: '"tnum"',
        fontVariantNumeric: 'tabular-nums',
        // Split the space around each separator so it does not sit against
        // the following unit. Total width stays the same as the old layout.
        gap: spec.gap / 2,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {units.map((unit, index) => <span key={unit.key} data-countdown-unit={unit.key} style={{ alignItems: 'flex-start', display: 'inline-flex' }}>
        {index > 0 ? <span
          aria-hidden="true"
          data-countdown-separator=""
          style={{
            alignItems: 'center',
            display: 'inline-flex',
            flexDirection: 'column',
            gap: spec.separatorGap,
            height: digitLineHeight,
            justifyContent: 'center',
            marginRight: spec.gap / 2,
            minWidth: spec.separatorWidth,
            opacity: 0.32,
          }}
        >
          <span style={{ backgroundColor: 'currentColor', borderRadius: '50%', display: 'block', height: spec.separatorDot, width: spec.separatorDot }} />
          <span style={{ backgroundColor: 'currentColor', borderRadius: '50%', display: 'block', height: spec.separatorDot, width: spec.separatorDot }} />
        </span> : null}
        <span style={{ display: 'inline-grid', justifyItems: 'center', rowGap: spec.labelGap }}>
          <span style={{
            display: 'inline-flex',
            fontSize: spec.digit,
            fontWeight: 600,
            letterSpacing: '-.035em',
            lineHeight: 1.04,
          }}>
            <CountdownDigits value={unitDigits(unit.value)} />
          </span>
          {showLabels ? <span style={{
            fontSize: spec.label,
            fontWeight: 600,
            letterSpacing: '.08em',
            lineHeight: 1,
            opacity: 0.55,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}>{unit.label}</span> : null}
        </span>
      </span>)}
    </span>
  </span>;
}

export function Countdown({
  target,
  now: controlledNow,
  onComplete,
  ariaLabel,
  ...displayProps
}: CountdownProps) {
  const [now, setNow] = useState(() => Date.now());
  const completed = useRef(false);
  const targetMs = useMemo(() => normalizeTarget(target), [target]);

  useEffect(() => {
    if (controlledNow !== undefined) return undefined;
    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      setNow(Date.now());
      intervalId = window.setInterval(() => setNow(Date.now()), 1_000);
    }, 1_000 - (Date.now() % 1_000));
    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [controlledNow]);

  const current = controlledNow ?? now;
  const remaining = Math.max(0, targetMs - current);
  const value = countdownValue(remaining);
  const daysVisible = displayProps.showDays === true
    || (displayProps.showDays !== false && safeUnit(value.days) > 0);
  const complete = remaining <= 0;

  useEffect(() => {
    if (!complete) {
      completed.current = false;
      return;
    }
    if (completed.current) return;
    completed.current = true;
    onComplete?.();
  }, [complete, onComplete]);

  return <CountdownDisplay
    {...displayProps}
    value={value}
    role="timer"
    ariaLabel={ariaLabel ?? defaultAriaLabel(value, daysVisible)}
  />;
}
