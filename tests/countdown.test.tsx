import { act, cleanup, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Countdown, CountdownDisplay, countdownValue } from '../src/countdown';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Countdown', () => {
  it('decomposes a duration into clock units and rounds up the final second', () => {
    expect(countdownValue((((2 * 24 + 3) * 60 + 4) * 60 + 5) * 1_000)).toEqual({
      days: 2, hours: 3, minutes: 4, seconds: 5,
    });
    expect(countdownValue(999)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 });
    expect(countdownValue(-1)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it('renders system-font countdown digits with unit labels and an accessible full label', () => {
    const html = renderToStaticMarkup(<CountdownDisplay value={{ days: 2, hours: 3, minutes: 4, seconds: 5 }} showDays size="sm" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="2 days, 3 hours, 4 minutes, 5 seconds"');
    expect(html).toContain('Days');
    expect(html).toContain('Hrs');
    expect(html).toContain('Min');
    expect(html).toContain('Sec');
    expect(html).toContain('-apple-system');
    expect(html).toContain('tabular-nums');
    expect(html).not.toContain('rotateX');
  });

  it('hides days when auto is used and the value is under one day', () => {
    const html = renderToStaticMarkup(<CountdownDisplay value={{ hours: 4, minutes: 3, seconds: 2 }} />);
    expect(html).not.toContain('Days');
    expect(html).toContain('aria-label="4 hours, 3 minutes, 2 seconds"');
  });

  it('ticks down every second and supports controlled time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
    render(<Countdown target={Date.parse('2026-01-01T00:00:05.000Z')} />);
    expect(screen.getByRole('timer').getAttribute('aria-label')).toBe('0 hours, 0 minutes, 5 seconds');
    act(() => vi.advanceTimersByTime(2_000));
    expect(screen.getByRole('timer').getAttribute('aria-label')).toBe('0 hours, 0 minutes, 3 seconds');

    cleanup();
    vi.useRealTimers();
    const { container } = render(<Countdown target={2_000} now={500} />);
    expect(container.querySelector('[role="timer"]')?.getAttribute('aria-label')).toBe('0 hours, 0 minutes, 2 seconds');
  });

  it('invokes the completion callback once a target has passed', () => {
    const onComplete = vi.fn();
    render(<Countdown target={0} now={1_000} onComplete={onComplete} />);
    expect(screen.getByRole('timer').getAttribute('aria-label')).toBe('0 hours, 0 minutes, 0 seconds');
    expect(onComplete).toHaveBeenCalledOnce();
  });
});
