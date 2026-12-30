import { useMemo, type CSSProperties } from 'react';
import type { RealtimeSeries } from './time-series';
import { chartControlStyle, chartPalette, chartToolbarStyle } from './chart-theme';
import { useChartControls } from './use-chart-controls';
import {
  useRealtimeLineChart, type ChartMode, type RealtimeLineChartOptions,
} from './use-realtime-line-chart';

export interface ChartWindowOption {
  label: string;
  seconds: number;
}

export interface RealtimeLineChartProps extends RealtimeLineChartOptions {
  series: RealtimeSeries;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  windows?: readonly ChartWindowOption[];
  windowStyle?: 'default' | 'rounded' | 'text';
  onWindowChange?: (seconds: number) => void;
  allowModeToggle?: boolean;
  onModeChange?: (mode: ChartMode) => void;
  onSeriesToggle?: (id: string, visible: boolean) => void;
}

export function RealtimeLineChart(props: RealtimeLineChartProps) {
  const {
    series,
    className,
    style,
    ariaLabel = 'Real-time market chart',
    windows,
    windowStyle = 'default',
    onWindowChange,
    allowModeToggle = false,
    onModeChange,
    onSeriesToggle,
    ...options
  } = props;
  const controls = useChartControls({
    initialWindowSeconds: options.windowSeconds ?? windows?.[0]?.seconds ?? 30,
    initialMode: options.mode ?? 'line',
  });
  const effectiveWindow = options.windowSeconds ?? controls.windowSeconds;
  const effectiveMode = options.mode ?? controls.mode;
  const layers = useMemo(() => options.layers?.map((layer) => ({
    ...layer,
    visible: layer.visible !== false && controls.isLayerVisible(layer.id),
  })), [controls, options.layers]);
  const { canvasRef } = useRealtimeLineChart(series, {
    ...options,
    ...(layers ? { layers } : {}),
    mode: effectiveMode,
    windowSeconds: effectiveWindow,
  });

  const palette = chartPalette(options.theme);

  return (
    <div className={className} style={{ height: '100%', position: 'relative', width: '100%', ...style }}>
      <canvas
        ref={canvasRef}
        aria-label={ariaLabel}
        role="img"
        style={{ display: 'block', height: '100%', touchAction: 'none', width: '100%' }}
      />
      {(windows?.length || allowModeToggle) && (
        <div role="group" aria-label="Chart controls" style={chartToolbarStyle(palette, windowStyle)}>
          {windows?.map((windowOption) => (
            <button
              key={windowOption.seconds}
              type="button"
              aria-pressed={effectiveWindow === windowOption.seconds}
              style={chartControlStyle(palette, effectiveWindow === windowOption.seconds, windowStyle)}
              onClick={() => {
                controls.setWindowSeconds(windowOption.seconds);
                onWindowChange?.(windowOption.seconds);
              }}
            >
              {windowOption.label}
            </button>
          ))}
          {allowModeToggle && (['line', 'candle'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={effectiveMode === mode}
              style={chartControlStyle(palette, effectiveMode === mode, windowStyle)}
              onClick={() => {
                controls.setMode(mode);
                onModeChange?.(mode);
              }}
            >
              {mode === 'line' ? 'Line' : 'Candles'}
            </button>
          ))}
        </div>
      )}
      {layers && layers.length > 1 && (
        <div
          role="group"
          aria-label="Chart series"
          style={{ ...chartToolbarStyle(palette, windowStyle), top: 'auto', right: 'auto', bottom: 8, left: 8 }}
        >
          {layers.map((layer) => (
            <button
              key={layer.id}
              type="button"
              aria-pressed={layer.visible !== false}
              style={{
                ...chartControlStyle(palette, layer.visible !== false, windowStyle),
                opacity: layer.visible !== false ? 1 : 0.55,
              }}
              onClick={() => {
                const visible = !controls.isLayerVisible(layer.id);
                controls.toggleLayer(layer.id);
                onSeriesToggle?.(layer.id, visible);
              }}
            >
              <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '50%', background: layer.color, display: 'inline-block' }} /> {layer.label ?? layer.id}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
