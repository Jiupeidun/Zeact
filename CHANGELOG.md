# Changelog

All notable changes to Zeact will be documented in this file. The project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.2] - 2027-01-03

### Fixed

- Centered `CountdownDisplay` dot separators between adjacent units by splitting the inter-unit spacing around each separator. The digits and separator keep the same total width, while the gap before and after the dots is now equal.

## [0.4.1] - 2027-01-01

### Added

- Added a dedicated Zeact favicon set for the demo site: a blue rounded tile with the white Z brand mark, shipped as SVG, a multi-size ICO fallback and an Apple touch icon.

### Fixed

- Fixed `CountdownDisplay` separators in both labelled timers and unlabelled clocks. The separators are now two CSS dots centred on the digit row, so they no longer drift toward the unit labels or depend on the font's colon baseline at any `sm`, `md` or `lg` size.

## [0.4.0] - 2026-12-30

### Added

- Added `@kertin/zeact/countdown` with `Countdown`, `CountdownDisplay`, `countdownValue` and `DEFAULT_COUNTDOWN_LABELS`. The component renders Apple-style system-font tabular digits, quiet unit labels and slim separators without flip tiles or gradients; it supports `sm` / `md` / `lg` sizes, light / dark / warm palettes, inherited text colour, optional labels, accessible labels, controlled `now`, one-shot completion callbacks and second-boundary ticking.

## [0.3.1] - 2026-12-30

### Changed

- Restyled `ToastProvider` to the same Kertin surface language as the charts: system typography, semantic accent strip, rounded white elevated cards, soft popover shadow, brand-blue actions and theme-aware CSS-variable fallbacks. Toast geometry, placement, safe-area offsets, actions, persistence and animation contracts are unchanged.

## [0.3.0] - 2026-12-30

### Added

- Added the shared Kertin chart design system in `chart-theme.ts`: system-first SF Pro typography, light/dark/warm surface palettes, rounded pill controls, semantic positive/negative colours and reusable control-style helpers.
- Added `positiveColor` and `negativeColor` overrides to `RealtimeLineChart` for candles, momentum, order-book depth, value emphasis and particles.
- Added `warm` to the chart theme union and exported the chart palette and style helpers from `@kertin/zeact/trade`.

### Changed

- Redesigned `RealtimeLineChart` around the light-first Kertin palette: neutral surfaces, blue accent line by default, flat translucent area fill, rounded endpoint markers, pill badges without a default tail, larger value typography, system-font hover readouts and pill window/mode/series controls.
- Redesigned `StackedColumnChart` to use the same palette, rounded tooltips, circular legend markers, responsive SVG label sizing and pill window controls. Its default theme is now `light`.
- Rebuilt the demo site in the same white/grey/surface language, replaced neon accents with blog tokens, and added a light/dark theme switch covering all charts.

## [0.2.3] - 2026-12-19

### Fixed

- Stacked column charts now choose a y-axis maximum with 5% headroom instead of rounding values such as 202 up to 500.

## [0.2.2] - 2026-10-30

### Added

- Added top-center and bottom-center notification placement with safe-area offsets.
- Added brand and neutral visual variants, optional actions, dismiss controls, bounded stacking, and accessible status semantics.
- Added reduced-motion-aware entrance and exit animation for notifications.

## [0.1.1] - 2026-10-24

### Fixed

- Corrected stacked-column pointer hit testing when the responsive SVG is letterboxed inside a wider container.
- Line-chart hover inspection now marks the exact active point with a high-contrast dot and follows the first visible layer consistently.

### Added

- Native `StackedColumnChart` with time windows, exact hover/tap and keyboard inspection, responsive SVG rendering, theme palette overrides, legends, and custom tooltips.
- Configurable stacked-column view-box height for larger, denser dashboard layouts.
- Configurable `hoverPoint` and `hoverPointRadius` options for canvas line charts.

## [0.1.0] - 2026-08-11

### Added

- React 18 hooks for stable callbacks, animation-frame state, visibility, reduced motion, and element measurement.
- Anchored, variable-height chat virtualization with viewport preservation.
- Frame-coalesced quote stores with symbol-level subscriptions.
- Bounded real-time series, interactive canvas charts, and quote timeline hooks.
- Media state, live-edge latency, and decoded-video-frame hooks.
- Interactive demo, TypeScript declarations, ESM and CommonJS builds.

[0.1.0]: https://github.com/Jiupeidun/Zeact/releases/tag/v0.1.0
