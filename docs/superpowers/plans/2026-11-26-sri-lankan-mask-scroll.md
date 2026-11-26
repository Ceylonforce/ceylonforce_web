# Sri Lankan Mask Scroll Animation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a scroll-driven, future-swappable Sri Lankan *Raksha* mask-splitting storytelling section (`MaskScrollScene`) between `ParticleHero` and `ForceSection` in `ceylonforce_web` with locked 60–120fps GPU compositor performance.

**Architecture:** A declarative configuration (`src/data/maskScene.ts`) defines single full-frame mask images that `MaskScrollScene.tsx` bisects at runtime via `50/50` CSS `clip-path` (`0.4%` seam overlap) with automatic 2.5D *Kaduru*-wood inner bevel silhouettes and static pre-cached `<feColorMatrix>` tint crossfades. Pure kinematic functions (`src/utils/maskTimeline.ts`) map normalized `ScrollTrigger` progress (`0 → 1` across a `320vh` CSS `sticky` track) directly to DOM refs with zero React scroll re-renders, paired with a `window.innerHeight` VRAM fix in `BackgroundParticles.tsx`.

**Tech Stack:** React `^19.2.8`, TypeScript `~6.0.2`, Vite `^8.3.0`, GSAP `^3.15.0` (`ScrollTrigger`), Lenis `^1.3.26`, Node 22 built-in `node:test` + `react-dom/server` (zero new npm dependencies).

**Spec:** `docs/superpowers/specs/2026-11-26-sri-lankan-mask-scroll-design.md`

## Global Constraints

- Zero new runtime or dev npm dependencies: rely strictly on existing `package.json` packages plus Node 22's built-in `node --test` runner.
- TypeScript `tsconfig.app.json` enforces `"verbatimModuleSyntax": true`, `"allowImportingTsExtensions": true`, `"erasableSyntaxOnly": true`, `"noUnusedLocals": true`, and `"noUnusedParameters": true` — use `import type` for type-only imports and explicit `.ts`/`.tsx` extensions where imported by Node tests.
- All v1 mask rig SVGs under `public/masks/` MUST use `viewBox="0 0 800 800"` (`cross-mark.svg` uses `viewBox="0 0 24 24"`), zero external `<image>` or network font URLs, and `< 40 KB` combined total size.
- Pinned v1 copy: `topHeading = "DON'T JUST GET PEOPLE'S ATTENTION..."`, `bottomHeading = "...GET INSIDE THEIR HEADS."`, `rigAriaLabel = "Layered traditional Sri Lankan Raksha mask splitting open to reveal inner human, spirit, and skull layers"`.
- Never mutate `<feColorMatrix>` attributes per frame during scroll; apply `#cfMaskRedTint` statically and animate `.cf-mask-img--tinted` via `opacity` only (with CSS `filter` fallback on Safari/touch).
- Scope `will-change: transform, opacity` strictly under `.cf-mask-outer.is-active` via `ScrollTrigger` `onToggle`.
- Do NOT run `npm run build` during routine task verification unless explicitly requested by the user; verify with `npm test`, `npx tsc -b`, and `npm run lint`.

## Review Focus

- Out-of-bounds or non-finite scroll progress (`progress < 0`, `progress > 1`, `NaN`, `±Infinity` on elastic overscroll or layout refresh): `computeMaskSceneState` normalizes non-finite inputs to `0` and clamps to `[0, 1]` with zero `NaN` outputs (pinned in Task 2).
- Closed-state seam gap or inner-layer bleed (`progress <= 0.18` when narrower irregular Sri Lankan masks are closed): halves overlap via `inset(0 49.8% 0 0)` / `inset(0 0 0 49.8%)`, `hideWhenClosed` layers + `skull-core` hold `opacity = 0` and `scale = closedScale` (`0.82`), and `bevelOffsetPx = 0` (pinned in Tasks 2 & 4).
- Missing or mistyped future mask image path in `maskScene.ts` (`onError` / `initialHiddenSrcs`): broken `src` omits only elements using that `src` without showing broken-image icons or breaking sibling layers (pinned in Task 4).
- Blank or extra-whitespace headline strings (`""` or `"  ONE   TWO  "`): `splitHeadlineWords` trims and filters empty tokens so zero empty `.cf-mask-word-mask` wrappers render (pinned in Tasks 1 & 4).
- `prefers-reduced-motion: reduce` and fixed-canvas VRAM inflation: reduced motion renders a non-sticky static split showcase without scroll-jacking, and `BackgroundParticles.tsx` sizes its canvas to `window.innerHeight` instead of `document.documentElement.scrollHeight` (pinned in Tasks 4 & 5).

---

## File Structure

- Modify: `package.json` — add `"test": "node --test tests/*.test.ts"` script (and run `npm ci` once if `node_modules/` is missing).
- Create: `src/data/maskScene.ts` — declarative mask scene types, pinned `maskSceneConfig`, `splitHeadlineWords`, and `validateMaskSceneConfig`.
- Create: `src/utils/maskTimeline.ts` — pure phase kinematics (`computeMaskSceneState`), deterministic safe-zone cross generator (`generateCrossField`), and `<feColorMatrix>` formatter (`formatColorMatrixValues`).
- Create: `public/masks/raksha-outer.svg`, `public/masks/face-inner.svg`, `public/masks/spirit-muscle.svg`, `public/masks/skull-core.svg`, `public/masks/chevrons-top.svg`, `public/masks/chevrons-bottom.svg`, `public/masks/cross-mark.svg` — stylized v1 Sri Lankan *Raksha* vector assets.
- Create: `src/components/MaskScrollScene.tsx` — sticky scroll-scrubbed mask-splitting React component.
- Modify: `src/App.css` — scoped `.cf-mask-*` styles, `.is-active` `will-change` promotion, responsive rules, and Safari/touch filter fallback.
- Modify: `src/components/BackgroundParticles.tsx` — clamp fixed canvas backing store height to `window.innerHeight`.
- Modify: `src/App.tsx` — mount `<MaskScrollScene />` between `<ParticleHero />` and `<ForceSection />`.
- Create: `tests/maskScene.test.ts`, `tests/maskTimeline.test.ts`, `tests/maskAssets.test.ts`, `tests/maskScrollScene.test.ts`, `tests/appIntegration.test.ts`.

---

### Task 1: Declarative Mask Scene Config, Word Splitter & Validator

**Files:**
- Modify: `package.json`
- Create: `src/data/maskScene.ts`
- Test: `tests/maskScene.test.ts`

**Interfaces:**
- Consumes: none
- Produces (`src/data/maskScene.ts`):
  - `export interface SplitLayerConfig { id: string; src: string; label: string; zIndex: number; splitXPercent: number; bevelColor: string; closedScale: number; hideWhenClosed: boolean }`
  - `export interface CenterLayerConfig { id: string; src: string; label: string; zIndex: number; closedScale: number }`
  - `export interface ChevronPairConfig { topSrc: string; bottomSrc: string; zIndex: number; offsetYPercent: number; closedScale: number }`
  - `export interface ColorTintConfig { rGain: number; gGain: number; bGain: number }`
  - `export interface MaskSceneConfig { scrollHeightVh: number; scrubSeconds: number; topHeading: string; bottomHeading: string; rigAriaLabel: string; crimsonHex: string; maxRigScale: number; maxBevelPx: number; parallaxLargeCount: number; parallaxSmallCount: number; crossSrc: string; tint: ColorTintConfig; splitLayers: SplitLayerConfig[]; centerLayer: CenterLayerConfig; chevrons: ChevronPairConfig }`
  - `export interface MaskScrollSceneProps { config?: MaskSceneConfig; forceReducedMotion?: boolean; initialHiddenSrcs?: readonly string[] }`
  - `export const maskSceneConfig: MaskSceneConfig`
  - `export function splitHeadlineWords(text: string): string[]`
  - `export function validateMaskSceneConfig(config: MaskSceneConfig): string[]`

- [ ] **Step 1: Ensure workspace dependencies are installed and write the failing test `tests/maskScene.test.ts`**

If `node_modules/` does not exist yet in the clone, run `npm ci` first. Then create `tests/maskScene.test.ts`:

```ts
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  maskSceneConfig,
  splitHeadlineWords,
  validateMaskSceneConfig,
} from '../src/data/maskScene.ts'

test('maskSceneConfig matches pinned v1 Sri Lankan Raksha defaults', () => {
  assert.equal(maskSceneConfig.scrollHeightVh, 320)
  assert.equal(maskSceneConfig.scrubSeconds, 1.15)
  assert.equal(maskSceneConfig.topHeading, "DON'T JUST GET PEOPLE'S ATTENTION...")
  assert.equal(maskSceneConfig.bottomHeading, '...GET INSIDE THEIR HEADS.')
  assert.equal(maskSceneConfig.crimsonHex, '#d91616')
  assert.equal(maskSceneConfig.maxRigScale, 1.36)
  assert.equal(maskSceneConfig.maxBevelPx, 6)
  assert.deepEqual(maskSceneConfig.tint, { rGain: 1.85, gGain: 0.28, bGain: 0.20 })
  assert.deepEqual(
    maskSceneConfig.splitLayers.map((l) => [l.id, l.splitXPercent, l.closedScale, l.hideWhenClosed]),
    [
      ['raksha-outer', 74, 1.0, false],
      ['face-inner', 48, 0.82, true],
      ['spirit-muscle', 25, 0.82, true],
    ],
  )
  assert.deepEqual(validateMaskSceneConfig(maskSceneConfig), [])
})

test('splitHeadlineWords trims extra whitespace and returns empty array for blank copy', () => {
  assert.deepEqual(splitHeadlineWords("  DON'T   JUST  "), ["DON'T", 'JUST'])
  assert.deepEqual(splitHeadlineWords('   '), [])
  assert.deepEqual(splitHeadlineWords(''), [])
})

test('validateMaskSceneConfig reports invalid layer paths, scales, and scroll height', () => {
  const broken = {
    ...maskSceneConfig,
    scrollHeightVh: 80,
    splitLayers: [
      { ...maskSceneConfig.splitLayers[0], src: '', splitXPercent: -10, closedScale: 0 },
    ],
  }
  const errors = validateMaskSceneConfig(broken)
  assert.ok(errors.length >= 3)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/maskScene.test.ts`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `../src/data/maskScene.ts`.

- [ ] **Step 3: Implement `src/data/maskScene.ts` and add `"test"` script in `package.json`**

Add `"test": "node --test tests/*.test.ts"` to `package.json` `scripts`. In `src/data/maskScene.ts`, export the interfaces, `maskSceneConfig` with all exact pinned values from Spec Section 4, `splitHeadlineWords` (`text.trim().split(/\s+/).filter(Boolean)`), and `validateMaskSceneConfig` checking: `scrollHeightVh >= 120`, non-empty `splitLayers`, unique non-empty `id` and `src` across layers, `splitXPercent > 0`, and `closedScale > 0 && closedScale <= 1`.

- [ ] **Step 4: Run test and TypeScript check to verify they pass**

Run: `npm test && npx tsc -b`
Expected: PASS (`3` passing tests in `tests/maskScene.test.ts`, `0` TypeScript errors).

- [ ] **Step 5: Commit**

```bash
git add package.json src/data/maskScene.ts tests/maskScene.test.ts
git commit -m "feat(mask): add declarative Sri Lankan mask scene config and validator"
```

---

### Task 2: Pure Scroll-Phase Kinematics & Deterministic Cross Field

**Files:**
- Create: `src/utils/maskTimeline.ts`
- Test: `tests/maskTimeline.test.ts`

**Interfaces:**
- Consumes: `type MaskSceneConfig`, `type ColorTintConfig` from `src/data/maskScene.ts`
- Produces (`src/utils/maskTimeline.ts`):
  - `export interface ComputedSplitLayerState { id: string; leftXPercent: number; rightXPercent: number; leftBevelPx: number; rightBevelPx: number; scale: number; opacity: number }`
  - `export interface MaskSceneFrameState { clampedProgress: number; topHeadingInProgress: number; splitProgress: number; innerRevealProgress: number; chevronProgress: number; chevronTopYPercent: number; chevronBottomYPercent: number; chevronScale: number; chevronOpacity: number; centerScale: number; centerOpacity: number; bottomHeadingInProgress: number; crimsonWipeProgress: number; headingsOutProgress: number; tintOpacity: number; rigScale: number; bevelOffsetPx: number; parallaxLargeY: number; parallaxSmallY: number; layers: ComputedSplitLayerState[] }`
  - `export interface CrossFieldItem { id: string; layer: 'large' | 'small'; xPercent: number; yPercent: number; maxRotationDeg: number }`
  - `export function clamp01(value: number): number`
  - `export function easeInOutCubic(t: number): number`
  - `export function computeMaskSceneState(progress: number, config: MaskSceneConfig): MaskSceneFrameState`
  - `export function generateCrossField(largeCount: number, smallCount: number): CrossFieldItem[]`
  - `export function formatColorMatrixValues(tint: ColorTintConfig): string`

- [ ] **Step 1: Write the failing test `tests/maskTimeline.test.ts`**

```ts
import test from 'node:test'
import assert from 'node:assert/strict'
import { maskSceneConfig } from '../src/data/maskScene.ts'
import {
  computeMaskSceneState,
  formatColorMatrixValues,
  generateCrossField,
} from '../src/utils/maskTimeline.ts'

test('closed phase (o <= 0.18) keeps outer mask closed and inner/bevel layers strictly hidden', () => {
  for (const p of [0, 0.09, 0.18]) {
    const s = computeMaskSceneState(p, maskSceneConfig)
    assert.equal(s.splitProgress, 0)
    assert.equal(s.bevelOffsetPx, 0)
    assert.equal(s.centerOpacity, 0)
    assert.equal(s.chevronOpacity, 0)
    assert.equal(s.layers[0].opacity, 1)
    assert.equal(s.layers[0].leftXPercent, 0)
    assert.equal(s.layers[1].opacity, 0)
    assert.equal(s.layers[1].scale, 0.82)
    assert.equal(s.layers[2].opacity, 0)
  }
})

test('full split, crimson wipe, and end hold reach exact spec targets', () => {
  const mid = computeMaskSceneState(0.48, maskSceneConfig)
  assert.equal(mid.splitProgress, 1)
  assert.equal(mid.layers[0].leftXPercent, -74)
  assert.equal(mid.layers[0].rightXPercent, 74)
  assert.equal(mid.layers[1].rightXPercent, 48)
  assert.equal(mid.layers[2].leftXPercent, -25)
  assert.equal(mid.layers[0].leftBevelPx, 6)
  assert.equal(mid.layers[0].rightBevelPx, -6)
  assert.equal(mid.centerOpacity, 1)
  assert.equal(mid.centerScale, 1)

  const wiped = computeMaskSceneState(0.62, maskSceneConfig)
  assert.equal(wiped.crimsonWipeProgress, 1)
  assert.equal(wiped.tintOpacity, 0)
  assert.equal(wiped.rigScale, 1)

  for (const endP of [0.88, 1.0]) {
    const end = computeMaskSceneState(endP, maskSceneConfig)
    assert.equal(end.tintOpacity, 1)
    assert.equal(end.rigScale, 1.36)
    assert.equal(end.headingsOutProgress, 1)
    assert.equal(end.chevronTopYPercent, -54)
    assert.equal(end.chevronBottomYPercent, 54)
  }
})

test('out-of-bounds and non-finite scroll progress clamp safely without NaN', () => {
  const neg = computeMaskSceneState(-0.4, maskSceneConfig)
  const over = computeMaskSceneState(2.5, maskSceneConfig)
  const nanState = computeMaskSceneState(Number.NaN, maskSceneConfig)
  const infState = computeMaskSceneState(Number.POSITIVE_INFINITY, maskSceneConfig)
  assert.equal(neg.clampedProgress, 0)
  assert.equal(over.clampedProgress, 1)
  assert.equal(nanState.clampedProgress, 0)
  assert.equal(infState.clampedProgress, 0)
  assert.ok(Number.isFinite(nanState.rigScale))
})

test('generateCrossField is deterministic and avoids central [30..70, 22..78] mask safe-zone', () => {
  const a = generateCrossField(12, 12)
  const b = generateCrossField(12, 12)
  assert.deepEqual(a, b)
  assert.equal(a.length, 24)
  for (const item of a) {
    const insideCenter =
      item.xPercent > 30 && item.xPercent < 70 && item.yPercent > 22 && item.yPercent < 78
    assert.equal(insideCenter, false, `Cross ${item.id} landed inside mask safe-zone`)
  }
})

test('formatColorMatrixValues formats exact 20-float sRGB diagonal matrix', () => {
  assert.equal(
    formatColorMatrixValues({ rGain: 1.85, gGain: 0.28, bGain: 0.2 }),
    '1.850 0 0 0 0  0 0.280 0 0 0  0 0 0.200 0 0  0 0 0 1 0',
  )
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/maskTimeline.test.ts`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `../src/utils/maskTimeline.ts`.

- [ ] **Step 3: Implement `src/utils/maskTimeline.ts`**

Implement pure functions matching Spec Section 6 windows (`[0.00, 0.18]` top heading, `[0.18, 0.48]` eased split, `[0.18, 0.28]` inner reveal, `[0.18, 0.36]` bevel extrusion, `[0.26, 0.50]` chevrons, `[0.42, 0.52]` bottom heading, `[0.50, 0.62]` crimson wipe, `[0.64, 0.76]` headings out, `[0.62, 0.88]` eased `rigScale` + `tintOpacity` holding through `1.00`). Normalize `!Number.isFinite(progress)` to `0` before clamping `[0, 1]`. For `generateCrossField`, iterate a deterministic Halton `(base 2, base 3)` sequence mapped to `[6, 94]`% X and `[8, 92]`% Y, skipping candidates inside `(30, 70) × (22, 78)`, assigning alternating `±90` deg to `'large'` and `±160` deg to `'small'`.

- [ ] **Step 4: Run tests and TypeScript check to verify they pass**

Run: `npm test && npx tsc -b`
Expected: PASS (`8` total tests passing, `0` TypeScript errors).

- [ ] **Step 5: Commit**

```bash
git add src/utils/maskTimeline.ts tests/maskTimeline.test.ts
git commit -m "feat(mask): implement pure scroll kinematics and safe-zone cross field"
```

---

### Task 3: Stylized v1 Sri Lankan *Raksha* Vector SVG Suite

**Files:**
- Create: `public/masks/raksha-outer.svg`
- Create: `public/masks/face-inner.svg`
- Create: `public/masks/spirit-muscle.svg`
- Create: `public/masks/skull-core.svg`
- Create: `public/masks/chevrons-top.svg`
- Create: `public/masks/chevrons-bottom.svg`
- Create: `public/masks/cross-mark.svg`
- Test: `tests/maskAssets.test.ts`

**Interfaces:**
- Consumes: `maskSceneConfig` from `src/data/maskScene.ts`
- Produces: Static vector files served from `/masks/*.svg` matching `maskSceneConfig` paths.

- [ ] **Step 1: Write the failing test `tests/maskAssets.test.ts`**

```ts
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { maskSceneConfig } from '../src/data/maskScene.ts'

const PUBLIC_DIR = path.resolve(import.meta.dirname, '../public')

test('all v1 Sri Lankan mask SVGs exist, match viewBox contract, and stay under 40KB total', () => {
  const rigUrls = [
    ...maskSceneConfig.splitLayers.map((l) => l.src),
    maskSceneConfig.centerLayer.src,
    maskSceneConfig.chevrons.topSrc,
    maskSceneConfig.chevrons.bottomSrc,
  ]
  let totalBytes = 0

  for (const url of rigUrls) {
    const filePath = path.join(PUBLIC_DIR, url)
    assert.equal(fs.existsSync(filePath), true, `Missing asset: ${url}`)
    const raw = fs.readFileSync(filePath, 'utf8')
    totalBytes += Buffer.byteLength(raw, 'utf8')
    assert.match(raw, /<svg[^>]*viewBox="0 0 800 800"/)
    assert.doesNotMatch(raw, /<image\b|https?:\/\//i)
    assert.match(raw, /<(path|polygon|circle|ellipse)\b/)
  }

  const crossPath = path.join(PUBLIC_DIR, maskSceneConfig.crossSrc)
  assert.equal(fs.existsSync(crossPath), true)
  const crossRaw = fs.readFileSync(crossPath, 'utf8')
  totalBytes += Buffer.byteLength(crossRaw, 'utf8')
  assert.match(crossRaw, /<svg[^>]*viewBox="0 0 24 24"/)
  assert.ok(totalBytes < 40_960, `Total SVG size ${totalBytes}B exceeds 40KB budget`)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/maskAssets.test.ts`
Expected: FAIL (`Missing asset: /masks/raksha-outer.svg`).

- [ ] **Step 3: Author the 7 vector SVG files in `public/masks/`**

Create all 7 SVGs centered symmetrically around `x = 400` (`viewBox="0 0 800 800"`, transparent background) per Spec Section 5:
1. `public/masks/raksha-outer.svg`: Ornate Sri Lankan *Gini/Naga Raksha* mask — tiered golden-amber (`#f0b429` / `#d97706`) and crimson (`#c81e1e`) flame/cobra hood crown, lotus-rimmed bulging eyes, *thodu* ear discs, curved ivory tusks (`#faf5e8`), and dark lacquer contours (`#120806`), occupying roughly `x ∈ [150, 650], y ∈ [90, 710]`.
2. `public/masks/face-inner.svg`: Warm terracotta/bronze stylized human face (`#d4956a` / `#9e5f3b`), calm eyes, nose bridge on `x = 400`, occupying `x ∈ [220, 580], y ∈ [170, 650]`.
3. `public/masks/spirit-muscle.svg`: Crimson anatomical muscle & *Yaksha* energy fiber bands (`#b81d24` / `#f04e45` with bone brow/nasal highlights), occupying `x ∈ [235, 565], y ∈ [185, 640]`.
4. `public/masks/skull-core.svg`: Ivory/bone screaming skull (`#f2ece1` / `#c9bfb0`) centered on `x = 400` with carved frontal `×` mark, deep dark eye/nasal cavities, and wide-open jaw (`x ∈ [260, 540], y ∈ [200, 630]`).
5. `public/masks/chevrons-top.svg` & `public/masks/chevrons-bottom.svg`: Three nested crisp chevrons (`#d91616`, `#f24b4b`, `#ff857a`) pointing up (`y ∈ [130, 300]`) and down (`y ∈ [500, 670]`).
6. `public/masks/cross-mark.svg`: `viewBox="0 0 24 24"` sharp `#cc1414` `+` cross (`stroke-width` or filled crisp bars).

- [ ] **Step 4: Run tests to verify asset contract passes**

Run: `npm test`
Expected: PASS (`9` total tests passing).

- [ ] **Step 5: Commit**

```bash
git add public/masks/*.svg tests/maskAssets.test.ts
git commit -m "feat(mask): add v1 stylized Sri Lankan Raksha vector SVG suite"
```

---

### Task 4: `MaskScrollScene` Component & Scoped Styles

**Files:**
- Create: `src/components/MaskScrollScene.tsx`
- Modify: `src/App.css`
- Test: `tests/maskScrollScene.test.ts`

**Interfaces:**
- Consumes:
  - `maskSceneConfig`, `splitHeadlineWords`, `type MaskScrollSceneProps` from `src/data/maskScene.ts`
  - `computeMaskSceneState`, `formatColorMatrixValues`, `generateCrossField` from `src/utils/maskTimeline.ts`
  - `useReducedMotion` from `src/hooks/useReducedMotion.ts`
- Produces:
  - `export default function MaskScrollScene(props?: MaskScrollSceneProps): React.JSX.Element` in `src/components/MaskScrollScene.tsx`

- [ ] **Step 1: Write the failing SSR component test `tests/maskScrollScene.test.ts`**

```ts
import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { maskSceneConfig } from '../src/data/maskScene.ts'

async function renderMaskScene(props: Record<string, unknown> = {}): Promise<string> {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })
  try {
    const mod = await vite.ssrLoadModule('/src/components/MaskScrollScene.tsx')
    const MaskScrollScene = mod.default
    return renderToStaticMarkup(React.createElement(MaskScrollScene, props))
  } finally {
    await vite.close()
  }
}

test('renders 50/50 clip-path halves, static feColorMatrix, and accessible headings', async () => {
  const html = await renderMaskScene()
  assert.match(html, /id="cfMaskRedTintMatrix"/)
  assert.match(html, /1\.850 0 0 0 0  0 0\.280 0 0 0  0 0 0\.200 0 0  0 0 0 1 0/)
  assert.match(html, /inset\(0 49\.8% 0 0\)/)
  assert.match(html, /inset\(0 0 0 49\.8%\)/)
  assert.match(html, /aria-label="DON(?:'|&#x27;|&#39;)T JUST GET PEOPLE(?:'|&#x27;|&#39;)S ATTENTION\.\.\."/)
  assert.match(html, /aria-label="\.\.\.GET INSIDE THEIR HEADS\."/)
  assert.match(html, /role="img"[^>]*aria-label="Layered traditional Sri Lankan Raksha mask/)
  assert.match(html, /height:320vh/)
})

test('forceReducedMotion renders static split showcase without 320vh sticky scroll lock', async () => {
  const html = await renderMaskScene({ forceReducedMotion: true })
  assert.match(html, /data-reduced-motion="true"/)
  assert.doesNotMatch(html, /height:320vh/)
})

test('omits broken layer images cleanly and handles empty headline copy without empty masks', async () => {
  const customConfig = {
    ...maskSceneConfig,
    topHeading: '   ',
    bottomHeading: '',
  }
  const html = await renderMaskScene({
    config: customConfig,
    initialHiddenSrcs: ['/masks/face-inner.svg'],
  })
  assert.doesNotMatch(html, /\/masks\/face-inner\.svg/)
  assert.match(html, /\/masks\/raksha-outer\.svg/)
  assert.doesNotMatch(html, /cf-mask-word-mask/)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/maskScrollScene.test.ts`
Expected: FAIL (`Failed to load url /src/components/MaskScrollScene.tsx`).

- [ ] **Step 3: Implement `src/components/MaskScrollScene.tsx` and append `.cf-mask-*` styles in `src/App.css`**

In `src/components/MaskScrollScene.tsx`:
- Guard plugin registration at module load: `if (typeof window !== 'undefined') { gsap.registerPlugin(ScrollTrigger) }`.
- Resolve `const reduced = forceReducedMotion ?? reducedFromHook`, `const [hiddenSrcs, setHiddenSrcs] = useState<ReadonlySet<string>>(() => new Set(initialHiddenSrcs ?? []))`, and `onImgError(src)` adding failed `src` to `hiddenSrcs`.
- Compute initial frame state via `computeMaskSceneState(reduced ? 0.58 : 0, config)` (for `reduced === true`, override `tintOpacity = 0.35`, `rigScale = 1`, `headingsOutProgress = 0` so both headlines and the full split are visible statically).
- Render `<section ref={outerRef} className={...} data-reduced-motion={reduced ? 'true' : 'false'} style={reduced ? undefined : { height: `${config.scrollHeightVh}vh` }}>`:
  - Inline `<svg width="0" height="0" aria-hidden="true">` with `<filter id="cfMaskRedTint" colorInterpolationFilters="sRGB"><feColorMatrix id="cfMaskRedTintMatrix" type="matrix" values={formatColorMatrixValues(config.tint)} /></filter>`.
  - Inner `.cf-mask-sticky` (or `.cf-mask-static` when `reduced`):
    - Two `.cf-mask-xs` layers (`large`, `small`) mapping `generateCrossField(config.parallaxLargeCount, config.parallaxSmallCount)` (skipped if `hiddenSrcs.has(config.crossSrc)`).
    - Top and bottom `<h2>` headings (`aria-label={heading}`, omitted if `words.length === 0`) rendering `.cf-mask-word-mask[aria-hidden="true"] > .cf-mask-word > (.cf-mask-word__base + .cf-mask-word__crimson)`.
    - `.cf-mask-rig[role="img"][aria-label={config.rigAriaLabel}]` containing:
      - Top/bottom chevrons (`zIndex: config.chevrons.zIndex`), each wrapping `.cf-mask-img--base` + `.cf-mask-img--tinted`.
      - Center skull (`zIndex: config.centerLayer.zIndex`), wrapping `.cf-mask-img--base` + `.cf-mask-img--tinted`.
      - Each `SplitLayerConfig` (skipped if `hiddenSrcs.has(layer.src)`): Left half (`style={{ clipPath: 'inset(0 49.8% 0 0)', zIndex: layer.zIndex }}`) and Right half (`style={{ clipPath: 'inset(0 0 0 49.8%)', zIndex: layer.zIndex }}`), each containing `.cf-mask-bevel` (`style={{ '--bevel-color': layer.bevelColor } as React.CSSProperties}`), `.cf-mask-img--base`, and `.cf-mask-img--tinted` (`alt=""`, `aria-hidden="true"`, `decoding="async"`, `draggable={false}`, `onError={() => onImgError(layer.src)}`).
- In `useEffect` (skipped when `reduced` is `true`), wrap two `ScrollTrigger.create` calls in `gsap.context()`:
  1. `start: 'top bottom', end: 'bottom top', onToggle: (self) => outer.classList.toggle('is-active', self.isActive)`.
  2. `start: 'top top', end: 'bottom bottom', scrub: config.scrubSeconds, invalidateOnRefresh: true, onUpdate: (self) => applyFrameState(computeMaskSceneState(self.progress, config))` writing `transform`, `opacity`, and `clipPath` directly to cached element refs.

In `src/App.css`, append `.cf-mask-*` styles:
- `.cf-mask-outer` (`position: relative; background: #000; z-index: 1;`), `.cf-mask-sticky` (`position: sticky; top: 0; height: 100svh; width: 100%; overflow: hidden; display: grid; place-items: center;`), `.cf-mask-static` (`min-height: 100svh; padding: 120px var(--page-x); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px;`).
- Scoped GPU layer promotion: `.cf-mask-outer.is-active .cf-mask-rig, .cf-mask-outer.is-active .cf-mask-half, .cf-mask-outer.is-active .cf-mask-img--tinted, .cf-mask-outer.is-active .cf-mask-word { will-change: transform, opacity; }`.
- `.cf-mask-rig` (`width: min(460px, 44vw); aspect-ratio: 1 / 1; position: relative;` and `width: min(320px, 78vw)` under `@media (max-width: 768px)`), `.cf-mask-bevel` (`filter: brightness(0.32) sepia(0.85) saturate(2.2);`), `.cf-mask-img--tinted` (`filter: url('#cfMaskRedTint');` with `@media (hover: none)` and `@supports (-webkit-touch-callout: none)` fallback `filter: sepia(0.42) saturate(2.8) hue-rotate(-24deg) brightness(1.06);`).
- Bold uppercase display headings matching CeylonForce's typography (`font-weight: 800; letter-spacing: -0.05em; font-size: clamp(1.75rem, 4.2vw, 3.8rem); text-shadow: 0 0 24px rgba(217, 22, 22, 0.55);`).

- [ ] **Step 4: Run tests, TypeScript check, and linter**

Run: `npm test && npx tsc -b && npm run lint`
Expected: PASS (`12` total tests passing, `0` TypeScript errors, `0` lint errors).

- [ ] **Step 5: Commit**

```bash
git add src/components/MaskScrollScene.tsx src/App.css tests/maskScrollScene.test.ts
git commit -m "feat(mask): build MaskScrollScene component with GPU-safe tint crossfade"
```

---

### Task 5: App Page Integration & `BackgroundParticles` VRAM Fix

**Files:**
- Modify: `src/App.tsx:6-39`
- Modify: `src/components/BackgroundParticles.tsx:56-70,117-121`
- Test: `tests/appIntegration.test.ts`

**Interfaces:**
- Consumes: `MaskScrollScene` from `src/components/MaskScrollScene.tsx`
- Produces: Integrated home page section flow (`ParticleHero → MaskScrollScene → ForceSection`) and viewport-bounded `BackgroundParticles` backing store.

- [ ] **Step 1: Write the failing integration test `tests/appIntegration.test.ts`**

```ts
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const SRC_DIR = path.resolve(import.meta.dirname, '../src')

test('App.tsx mounts MaskScrollScene immediately between ParticleHero and ForceSection', () => {
  const appSource = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8')
  const heroIdx = appSource.indexOf('<ParticleHero')
  const maskIdx = appSource.indexOf('<MaskScrollScene')
  const forceIdx = appSource.indexOf('<ForceSection')
  assert.ok(heroIdx !== -1 && maskIdx !== -1 && forceIdx !== -1, 'Missing expected sections in App.tsx')
  assert.ok(heroIdx < maskIdx && maskIdx < forceIdx, 'MaskScrollScene must sit between ParticleHero and ForceSection')
})

test('BackgroundParticles.tsx sizes fixed canvas to window.innerHeight instead of scrollHeight', () => {
  const bgSource = fs.readFileSync(path.join(SRC_DIR, 'components/BackgroundParticles.tsx'), 'utf8')
  assert.doesNotMatch(bgSource, /scrollHeight/)
  assert.match(bgSource, /window\.innerHeight/)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/appIntegration.test.ts`
Expected: FAIL (`MaskScrollScene` not in `App.tsx`, `scrollHeight` still present in `BackgroundParticles.tsx`).

- [ ] **Step 3: Update `src/App.tsx` and `src/components/BackgroundParticles.tsx`**

1. In `src/App.tsx`, import `MaskScrollScene` from `'./components/MaskScrollScene'` and render `<MaskScrollScene />` directly between `<ParticleHero />` and `<ForceSection />`.
2. In `src/components/BackgroundParticles.tsx`, replace `h = document.documentElement.scrollHeight` with `h = window.innerHeight`, and replace `const ro = new ResizeObserver(resize); ro.observe(document.documentElement)` + `ro.disconnect()` with `window.addEventListener('resize', resize, { passive: true })` + `window.removeEventListener('resize', resize)` on cleanup.

- [ ] **Step 4: Run full test, TypeScript, and lint verification**

Run: `npm test && npx tsc -b && npm run lint`
Expected: PASS (`14` passing tests across 5 test files, `0` TypeScript errors, `0` oxlint errors).

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/BackgroundParticles.tsx tests/appIntegration.test.ts
git commit -m "feat(mask): mount MaskScrollScene after hero and clamp BackgroundParticles VRAM"
```
