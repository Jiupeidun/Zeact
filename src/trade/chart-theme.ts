import type { CSSProperties } from 'react';
import type { ChartTheme } from './use-realtime-line-chart';

/** System-first typography shared with the Kertin blog and Aside. */
export const CHART_FONT_FAMILY = [
  '-apple-system',
  'BlinkMacSystemFont',
  '"SF Pro Display"',
  '"SF Pro Text"',
  '"Helvetica Neue"',
  'Helvetica',
  'Arial',
  '"PingFang SC"',
  '"Hiragino Sans GB"',
  '"Microsoft YaHei"',
  'sans-serif',
].join(', ');

export interface ChartPalette {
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

/**
 * Chart surfaces use the same white/grey/dark cards, restrained blue accent,
 * secondary labels and subtle dividers as the Kertin blog and Aside.
 */
export const CHART_PALETTES: Record<ChartTheme, ChartPalette> = {
  light: {
    background: '#F5F5F7',
    grid: '#D2D2D7',
    label: '#6E6E73',
    tooltip: '#1D1D1F',
    panel: '#FFFFFF',
    border: '#D2D2D7',
    accent: '#0071E3',
    accentText: '#FFFFFF',
    positive: '#248A3D',
    negative: '#D70015',
    controlTrack: '#EBEBED',
    controlActive: '#FFFFFF',
    controlText: '#6E6E73',
    controlActiveText: '#1D1D1F',
  },
  dark: {
    background: '#181D24',
    grid: '#30353B',
    label: '#9BA0A6',
    tooltip: '#F5F9FE',
    panel: '#242930',
    border: '#30353B',
    accent: '#2997FF',
    accentText: '#090F16',
    positive: '#30D158',
    negative: '#FF453A',
    controlTrack: '#090F16',
    controlActive: '#242930',
    controlText: '#9BA0A6',
    controlActiveText: '#F5F9FE',
  },
  warm: {
    background: '#F4EEE4',
    grid: '#D8CFC2',
    label: '#6F665D',
    tooltip: '#1D1D1F',
    panel: '#FFFDF8',
    border: '#D8CFC2',
    accent: '#0071E3',
    accentText: '#FFFFFF',
    positive: '#087747',
    negative: '#C52D3A',
    controlTrack: '#EAE2D5',
    controlActive: '#FFFDF8',
    controlText: '#6F665D',
    controlActiveText: '#1D1D1F',
  },
};

export function chartPalette(theme: ChartTheme = 'light'): ChartPalette {
  return CHART_PALETTES[theme];
}

export function chartFont(weight: number, size: number) {
  return `${weight} ${size}px ${CHART_FONT_FAMILY}`;
}

export function chartToolbarStyle(
  palette: ChartPalette,
  windowStyle: 'default' | 'rounded' | 'text' = 'rounded',
): CSSProperties {
  const text = windowStyle === 'text';
  return {
    position: 'absolute',
    zIndex: 1,
    right: 8,
    top: 8,
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    padding: text ? 0 : 3,
    borderRadius: 999,
    background: text ? 'transparent' : palette.controlTrack,
    fontFamily: CHART_FONT_FAMILY,
  };
}

export function chartControlStyle(
  palette: ChartPalette,
  selected: boolean,
  windowStyle: 'default' | 'rounded' | 'text' = 'rounded',
): CSSProperties {
  const text = windowStyle === 'text';
  return {
    minWidth: 0,
    height: 28,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    padding: text ? '0 9px' : '0 12px',
    border: 0,
    borderRadius: 999,
    background: text
      ? selected ? palette.accent : 'transparent'
      : selected ? palette.controlActive : 'transparent',
    color: text
      ? selected ? palette.accentText : palette.controlText
      : selected ? palette.controlActiveText : palette.controlText,
    fontFamily: CHART_FONT_FAMILY,
    fontSize: 12,
    fontWeight: 600,
    lineHeight: '28px',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    transition: 'background-color 160ms ease, color 160ms ease',
  };
}
