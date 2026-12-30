import { describe, expect, it } from 'vitest';
import {
  CHART_PALETTES, chartControlStyle, chartFont, chartPalette, chartToolbarStyle,
} from '../src/trade/chart-theme';

describe('chart theme', () => {
  it('mirrors the Kertin blog and Aside light palette', () => {
    expect(chartPalette()).toEqual(CHART_PALETTES.light);
    expect(CHART_PALETTES.light).toMatchObject({
      background: '#F5F5F7',
      label: '#6E6E73',
      accent: '#0071E3',
      positive: '#248A3D',
      negative: '#D70015',
    });
    expect(chartFont(600, 12)).toContain('-apple-system');
    expect(chartFont(600, 12)).toContain('SF Pro Display');
  });

  it('provides dark and warm variants without legacy neon colours', () => {
    expect(CHART_PALETTES.dark).toMatchObject({
      background: '#181D24',
      label: '#9BA0A6',
      accent: '#2997FF',
    });
    expect(CHART_PALETTES.warm).toMatchObject({
      background: '#F4EEE4',
      label: '#6F665D',
      accent: '#0071E3',
    });
    expect(JSON.stringify(CHART_PALETTES)).not.toContain('#5271ff');
  });

  it('renders a pill segmented control with a light active segment', () => {
    const palette = chartPalette('light');
    expect(chartToolbarStyle(palette)).toMatchObject({
      borderRadius: 999,
      background: palette.controlTrack,
      fontFamily: expect.stringContaining('-apple-system'),
    });
    expect(chartControlStyle(palette, true)).toMatchObject({
      borderRadius: 999,
      background: palette.controlActive,
      color: palette.controlActiveText,
    });
    expect(chartControlStyle(palette, false)).toMatchObject({
      background: 'transparent',
      color: palette.controlText,
    });
  });
});
