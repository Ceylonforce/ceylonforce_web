# Sri Lankan Mask Scroll Animation — Design Specification

**Date:** 2026-11-26  
**Project:** `ceylonforce_web`  
**Status:** Approved Design (Architectural Path)  
**Reference Analysis:** `deathbyscroll.com` (`#heads-scene` mask-splitting scroll choreography)

---

## 1. Overview & Goals

Add a scroll-driven, multi-layered Sri Lankan mask-splitting storytelling section (`MaskScrollScene`) to `ceylonforce_web`, positioned immediately after `ParticleHero` and before `ForceSection` (`#about`).

### Primary Goals
1. **High-Impact Narrative Hook:** Transition visitors from the hero particle dissolve into a dramatic pinned `100svh` stage (`320vh` scroll track) that opens with `"DON'T JUST GET PEOPLE'S ATTENTION..."`, splits a stylized Sri Lankan *Raksha* mask horizontally across three nested paired layers to reveal a central skull and vertical chevrons alongside `"...GET INSIDE THEIR HEADS."`, shifts gold/ivory tones into fiery crimson and amber, holds the split frame cleanly, and unpins smoothly into `ForceSection` (`"ONE SYSTEM."`).
2. **One-File Future Sri Lankan Mask Swappability:** Replacing any mask layer in the future with traditional Sri Lankan masks (*Ves Muhunu* — *Gini Raksha*, *Naga Raksha*, *Mayura Raksha*, *Sanni*, etc.) must require **only** placing a single full, un-sliced centered `.webp`, `.png`, or `.svg` file in `public/masks/` and updating `src/data/maskScene.ts` — with zero manual left/right image slicing or timeline code changes.
3. **Locked 60–120fps Compositor Performance & Low Memory Footprint:** Animate exclusively GPU-composited `transform` and `opacity` properties during scroll, eliminate per-frame SVG `<feColorMatrix>` re-rasterization, scope `will-change` layer promotion strictly to viewport intersection, and fix an existing full-document canvas VRAM allocation in `BackgroundParticles.tsx`.
4. **Zero New NPM Dependencies:** Build strictly on the repository's existing React 19, TypeScript 6, GSAP `^3.15.0` (`ScrollTrigger`), Lenis `^1.3.26`, and Tailwind/CSS token stack.

---

## 2. Page Placement & Existing Codebase Integration

### Mount Point in `src/App.tsx`
`<MaskScrollScene />` mounts inside `<main id="main-content">` directly between `<ParticleHero />` and `<ForceSection />`:

```tsx
<main id="main-content">
  <ParticleHero />
  <MaskScrollScene />
  <ForceSection />
  <Industries />
  <Capabilities />
  <Leadership />
  <Contact />
</main>
```

### Sticky Stage Strategy (Matching `ParticleHero.tsx`)
Rather than using GSAP `pin: true` (which reparents React-owned DOM nodes into imperative `.pin-spacer` divs and risks reconciliation/scrollerProxy friction), `MaskScrollScene` uses the same CSS sticky track pattern already established in `ParticleHero.tsx`:
- Outer container `.cf-mask-outer`: `position: relative; height: 320vh; background: #000; z-index: 1;`
- Inner stage `.cf-mask-sticky`: `position: sticky; top: 0; width: 100%; height: 100svh; overflow: hidden;`
- `ScrollTrigger.create({ trigger: outer, start: 'top top', end: 'bottom bottom', scrub: 1.15, invalidateOnRefresh: true })` reads normalized `self.progress` (`0.0 → 1.0`), seamlessly driven by `useLenis` (`ScrollTrigger.scrollerProxy(document.documentElement, ...)`).

### Existing VRAM & Aspect Fix in `src/components/BackgroundParticles.tsx`
`BackgroundParticles.tsx` currently sets `canvas.height = document.documentElement.scrollHeight` on a `position: fixed; height: 100vh` `<canvas>`, allocating a `~1920 × 8000+` backing store (~60–90 MB VRAM cleared every frame) and vertically squashing particles; adding a `320vh` section would inflate that backing store by another `~3,200px`. As part of integrating `MaskScrollScene`, `BackgroundParticles.tsx` is updated to size `w = window.innerWidth` and `h = window.innerHeight` on `window` `resize`.

---

## 3. Architecture & Component Boundaries

| File | Single Responsibility |
| :--- | :--- |
| `src/data/maskScene.ts` | Declarative TypeScript interfaces, default v1 `maskSceneConfig` (copy, `320vh` height, layer paths, split distances, bevel tints, color-matrix gains), word-splitting helper, and config validator. |
| `src/utils/maskTimeline.ts` | Pure, zero-DOM functions mapping scroll `progress` (`0 → 1`) + `MaskSceneConfig` to deterministic per-layer transforms/opacities (`computeMaskSceneState`), deterministic non-central parallax cross coordinates (`generateCrossField`), and `<feColorMatrix>` matrix string formatting (`formatColorMatrixValues`). |
| `public/masks/*.svg` | Seven self-contained v1 vector assets (`raksha-outer.svg`, `face-inner.svg`, `spirit-muscle.svg`, `skull-core.svg`, `chevrons-top.svg`, `chevrons-bottom.svg` on `800×800` viewBoxes; `cross-mark.svg` on `24×24`). |
| `src/components/MaskScrollScene.tsx` | React component rendering the sticky stage, static SVG `<filter id="cfMaskRedTint">`, parallax crosses, word-masked headings with crimson wipe clones, 2.5D split mask rig, `useReducedMotion` static fallback, `onError` missing-asset resilience, and `gsap.context()` lifecycle cleanup. |
| `src/App.css` | Scoped `.cf-mask-*` layout, typography, clip-path, `.is-active` `will-change` promotion, responsive sizing, and Safari/touch CSS filter fallback rules. |

### Runtime `50/50` Clip-Path Split & 2.5D *Kaduru*-Wood Bevel
For every `SplitLayerConfig` entry:
1. **Single-Image Dual Rendering:** Both halves reference the **same** `layer.src` URL so the browser decodes and stores only one RGBA/SVG texture in memory.
   - Left half wrapper clips to `clip-path: inset(0 49.8% 0 0)`.
   - Right half wrapper clips to `clip-path: inset(0 0 0 49.8%)`.
   - The `0.4%` total center overlap (`49.8%` vs `50.0%`) prevents subpixel hairline gaps on fractional-DPR displays when `splitProgress === 0`.
2. **Automatic 2.5D Carved Inner Bevel:** Inside each half wrapper sits a darkened/tinted silhouette image (`.cf-mask-bevel`) directly behind the front face. At `progress <= 0.18`, its horizontal offset is `0px` (100% occluded behind the front slice). As the halves translate outward, the left half's bevel shifts `+bevelOffsetPx` (`0px → +6px` toward center) and the right half's bevel shifts `-bevelOffsetPx` (`0px → -6px` toward center), creating a carved *Kaduru*-wood / gold lacquer inner cut edge for any mask silhouette automatically.
3. **Zero Inner-Layer Bleed When Closed:** Inner split layers (`face-inner`, `spirit-muscle`) and `skull-core` start at `scale: closedScale` (`0.82` default) and `opacity: 0` throughout `progress ∈ [0.00, 0.18]`, ramping to `opacity: 1, scale: 1.0` over `progress ∈ [0.18, 0.28]` only as the outer seam separates. Irregular or narrower outer masks never leak wider inner layers when closed.

---

## 4. Data Contract & Default v1 Configuration (`src/data/maskScene.ts`)

```ts
export interface SplitLayerConfig {
  id: string
  src: string
  label: string
  zIndex: number
  splitXPercent: number // Outward X translation per half at full split (e.g. 74 => -74% L / +74% R)
  bevelColor: string    // CSS color/tint used for 2.5D inner cut edge
  closedScale: number   // Scale at splitProgress=0 (1 for outer mask, 0.82 for inner layers)
  hideWhenClosed: boolean // false for outer mask, true for inner layers
}

export interface CenterLayerConfig {
  id: string
  src: string
  label: string
  zIndex: number
  closedScale: number
}

export interface ChevronPairConfig {
  topSrc: string
  bottomSrc: string
  zIndex: number
  offsetYPercent: number // Outward Y translation at full reveal (e.g. 54 => -54% top / +54% bottom)
  closedScale: number
}

export interface ColorTintConfig {
  rGain: number
  gGain: number
  bGain: number
}

export interface MaskSceneConfig {
  scrollHeightVh: number
  scrubSeconds: number
  topHeading: string
  bottomHeading: string
  rigAriaLabel: string
  crimsonHex: string
  maxRigScale: number
  maxBevelPx: number
  parallaxLargeCount: number
  parallaxSmallCount: number
  crossSrc: string
  tint: ColorTintConfig
  splitLayers: SplitLayerConfig[]
  centerLayer: CenterLayerConfig
  chevrons: ChevronPairConfig
}

export interface MaskScrollSceneProps {
  config?: MaskSceneConfig
  forceReducedMotion?: boolean
  initialHiddenSrcs?: readonly string[]
}
```

### Pinned v1 Default Values (`maskSceneConfig`)
- `scrollHeightVh`: `320`
- `scrubSeconds`: `1.15`
- `topHeading`: `"DON'T JUST GET PEOPLE'S ATTENTION..."`
- `bottomHeading`: `"...GET INSIDE THEIR HEADS."`
- `rigAriaLabel`: `'Layered traditional Sri Lankan Raksha mask splitting open to reveal inner human, spirit, and skull layers'`
- `crimsonHex`: `'#d91616'`
- `maxRigScale`: `1.36`
- `maxBevelPx`: `6`
- `parallaxLargeCount`: `12`, `parallaxSmallCount`: `12`, `crossSrc`: `'/masks/cross-mark.svg'`
- `tint`: `{ rGain: 1.85, gGain: 0.28, bGain: 0.20 }`
- `splitLayers`:
  1. `id: 'raksha-outer'`, `src: '/masks/raksha-outer.svg'`, `label: 'Traditional Sri Lankan Raksha outer mask'`, `zIndex: 5`, `splitXPercent: 74`, `bevelColor: '#5c260e'`, `closedScale: 1.0`, `hideWhenClosed: false`
  2. `id: 'face-inner'`, `src: '/masks/face-inner.svg'`, `label: 'Inner human face layer'`, `zIndex: 4`, `splitXPercent: 48`, `bevelColor: '#3d1510'`, `closedScale: 0.82`, `hideWhenClosed: true`
  3. `id: 'spirit-muscle'`, `src: '/masks/spirit-muscle.svg'`, `label: 'Inner crimson anatomy spirit layer'`, `zIndex: 3`, `splitXPercent: 25`, `bevelColor: '#290707'`, `closedScale: 0.82`, `hideWhenClosed: true`
- `centerLayer`: `id: 'skull-core'`, `src: '/masks/skull-core.svg'`, `label: 'Center skull core'`, `zIndex: 2`, `closedScale: 0.82`
- `chevrons`: `topSrc: '/masks/chevrons-top.svg'`, `bottomSrc: '/masks/chevrons-bottom.svg'`, `zIndex: 1`, `offsetYPercent: 54`, `closedScale: 0.6`

### Future Raster Mask Asset Guidelines
- Format: Transparent `.webp` (preferred), `.png`, or `.svg`.
- Dimensions: Square `1:1` aspect ratio (`1024×1024px` to `1400×1400px` for raster WebP — `~4–8 MB` decoded RGBA RAM, exceeding `2×` Retina density for the `min(460px, 44vw)` rig).
- Alignment: Center the mask nose/brow bridge vertically along `x = 50%` so the automatic `50/50` clip split bisects symmetrically.

---

## 5. v1 Vector Artwork Specification (`public/masks/*.svg`)

All mask rig SVGs MUST use `viewBox="0 0 800 800"`, `xmlns="http://www.w3.org/2000/svg"`, transparent backgrounds, symmetric alignment around `x = 400`, zero external `<image>` or network font references, and total combined payload `< 40 KB`:

1. **`raksha-outer.svg`:** Stylized Sri Lankan *Gini/Naga Raksha* mask centered at `(400, 400)` — tiered golden-amber and lacquer-crimson flame/cobra crown crest, bold lotus-rimmed *Raksha* eyes, ornamental ear lobes (*thodu*), curved ivory tusks flanking a fierce grin, and dark ink (`#120806`) woodblock-inspired contour lines.
2. **`face-inner.svg`:** Stylized warm bronze/terracotta human face (`#d4956a` / `#9e5f3b` shading, calm focused gaze, crisp dark ink contours) sized cleanly inside the outer mask's silhouette bounds.
3. **`spirit-muscle.svg`:** Stylized crimson/vermilion anatomical muscle & *Yaksha* energy striations (`#b81d24` / `#f04e45` fiber bands with bone-tinted nasal/orbital ridges).
4. **`skull-core.svg`:** High-contrast ivory/bone screaming skull (`#f2ece1` / `#c9bfb0`) centered at `(400, 400)` with a carved `×` emblem on the frontal bone, deep hollow sockets, and wide-open articulated jaw.
5. **`chevrons-top.svg` & `chevrons-bottom.svg`:** Three nested geometric chevrons (`#d91616`, `#f24b4b`, `#ff857a`) pointing upward (centered in upper artboard region) and downward (centered in lower artboard region) respectively.
6. **`cross-mark.svg`:** `viewBox="0 0 24 24"` sharp crimson (`#cc1414`) `+` cross symbol.

---

## 6. Scroll Choreography & Pure Kinematics (`src/utils/maskTimeline.ts`)

Given raw `progress` (any number; non-finite values normalize to `0`, clamped to `o ∈ [0, 1]`):

| Normalized Scroll Window (`o`) | Visual / Kinematic Behavior |
| :--- | :--- |
| **`0.00 → 0.18`** | **Top Headline Reveal:** `topHeadingInProgress` ramps `0 → 1`. Words of `"DON'T JUST GET PEOPLE'S ATTENTION..."` animate from `yPercent: 120, rotation: 10deg, opacity: 0` to `yPercent: 0, rotation: 0deg, opacity: 1` inside `overflow: hidden` word masks. Outer *Raksha* mask rests closed (`splitProgress = 0`, `bevelOffsetPx = 0`, inner layers & chevrons `opacity = 0`). |
| **`0.18 → 0.48`** | **Accordion Mask Split & Core Reveal:** `splitProgress = easeInOutCubic(clamp01((o - 0.18) / 0.30))`. Each `SplitLayerConfig` translates `leftXPercent = -splitXPercent * splitProgress` and `rightXPercent = +splitXPercent * splitProgress`. Over `o ∈ [0.18, 0.28]`, `innerRevealProgress` ramps `0 → 1`, bringing `hideWhenClosed` split layers and `skull-core` from `opacity: 0, scale: closedScale` to `opacity: 1, scale: 1.0`. Over `o ∈ [0.18, 0.36]`, `bevelOffsetPx` ramps `0 → maxBevelPx` (`6px`). Over `o ∈ [0.26, 0.50]`, `chevronProgress` ramps `0 → 1` (`yPercent: 0 → ∓54%`, `scale: 0.6 → 1.0`, `opacity: 0 → 1`). |
| **`0.42 → 0.62`** | **Bottom Headline & Crimson Lacquer Wipe:** Over `o ∈ [0.42, 0.52]`, `bottomHeadingInProgress` ramps `0 → 1`, revealing `"...GET INSIDE THEIR HEADS."` below the rig. Over `o ∈ [0.50, 0.62]`, `crimsonWipeProgress` ramps `0 → 1`, wiping `.cf-mask-word__crimson` on both headings from `clip-path: inset(0 0 100% 0)` to `clip-path: inset(0 0 0% 0)`. |
| **`0.62 → 0.88`** | **Heading Exit, Rig Scale & Crimson/Amber Tint Crossfade:** Over `o ∈ [0.64, 0.76]`, `headingsOutProgress` ramps `0 → 1` (fading both headings out with `y: 0 → -20px`). Over `o ∈ [0.62, 0.88]`, `rigScale` interpolates `1.0 → 1.36` (`easeInOutCubic`) while `tintOpacity` interpolates `0 → 1`, crossfading the static pre-filtered `.cf-mask-img--tinted` layers over the base layers. |
| **`0.88 → 1.00`** | **Dramatic Split Hold & Clean Unpin:** Full 7-slice + chevron composition holds steady at `rigScale = 1.36`, `tintOpacity = 1.0` so the viewer registers the final revealed frame before the sticky container naturally scrolls into `ForceSection`. |
| **`0.00 → 1.00` (Continuous)** | **Background Parallax Crosses:** `.cf-mask-xs--large` translates `y = -220 * o` (`px`) with alternating items rotating `±90deg * o`; `.cf-mask-xs--small` translates `y = -90 * o` (`px`) with alternating items rotating `±160deg * o`. Cross coordinates are generated deterministically outside the central `[30%..70% X, 22%..78% Y]` mask safe-zone. |

---

## 7. GPU & RAM Performance Architecture

1. **Static Pre-Cached `<feColorMatrix>` Crossfade (Zero Per-Frame Filter Mutation):**
   - `<feColorMatrix id="cfMaskRedTintMatrix" type="matrix" values="1.850 0 0 0 0  0 0.280 0 0 0  0 0 0.200 0 0  0 0 0 1 0" />` is rendered once and **never mutated during scroll**.
   - Each slice renders `.cf-mask-img--base` (`opacity: 1`) plus `.cf-mask-img--tinted` (`filter: url('#cfMaskRedTint')`, animated purely via `opacity: tintOpacity`). Because Porter-Duff `source-over` of an opaque filtered copy at opacity $t$ over the unfiltered base yields $(1 - t)C + t(MC)$, visual output matches dynamic matrix interpolation while caching the filtered texture once on the GPU.
   - **Safari / Touch Fallback:** On WebKit/touch viewports (`@supports (-webkit-touch-callout: none)` or `@media (hover: none)`), `.cf-mask-img--tinted` uses GPU-composited `filter: sepia(0.42) saturate(2.8) hue-rotate(-24deg) brightness(1.06)` instead of `url('#cfMaskRedTint')` to avoid WebKit SVG filter repaint overhead.
2. **Viewport-Scoped `will-change` Promotion:**
   - A lightweight companion `ScrollTrigger` (`start: 'top bottom'`, `end: 'bottom top'`) toggles `.is-active` on `.cf-mask-outer`. CSS applies `will-change: transform, opacity` to moving slices **only** under `.cf-mask-outer.is-active`, freeing ~20–30 MB of compositor textures immediately once scrolled off-screen.
3. **Zero Scroll-Tick React Re-Renders:**
   - `ScrollTrigger`'s `onUpdate` writes styles directly to cached DOM refs; React state only updates if an image fires `onError`.

---

## 8. Accessibility, Error Handling & Edge Cases

- **Reduced Motion (`useReducedMotion()`):** When `prefers-reduced-motion: reduce` is active, `MaskScrollScene` renders a non-sticky `min-height: 100svh` section (`height: auto`) with no `ScrollTrigger` scrubbing, displaying the revealed split composition (`splitProgress = 1`, `chevronProgress = 1`, `tintOpacity = 0.35`, `rigScale = 1.0`) and both headlines fully legible at `opacity: 1`.
- **Screen Reader Semantics:** Each `<h2>` carries the full plain-text `aria-label={heading}` while the visual word-mask and crimson-clone `<span>` trees carry `aria-hidden="true"` so assistive technologies announce each headline once cleanly. Decorative slices and crosses use `alt=""` and `aria-hidden="true"`, while a single visually-grouped `role="img"` container on `.cf-mask-rig` announces `config.rigAriaLabel` (`"Layered traditional Sri Lankan Raksha mask splitting open to reveal inner human, spirit, and skull layers"`).
- **SSR & Module-Load Safety:** `gsap.registerPlugin(ScrollTrigger)` executes inside a `typeof window !== 'undefined'` guard so importing `MaskScrollScene.tsx` in Node SSR tests never touches `window` at module evaluation time.
- **Missing Asset Resilience (`onError`):** If a user swaps in a broken or mistyped path in `maskScene.ts`, `onError` records that `src` in component state and omits elements using that `src` (`data-layer-hidden="true"` / unrendered) so no broken-image icons appear and sibling layers continue functioning.
- **Input Sanitizing:** `computeMaskSceneState` clamps `< 0`, `> 1`, `NaN`, and `±Infinity` safely; `splitHeadlineWords` trims and drops empty tokens when headline strings are blank or contain extra whitespace.

---

## 9. Verification & Testing Plan

All tests run via Node 22's built-in test runner (`node --test tests/*.test.ts`) + Vite's `ssrLoadModule` + `react-dom/server` (`renderToStaticMarkup`), requiring **zero new npm packages**:
1. **`tests/maskScene.test.ts`:** Validates default `maskSceneConfig` invariants, `splitHeadlineWords` edge cases, and `validateMaskSceneConfig` error reporting.
2. **`tests/maskTimeline.test.ts`:** Verifies exact phase math across `0.00 → 1.00`, closed-state zero-bleed guarantees (`o <= 0.18`), out-of-range/NaN clamping, deterministic safe-zone cross generation, and `<feColorMatrix>` string formatting.
3. **`tests/maskAssets.test.ts`:** Verifies all 7 `public/masks/*.svg` files exist, have exact `viewBox` attributes, contain no external image/network refs, and stay under the `< 40 KB` total budget.
4. **`tests/maskScrollScene.test.ts`:** Renders `<MaskScrollScene />` via Vite SSR to verify `50/50` `clip-path` attributes (`inset(0 49.8% 0 0)` / `inset(0 0 0 49.8%)`), static `#cfMaskRedTintMatrix`, accessible `aria-label` headings, reduced-motion static output, empty-headline safety, and broken-`src` hiding.
5. **`tests/appIntegration.test.ts` + Static Checks:** Verifies `<ParticleHero /> → <MaskScrollScene /> → <ForceSection />` ordering in `src/App.tsx`, `window.innerHeight` fix in `src/components/BackgroundParticles.tsx`, `npx tsc -b`, and `npm run lint`.
