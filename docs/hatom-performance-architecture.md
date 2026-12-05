# Hatom.com Performance & Rendering Architecture Blueprint

> **Reference Target:** `https://www.hatom.com/`  
> **Purpose:** Mandatory engineering reference & performance checklist for building **CeylonForce** with zero-lag scrolling, fast initial rendering, high visual quality, and smooth frame rates on low-end & mobile devices.

---

## 1. Tech Stack & Delivery Baseline (Observed on Hatom)

| Layer | Implementation Observed | Key Takeaway for CeylonForce |
| :--- | :--- | :--- |
| **Framework & Hosting** | Nuxt 3 (Vue 3) on Vercel Edge CDN | Use edge CDN with **Brotli (`br`)** compression on JS, CSS, JSON, GLB, and WASM. |
| **3D Engine** | Three.js `r165` (`EffectComposer`, custom `Bloom`, `DRACOLoader`, `KTX2Loader`, `InstancedMesh`) | Keep 3D in a single `<canvas>` with `powerPreference: "high-performance"` and `antialias: false` on the main pass. |
| **Scroll & Animation** | **Lenis** + **GSAP `3.12.5`** + **Lottie** (inline SVG) | Drive scroll, UI timelines, and WebGL updates from **one single `gsap.ticker` loop**. |
| **GPU Benchmarking** | `detect-gpu@5.0.38` (`DeviceHelper.checkGpu()`) | Benchmark actual GPU tier (`0–3`) at startup instead of guessing capability by viewport width. |
| **Audio** | `howler.js` audio sprites (SFX) + lazy `.mp3` themes | Pack short UI SFX into a single audio sprite; set `preload: false` on background music. |
| **Fonts** | `.woff2` + `.woff` with `font-display: swap` | Always use `font-display: swap` so text renders immediately without blocking paint. |
| **DOM Footprint** | ~130 nodes (preloader) / ~202 nodes (home) | Keep DOM shallow and light; isolate heavy visuals inside `<canvas>` to minimize layout/reflow cost. |

---

## 2. Eliminating Lag & First-Scroll Stutter

### 2.1 Pre-Entry Shader Warm-Up (`compileScene()`)
WebGL shader compilation during the first scroll causes noticeable frame freezes. Hatom eliminates this behind the preloader:
1. Traverse the entire 3D scene before dismissing the loader.
2. Temporarily force `visible = true` and `frustumCulled = false` on all scene objects.
3. Render a warm-up frame through `EffectComposer` and offscreen render targets (e.g., `menuUi`).
4. Restore each object's original `visible` and `frustumCulled` flags, then clear the renderer.

### 2.2 Single Unified Ticker Loop & Smoothed Scroll Coupling
- **One Loop:** `gsap.ticker` drives `Lenis.raf()`, GSAP timelines, cursor rendering, and the main WebGL `_tick()`. Never run competing `requestAnimationFrame` loops.
- **Scroll-to-3D Lerp:** Raw Lenis scroll progress is smoothed into the glTF `AnimationMixer` via a per-frame lerp (`easeProgress += (target - easeProgress) * 0.04`), preventing choppy wheel steps or touch inertia from causing jittery camera/morph jumps.
- **Lenis Container Setup:**
  - Lock `html, body` (`height: calc(var(--vh, 1vh) * 100); overflow: hidden;`) while a fixed `.lenis-scroll-container` scrolls through `100vh` spacer sections (`pointer-events: none; user-select: none;`).
  - Disable iframe pointer events during active scroll (`.lenis.lenis-scrolling iframe { pointer-events: none; }`).
  - Keep Lenis active on touch with tuned inertia (`syncTouch: true`, `syncTouchLerp: 0.075`, `touchInertiaMultiplier: 35`).

### 2.3 Targeted `will-change` & Cleanup
- Apply `will-change` **only** to actively animating properties (`transform`, `opacity`, `stroke-dashoffset`, `stroke-dasharray`, `box-shadow,opacity`).
- Explicitly clear `element.style.willChange = ""` as soon as GSAP transitions finish so GPU compositor layers aren't held permanently.

---

## 3. High Visual Quality with Minimal GPU Cost

### 3.1 Zero Runtime PBR Materials
- Hatom uses **0 `MeshStandardMaterial` and 0 `MeshPhysicalMaterial`** instances.
- Instead, it uses **72 custom shaders** (`36 ShaderMaterial` + `36 RawShaderMaterial` + `SpriteMaterial`) combining:
  - **Baked Ambient Occlusion** (e.g., `egg/ao.png`)
  - **Normal maps & Matcap / Environment map lookups** (`env-map.jpg`, `crystal-env-map.jpg`)
  - **MSDF Bitmap Font Atlas** (`OCMikolaDemo-Regular.png` + `.json`) for crisp 3D typography without heavy text geometry.

### 3.2 Real-Time Light Elimination & Instancing
- **No Dynamic `PointLight` Loops:** In the City scene (`BUILDING_LIGHTS`), the loader traverses the glTF, **disables all real Three.js `PointLight`s** (`light.visible = false`), and bakes their positions once into a single `InstancedMesh` of billboarded glow sprites (`setMatrixAt`).
- **Static Mesh Merging:** Repeated 3D crystals are merged into a single `InstancedMesh`, original meshes are hidden (`visible = false`), and transforms are baked once (`setMatrixAt`) without per-frame matrix updates.

### 3.3 Quarter-Resolution Offscreen Render Targets
- **Water Planar Reflection:**
  - Renders at **`0.25x` viewport resolution** (**1/16th** of screen pixels).
  - Temporarily sets `renderer.xr.enabled = false` and `renderer.shadowMap.autoUpdate = false` during the reflection pass.
  - Only renders meshes explicitly tagged `userData.forceRenderReflection === true`.
  - Early-returns completely when `uZoom > 0.99` or when viewing a white inner page with the menu closed.
- **Cascading Bloom Pass:**
  - Bright-pass starts at **`0.25x` resolution** (`resolutionScale: 0.25`) followed by a cascading half-res separable horizontal/vertical blur chain (`Math.round(size / 2)`).
- **Shared Transmission Target:**
  - Uses one offscreen `WebGLRenderTarget` (`generateMipmaps: false`) with accumulation ping-pong buffering shared across multiple 3D components.

---

## 4. Mobile & Low-End Device Adaptations (Mandatory Rules)

Hatom adapts at runtime using `detect-gpu` (`DeviceHelper.gpu.tier`) and touch capability (`'ontouchstart' in document.documentElement`):

| Optimization | Condition | Behavior |
| :--- | :--- | :--- |
| **DPR Cap (Standard/High)** | `gpu.tier > 1` | Clamp `devicePixelRatio` to **`1.4x`** max (never `2x` or `3x`, cutting mobile fragment shading by up to ~78%). |
| **DPR Cap (Low-End)** | `gpu.tier <= 1` | Clamp `devicePixelRatio` to **`1.0x`** max. |
| **2D Canvas DPR Cap** | All devices | Clamp 2D sprite canvases to `Math.min(2, window.devicePixelRatio)` with `imageSmoothingEnabled = false`. |
| **Bloom Post-Processing** | `gpu.tier <= 1` (or white inner page) | **Disabled completely.** |
| **Planar Reflections** | `gpu.tier <= 0` | **Disabled completely.** |
| **Terrain / Extra Layers** | `gpu.tier <= 0` | Hidden (`visible = false`). |
| **Custom WebGL Cursor & Hover FX** | `isTouch === true` | **Not mounted**; hover GSAP/Lottie/audio micro-interactions disabled. |
| **Pre-Queue Asset Swapping** | `mobile`, `lowTier`, `mobile_or_lowTier` | `Preloader._updateFallbacks()` swaps heavy resources for lighter variants *before* queueing downloads. |
| **CSS Responsive HUD** | `@media (max-width: 600px)` | Simplifies HUD labels/controls (e.g., hiding `.soundButton_text`). |

---

## 5. Scene Culling, Asset Loading & Memory Lifecycle

### 5.1 Per-Chapter Visibility Culling
Never let off-screen 3D chapters burn vertex/fragment work:
- **Chapter Scale/Progress Gates:** Toggle `visible = false` on entire chapter groups (`City`, `Planets`, `Griffin`) when their scroll-driven scale drops below threshold (`<= 0.002` or `<= 0.01`).
- **Transition-Only Particles & Flares:** Set `visible = true` on `InstancedMesh` shatter particles and flare meshes **only** inside their active transition window (`0.001 < progress < 0.999`).
- **Viewport-Aware Video Playback:**
  - Defer 3D video texture `.play()` until the user scrolls to that section (`home.section > 2`).
  - Use `IntersectionObserver` on DOM `<video>` elements to `pause()` and reset `currentTime = 0` when scrolled out of view.
  - Defer inner-page `<img>` `src` assignment until section reveal.

### 5.2 Asset Compression & Bounded Worker Pools
- **Single Draco `.glb` + Compact Textures:** Pack primary geometry into one Draco-compressed `.glb` (`draco_decoder.wasm`) and keep textures compact (Hatom uses 24 `.jpg`/`.png` textures totaling ~2.51 MiB + `KTX2Loader` / `basis_transcoder.wasm` support).
- **Worker Concurrency Caps:** Cap simultaneous decoders (`_gltfWorkerLimit = 2`, `_ktxWorkerLimit = 2`) so WASM decompression does not freeze low-end mobile CPUs.
- **Preloading & Streaming:**
  - Use `<link rel="modulepreload">` for core JS chunks and `preload` (`as="fetch"`) for route payload JSON.
  - Stream `<video>` and `.mp3` assets via HTTP `206` range requests; defer background audio (`preload: false`) until after the preloader dismisses.

### 5.3 Tab Pausing & Explicit Memory Disposal
- **Visibility Pausing:** Listen to `visibilitychange`. When `document.hidden` is true, stop `THREE.Clock`, set `_isActive = false` (halting `_update()` and `_render()`), and mute audio.
- **Manual `renderer.info` Reset:** Set `renderer.info.autoReset = false` and call `renderer.info.reset()` once at the end of `_tick()`.
- **Strict `dispose()` on Unmount:** Traverse scene resources on route unmount and explicitly call:
  - `geometry.dispose()`
  - `texture.dispose()` for every texture property on every material
  - `material.dispose()`
  - Null out `ktx2` mipmaps and set secondary canvas `width = 1; height = 1` before `renderer.dispose()`.

---

## 6. CeylonForce Implementation Checklist

- [ ] Integrate `detect-gpu` (or equivalent GPU tiering) + DPR clamping (`1.0x` low-tier / `1.4x` max)
- [ ] Single `gsap.ticker` loop driving Lenis + GSAP + WebGL
- [ ] Pre-entry `compileScene()` shader warm-up behind preloader
- [ ] Custom `ShaderMaterial` / baked AO & matcaps instead of heavy runtime PBR
- [ ] Replace dynamic scene lights with baked `InstancedMesh` glow sprites where possible
- [ ] `0.25x` offscreen resolution for reflections & bloom, gated by GPU tier
- [ ] Explicit per-section `visible = false` culling + `IntersectionObserver` video pausing
- [ ] Cap WASM/Draco/KTX2 worker concurrency (`<= 2`)
- [ ] `visibilitychange` loop/audio pause + full `.dispose()` cleanup on unmount
- [ ] Audio sprites for UI SFX + `preload: false` for background tracks

---

## 7. Community-Validated Production Standards (Three.js Discourse & Industry Consensus)

Cross-checked against Three.js Discourse (`discourse.threejs.org`) and production WebGL optimization guides:

- **Draw Call Budget (`renderer.info.render.calls`):** Keep draw calls **< 100–150 on mobile** and **< 500 on desktop**. Poly count rarely bottlenecks modern GPUs—draw calls do. Use `InstancedMesh`, `BatchedMesh`, or `BufferGeometryUtils.mergeGeometries()` for static shared-material objects.
- **KTX2 + `detectSupport(renderer)`:** Always call `ktx2Loader.detectSupport(renderer)` so textures transcode to the native GPU format (ASTC, ETC1g, BC7) and stay compressed in VRAM (preventing mobile tab crashes / WebGL context loss).
- **Color Space Hygiene:** Set `SRGBColorSpace` on color/albedo maps and `LinearSRGBColorSpace` on data maps (roughness, metalness, normal maps) to avoid visual bugs and redundant shader conversions.
- **Shadow & Light Hierarchy:** Avoid `PointLight` shadows (each requires **6 separate scene renders**). Stick to `AmbientLight` / `HemisphereLight`, baked AO/lightmaps, or at most one `DirectionalLight` if dynamic shadows are strictly required.
- **Material Cost Ladder:** `MeshBasicMaterial` < `MeshLambertMaterial` < `MeshStandardMaterial` < `MeshPhysicalMaterial`. Avoid `MeshPhysicalMaterial` and stacked transparent layers on mobile.
- **Memory Leak Monitoring (`renderer.info.memory`):** Watch `geometries` and `textures` counts across route navigation; rising counts indicate missing `.dispose()` calls.

