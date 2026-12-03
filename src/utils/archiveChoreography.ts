export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ArchiveStageGeometry {
  stageWidth: number;
  stageBox: RectBox;
  thumbBoxes: RectBox[];
}

export interface ArchiveScrollFrame {
  progress: number;
  baseIndex: number;
  nextIndex: number;
  displayIndex: number;
  outgoingInstalledIndex: number;
  outgoingXPercent: number;
  metaOpacity: number;
  metaTranslateY: number;
  flyerVisible: boolean;
  flyerIndex: number;
  flyerOpacity: number;
  flyerShadowAlpha: number;
  flyerBox: RectBox;
}

const ZERO_BOX: RectBox = { x: 0, y: 0, w: 0, h: 0 };

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpBox(from: RectBox, to: RectBox, t: number): RectBox {
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t),
    w: lerp(from.w, to.w, t),
    h: lerp(from.h, to.h, t),
  };
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function normalizeZero(v: number): number {
  return v === 0 ? 0 : v;
}

export function computeArchiveScrollState(
  rawProgress: number,
  itemCount: number,
  geometry: ArchiveStageGeometry | null
): ArchiveScrollFrame {
  const progress = clamp01(rawProgress);

  if (itemCount <= 1) {
    return {
      progress,
      baseIndex: 0,
      nextIndex: 0,
      displayIndex: 0,
      outgoingInstalledIndex: 0,
      outgoingXPercent: 0,
      metaOpacity: 1,
      metaTranslateY: 0,
      flyerVisible: false,
      flyerIndex: 0,
      flyerOpacity: 0,
      flyerShadowAlpha: 0,
      flyerBox: geometry?.stageBox ?? ZERO_BOX,
    };
  }

  const maxStep = itemCount - 1;
  const u = progress * maxStep;
  const i = Math.min(itemCount - 2, Math.floor(u));
  const nextIndex = i + 1;
  const t = clamp01(u - i);

  const dockedArrival = t >= 0.88;
  const outgoingInstalledIndex = dockedArrival ? nextIndex : i;
  const outT = dockedArrival ? 0 : clamp01((t - 0.32) / (0.88 - 0.32));
  const outgoingXPercent = dockedArrival
    ? 0
    : normalizeZero(-100 * easeInOutCubic(outT));

  const displayIndex = t >= 0.5 ? nextIndex : i;

  let metaOpacity = 1;
  let metaTranslateY = 0;
  if (t > 0.24 && t < 0.46) {
    const k = clamp01((t - 0.24) / (0.46 - 0.24));
    metaOpacity = 1 - k;
    metaTranslateY = normalizeZero(-8 * k);
  } else if (t >= 0.46 && t <= 0.54) {
    metaOpacity = 0;
    metaTranslateY = t < 0.5 ? -8 : 10;
  } else if (t > 0.54 && t < 0.78) {
    const k = clamp01((t - 0.54) / (0.78 - 0.54));
    metaOpacity = k;
    metaTranslateY = normalizeZero(10 * (1 - k));
  }

  const thumb = geometry?.thumbBoxes[nextIndex];
  const stageBox = geometry?.stageBox;
  const inFlightWindow = t > 0.16 && t < 0.88;

  if (!inFlightWindow || !geometry || !stageBox || !thumb || thumb.w <= 0) {
    return {
      progress,
      baseIndex: i,
      nextIndex,
      displayIndex,
      outgoingInstalledIndex,
      outgoingXPercent,
      metaOpacity,
      metaTranslateY,
      flyerVisible: false,
      flyerIndex: nextIndex,
      flyerOpacity: 0,
      flyerShadowAlpha: 0,
      flyerBox: stageBox ?? ZERO_BOX,
    };
  }

  const isStackedLayout = stageBox.w > geometry.stageWidth * 0.7;
  const popW = Math.min(
    Math.max(thumb.w * 2.35, 148),
    isStackedLayout ? geometry.stageWidth * 0.56 : stageBox.w * 0.54
  );
  const popH = popW * 1.08;

  const minPopX = isStackedLayout
    ? 16
    : Math.min(
        stageBox.x + stageBox.w + 16,
        Math.max(16, geometry.stageWidth - popW - 16)
      );
  const maxPopX = Math.max(minPopX, geometry.stageWidth - popW - 20);
  const popX = clamp(thumb.x + thumb.w * 0.5 - popW * 0.5, minPopX, maxPopX);
  const popY = isStackedLayout
    ? Math.max(stageBox.y + 8, thumb.y - popH * 0.55)
    : Math.max(stageBox.y + 8, thumb.y - (popH - thumb.h) * 0.18);

  const popBox: RectBox = { x: popX, y: popY, w: popW, h: popH };

  let flyerBox: RectBox;
  if (t <= 0.36) {
    const p1 = easeOutCubic((t - 0.16) / (0.36 - 0.16));
    flyerBox = lerpBox(thumb, popBox, p1);
  } else {
    const p2 = easeInOutCubic((t - 0.36) / (0.88 - 0.36));
    flyerBox = lerpBox(popBox, stageBox, p2);
  }

  const flyerOpacity = clamp01((t - 0.16) / 0.05);
  const flightNorm = clamp01((t - 0.16) / (0.88 - 0.16));
  const flyerShadowAlpha = 0.15 * Math.sin(Math.PI * flightNorm);

  return {
    progress,
    baseIndex: i,
    nextIndex,
    displayIndex,
    outgoingInstalledIndex,
    outgoingXPercent,
    metaOpacity,
    metaTranslateY,
    flyerVisible: true,
    flyerIndex: nextIndex,
    flyerOpacity,
    flyerShadowAlpha,
    flyerBox,
  };
}
