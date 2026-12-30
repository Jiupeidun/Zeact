import {
  useId, useMemo, type CSSProperties, type FocusEvent, type PointerEvent, type ReactNode,
} from 'react';
import { useRafState } from '../hooks/use-raf-state';
import { useElementSize } from '../hooks/use-element-size';
import {
  CHART_FONT_FAMILY, chartControlStyle, chartFont, chartPalette, chartToolbarStyle,
  type ChartPalette,
} from './chart-theme';
import type { ChartPadding, ChartTheme } from './use-realtime-line-chart';
import { useChartControls } from './use-chart-controls';
import type { ChartWindowOption } from './realtime-line-chart';

export interface StackedColumnLayer {
  id: string;
  label?: string;
  color: string;
}

export interface StackedColumnDatum {
  time: number;
  values: Readonly<Record<string, number | undefined>>;
}

export interface StackedColumnHover {
  datum: StackedColumnDatum;
  total: number;
}

export interface StackedColumnPalette {
  background: string;
  grid: string;
  label: string;
  tooltip: string;
  panel: string;
  border: string;
  accent: string;
  accentText: string;
  positive: string;
  negative: string;
  controlTrack: string;
  controlActive: string;
  controlText: string;
  controlActiveText: string;
}

export interface StackedColumnChartProps {
  data: readonly StackedColumnDatum[];
  layers: readonly StackedColumnLayer[];
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  theme?: ChartTheme;
  palette?: Partial<StackedColumnPalette>;
  grid?: boolean;
  showLegend?: boolean;
  showTotals?: boolean | 'auto';
  emptyText?: string;
  windowSeconds?: number;
  windows?: readonly ChartWindowOption[];
  windowStyle?: 'default' | 'rounded' | 'text';
  onWindowChange?: (seconds: number) => void;
  onHover?: (point: StackedColumnHover | undefined) => void;
  formatValue?: (value: number) => string;
  formatTime?: (unixSeconds: number) => string;
  renderTooltip?: (point: StackedColumnHover) => ReactNode;
  padding?: Partial<ChartPadding>;
  viewBoxHeight?: number;
}

const WIDTH = 920;
const HEIGHT = 360;
const DEFAULT_PADDING: ChartPadding = { top: 54, right: 58, bottom: 42, left: 48 };

const defaultFormatValue = (value: number) => value.toLocaleString(undefined, { maximumFractionDigits: 2 });
const defaultFormatTime = (time: number) => new Date(time * 1_000).toLocaleDateString();

export function clientXToStackedColumnViewBox(
  clientX: number,
  bounds: Pick<DOMRect, 'height' | 'left' | 'width'>,
  viewBoxHeight = HEIGHT,
) {
  const scale = Math.min(bounds.width / WIDTH, bounds.height / viewBoxHeight);
  if (!Number.isFinite(scale) || scale <= 0) return 0;
  const renderedWidth = WIDTH * scale;
  const horizontalInset = Math.max(0, (bounds.width - renderedWidth) / 2);
  return (clientX - bounds.left - horizontalInset) / scale;
}

function layerValue(datum: StackedColumnDatum, id: string) {
  const value = datum.values[id];
  return Number.isFinite(value) ? Math.max(0, value ?? 0) : 0;
}

export function stackedColumnTotal(datum: StackedColumnDatum, layers: readonly StackedColumnLayer[]) {
  return layers.reduce((total, layer) => total + layerValue(datum, layer.id), 0);
}

export function niceStackedColumnMax(value: number) {
  if (!Number.isFinite(value) || value <= 0) return 1;
  // Use fine steps with 5% headroom so a value like 202 does not jump to 500.
  const step = 10 ** Math.floor(Math.log10(value)) / 10;
  return Math.ceil(value * 1.05 / step) * step;
}

function uniqueTickIndexes(length: number) {
  if (length <= 1) return [0];
  const tickCount = Math.min(5, length);
  return [...new Set(Array.from({ length: tickCount }, (_, index) => (
    Math.round(index * (length - 1) / Math.max(1, tickCount - 1))
  )))];
}

export function StackedColumnChart(props: StackedColumnChartProps) {
  const {
    data,
    layers,
    className,
    style,
    ariaLabel = 'Stacked column chart',
    theme = 'light',
    palette: paletteOverrides,
    grid = true,
    showLegend = true,
    showTotals = 'auto',
    emptyText = 'No data',
    windows,
    windowStyle = 'default',
    onWindowChange,
    onHover,
    formatValue = defaultFormatValue,
    formatTime = defaultFormatTime,
    renderTooltip,
  } = props;
  const controls = useChartControls({ initialWindowSeconds: props.windowSeconds ?? windows?.[0]?.seconds ?? Number.POSITIVE_INFINITY });
  const viewBoxHeight = Math.max(240, props.viewBoxHeight ?? HEIGHT);
  const effectiveWindow = props.windowSeconds ?? controls.windowSeconds;
  const [activeTime, setActiveTime] = useRafState<number | null>(null);
  const titleId = useId();
  const { ref: svgRef, size } = useElementSize<SVGSVGElement>();
  const svgScale = size.width > 0 && size.height > 0
    ? Math.min(size.width / WIDTH, size.height / viewBoxHeight)
    : 1;
  const svgFontSize = (pixels: number) => pixels / Math.max(0.35, svgScale);
  const palette: ChartPalette = { ...chartPalette(theme), ...paletteOverrides };
  const padding = { ...DEFAULT_PADDING, ...props.padding };
  const plotWidth = WIDTH - padding.left - padding.right;
  const plotHeight = viewBoxHeight - padding.top - padding.bottom;
  const sorted = useMemo(() => [...data]
    .filter((datum) => Number.isFinite(datum.time))
    .sort((left, right) => left.time - right.time), [data]);
  const visible = useMemo(() => {
    const end = sorted.at(-1)?.time;
    if (end === undefined || !Number.isFinite(effectiveWindow)) return sorted;
    const start = end - Math.max(1, effectiveWindow);
    return sorted.filter((datum) => datum.time >= start);
  }, [effectiveWindow, sorted]);
  const totals = useMemo(() => visible.map((datum) => stackedColumnTotal(datum, layers)), [layers, visible]);
  const yMax = niceStackedColumnMax(Math.max(...totals, 0));
  const firstTime = visible[0]?.time ?? 0;
  const lastTime = visible.at(-1)?.time ?? firstTime;
  const timeRange = Math.max(1, lastTime - firstTime);
  const xFor = (time: number) => visible.length === 1
    ? padding.left + plotWidth / 2
    : padding.left + ((time - firstTime) / timeRange) * plotWidth;
  const yFor = (value: number) => padding.top + plotHeight - (value / yMax) * plotHeight;
  const xPositions = visible.map((datum) => xFor(datum.time));
  const minimumGap = xPositions.length < 2
    ? 32
    : xPositions.slice(1).reduce((minimum, x, index) => Math.min(minimum, x - xPositions[index]!), Number.POSITIVE_INFINITY);
  const barWidth = Math.max(3, Math.min(34, minimumGap * .68));
  const activeIndex = activeTime === null ? -1 : visible.findIndex((datum) => datum.time === activeTime);
  const activeDatum = activeIndex < 0 ? undefined : visible[activeIndex];
  const active = activeDatum ? { datum: activeDatum, total: totals[activeIndex] ?? 0 } : undefined;
  const gridTicks = [0, .25, .5, .75, 1];
  const tickIndexes = uniqueTickIndexes(visible.length);
  const totalsVisible = showTotals === true || (showTotals === 'auto' && visible.length <= 24);

  const setActive = (datum: StackedColumnDatum | undefined) => {
    setActiveTime(datum?.time ?? null);
    onHover?.(datum ? { datum, total: stackedColumnTotal(datum, layers) } : undefined);
  };
  const inspect = (event: PointerEvent<SVGSVGElement>) => {
    if (visible.length === 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = clientXToStackedColumnViewBox(event.clientX, bounds, viewBoxHeight);
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    xPositions.forEach((x, index) => {
      const distance = Math.abs(x - pointerX);
      if (distance < nearestDistance) { nearestDistance = distance; nearestIndex = index; }
    });
    setActive(visible[nearestIndex]);
  };
  const focusDatum = (event: FocusEvent<SVGGElement>, datum: StackedColumnDatum) => {
    if (event.currentTarget === event.target) setActive(datum);
  };
  return <div className={className} style={{ height: '100%', position: 'relative', width: '100%', ...style }}>
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WIDTH} ${viewBoxHeight}`}
      role="img"
      aria-label={ariaLabel}
      onPointerMove={inspect}
      onPointerDown={inspect}
      onPointerLeave={() => setActive(undefined)}
      style={{ display: 'block', height: '100%', touchAction: 'none', width: '100%' }}
    >
      <title id={titleId}>{ariaLabel}</title>
      <rect width={WIDTH} height={viewBoxHeight} fill={palette.background} />
      {visible.length === 0 ? <text x={WIDTH / 2} y={viewBoxHeight / 2} fill={palette.label} fontFamily={CHART_FONT_FAMILY} fontSize={svgFontSize(14)} fontWeight="500" textAnchor="middle">{emptyText}</text> : <>
        {grid && gridTicks.map((fraction) => {
          const y = padding.top + plotHeight * (1 - fraction);
          return <g key={fraction}><line x1={padding.left} x2={padding.left + plotWidth} y1={y} y2={y} stroke={palette.grid} /><text x={WIDTH - 5} y={y + 4} fill={palette.label} fontFamily={CHART_FONT_FAMILY} fontSize={svgFontSize(12)} fontWeight="500" textAnchor="end">{formatValue(yMax * fraction)}</text></g>;
        })}
        {visible.map((datum, datumIndex) => {
          const x = xPositions[datumIndex]!;
          let cumulative = 0;
          const total = totals[datumIndex] ?? 0;
          return <g
            key={datum.time}
            role="button"
            tabIndex={0}
            aria-label={`${formatTime(datum.time)}: ${formatValue(total)} total`}
            onFocus={(event) => focusDatum(event, datum)}
            onBlur={() => setActive(undefined)}
          >
            {layers.map((layer) => {
              const value = layerValue(datum, layer.id);
              const segmentTop = yFor(cumulative + value);
              const segmentBottom = yFor(cumulative);
              cumulative += value;
              return value === 0 ? null : <rect key={layer.id} x={x - barWidth / 2} y={segmentTop} width={barWidth} height={Math.max(1, segmentBottom - segmentTop)} fill={layer.color} />;
            })}
            {totalsVisible && total > 0 ? <text x={x} y={Math.max(padding.top + 10, yFor(total) - 6)} fill={palette.tooltip} fontFamily={CHART_FONT_FAMILY} fontSize={svgFontSize(13)} fontWeight="600" textAnchor="middle">{formatValue(total)}</text> : null}
            <rect x={x - Math.max(9, barWidth) / 2} y={padding.top} width={Math.max(9, barWidth)} height={plotHeight} fill="transparent" />
          </g>;
        })}
        {tickIndexes.map((index) => {
          const datum = visible[index];
          if (!datum) return null;
          return <text key={datum.time} x={xPositions[index]} y={viewBoxHeight - 13} fill={palette.label} fontFamily={CHART_FONT_FAMILY} fontSize={svgFontSize(12)} fontWeight="500" textAnchor={index === 0 ? 'start' : index === visible.length - 1 ? 'end' : 'middle'}>{formatTime(datum.time)}</text>;
        })}
        {activeDatum ? <line x1={xPositions[activeIndex]} x2={xPositions[activeIndex]} y1={padding.top} y2={padding.top + plotHeight} stroke={palette.tooltip} strokeDasharray="4 4" opacity=".4" /> : null}
      </>}
    </svg>
    {showLegend ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, left: padding.left / WIDTH * 100 + '%', position: 'absolute', top: 13 }} aria-hidden="true">
      {layers.map((layer) => <span key={layer.id} style={{ alignItems: 'center', color: palette.label, display: 'inline-flex', fontFamily: CHART_FONT_FAMILY, fontSize: 12, fontWeight: 500, gap: 6 }}><i style={{ background: layer.color, borderRadius: '50%', display: 'inline-block', height: 7, width: 7 }} />{layer.label ?? layer.id}</span>)}
    </div> : null}
    {windows?.length ? <div role="group" aria-label="Chart controls" style={chartToolbarStyle(palette, windowStyle)}>
      {windows.map((option) => <button key={option.seconds} type="button" aria-pressed={effectiveWindow === option.seconds} style={chartControlStyle(palette, effectiveWindow === option.seconds, windowStyle)} onClick={() => { controls.setWindowSeconds(option.seconds); onWindowChange?.(option.seconds); }}>{option.label}</button>)}
    </div> : null}
    {active ? <div style={{ background: palette.panel, border: `1px solid ${palette.border}`, borderRadius: 14, boxShadow: 'none', color: palette.tooltip, fontFamily: CHART_FONT_FAMILY, left: `${xPositions[activeIndex]! / WIDTH * 100}%`, maxWidth: 260, padding: '12px 14px', pointerEvents: 'none', position: 'absolute', top: 48, transform: activeIndex < visible.length * .25 ? 'translateX(0)' : activeIndex > visible.length * .75 ? 'translateX(-100%)' : 'translateX(-50%)', zIndex: 2 }}>
      {renderTooltip ? renderTooltip(active) : <><strong style={{ display: 'block', font: chartFont(600, 13), marginBottom: 8 }}>{formatTime(active.datum.time)} · {formatValue(active.total)} total</strong>{layers.map((layer) => <span key={layer.id} style={{ alignItems: 'center', color: palette.label, display: 'flex', fontFamily: CHART_FONT_FAMILY, fontSize: 12, fontWeight: 500, gap: 8, justifyContent: 'space-between', minWidth: 140 }}><i style={{ background: layer.color, borderRadius: '50%', height: 7, width: 7 }} /><span style={{ flex: 1 }}>{layer.label ?? layer.id}</span><b style={{ color: palette.tooltip, fontWeight: 600 }}>{formatValue(layerValue(active.datum, layer.id))}</b></span>)}</>}
    </div> : null}
  </div>;
}
