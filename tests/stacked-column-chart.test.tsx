import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  clientXToStackedColumnViewBox, niceStackedColumnMax, stackedColumnTotal, StackedColumnChart,
  type StackedColumnDatum, type StackedColumnLayer,
} from '../src/trade/stacked-column-chart';

const layers: StackedColumnLayer[] = [
  { id: 'pullups', label: 'Pull-ups', color: '#7856ff' },
  { id: 'squats', label: 'Squats', color: '#00ba7c' },
  { id: 'kegels', label: 'Kegels', color: '#f45d22' },
];
const data: StackedColumnDatum[] = [
  { time: 100, values: { pullups: 24, squats: 20, kegels: 10 } },
  { time: 200, values: { pullups: 12, squats: 40, kegels: 20 } },
];

describe('StackedColumnChart', () => {
  it('adds finite positive layer values and chooses a readable scale', () => {
    expect(stackedColumnTotal(data[0]!, layers)).toBe(54);
    expect(stackedColumnTotal({ time: 1, values: { pullups: -3, squats: Number.NaN, kegels: 10 } }, layers)).toBe(10);
    expect(niceStackedColumnMax(72)).toBe(76);
    expect(niceStackedColumnMax(0)).toBe(1);
  });

  it('keeps only a small headroom above the tallest stacked column', () => {
    expect(niceStackedColumnMax(200)).toBe(210);
    expect(niceStackedColumnMax(202)).toBe(220);
    expect(niceStackedColumnMax(0.72)).toBeCloseTo(0.76);
  });

  it('maps pointer coordinates through the SVG meet scaling and centered inset', () => {
    const bounds = { left: 100, width: 1_200, height: 360 };
    expect(clientXToStackedColumnViewBox(240, bounds)).toBe(0);
    expect(clientXToStackedColumnViewBox(700, bounds)).toBe(460);
    expect(clientXToStackedColumnViewBox(1_160, bounds)).toBe(920);

    const narrowBounds = { left: 20, width: 460, height: 360 };
    expect(clientXToStackedColumnViewBox(250, narrowBounds)).toBe(460);
  });

  it('renders native stacked segments, legend, windows and precise accessible totals', () => {
    const onWindowChange = vi.fn();
    const { container } = render(<div style={{ height: 360 }}><StackedColumnChart
      data={data}
      layers={layers}
      theme="light"
      palette={{ background: '#fff1e5' }}
      viewBoxHeight={440}
      ariaLabel="Daily training volume"
      windows={[{ label: 'All', seconds: 1_000 }, { label: '30D', seconds: 30 }]}
      onWindowChange={onWindowChange}
      formatTime={(time) => `T${time}`}
      formatValue={(value) => `${value} reps`}
    /></div>);

    expect(screen.getByRole('img', { name: 'Daily training volume' })).toBeTruthy();
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 920 440');
    expect(container.querySelector('svg > rect')?.getAttribute('fill')).toBe('#fff1e5');
    expect(screen.getByRole('button', { name: 'T100: 54 reps total' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'T200: 72 reps total' })).toBeTruthy();
    expect(container.querySelectorAll('rect[fill="#7856ff"]')).toHaveLength(2);
    expect(container.querySelectorAll('rect[fill="#00ba7c"]')).toHaveLength(2);
    expect(container.querySelectorAll('rect[fill="#f45d22"]')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: '30D' }));
    expect(onWindowChange).toHaveBeenCalledWith(30);
  });

  it('defaults to the light Kertin surface palette', () => {
    const { container } = render(<div style={{ height: 360 }}><StackedColumnChart data={data} layers={layers} /></div>);
    expect(container.querySelector('svg > rect')?.getAttribute('fill')).toBe('#F5F5F7');
  });
});
