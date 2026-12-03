import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ARCHIVE_ITEMS } from "../data/archiveItems";
import { VisualSpecimenStage } from "./VisualSpecimenStage";
import { ArchiveInspector } from "./ArchiveInspector";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { scrollToPosition } from "../hooks/useLenis";
import {
  computeArchiveScrollState,
  type ArchiveStageGeometry,
} from "../utils/archiveChoreography";
import "../archive.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ArchiveSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const flyerRef = useRef<HTMLDivElement | null>(null);
  const flyerImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const geometryRef = useRef<ArchiveStageGeometry | null>(null);
  const progressRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const reduced = useReducedMotion();

  const measureGeometry = useCallback(() => {
    const stickyEl = stickyRef.current;
    const stageEl = stageRef.current;
    if (!stickyEl || !stageEl) return;

    const stickyRect = stickyEl.getBoundingClientRect();
    const stageRect = stageEl.getBoundingClientRect();
    const thumbBoxes = ARCHIVE_ITEMS.map((_, idx) => {
      const btn = thumbRefs.current[idx];
      if (!btn) return { x: 0, y: 0, w: 0, h: 0 };
      const r = btn.getBoundingClientRect();
      return {
        x: r.left - stickyRect.left,
        y: r.top - stickyRect.top,
        w: r.width,
        h: r.height,
      };
    });

    geometryRef.current = {
      stageWidth: stickyRect.width,
      stageBox: {
        x: stageRect.left - stickyRect.left,
        y: stageRect.top - stickyRect.top,
        w: stageRect.width,
        h: stageRect.height,
      },
      thumbBoxes,
    };
  }, []);

  const applyProgress = useCallback(
    (rawProgress: number) => {
      progressRef.current = rawProgress;
      const frame = computeArchiveScrollState(
        rawProgress,
        ARCHIVE_ITEMS.length,
        geometryRef.current
      );

      const pct = `${(frame.progress * 100).toFixed(3)}%`;
      if (thumbRef.current) {
        thumbRef.current.style.left = pct;
      }
      if (fillRef.current) {
        fillRef.current.style.width = pct;
      }

      if (reduced) {
        for (const el of slideRefs.current) {
          if (el) {
            el.style.opacity = "";
            el.style.transform = "";
          }
        }
        if (metaRef.current) {
          metaRef.current.style.opacity = "";
          metaRef.current.style.transform = "";
        }
        if (flyerRef.current) {
          flyerRef.current.style.opacity = "0";
        }
      } else {
        for (let idx = 0; idx < ARCHIVE_ITEMS.length; idx++) {
          const el = slideRefs.current[idx];
          if (!el) continue;
          if (idx === frame.outgoingInstalledIndex) {
            el.style.opacity = "1";
            el.style.transform = `translate3d(${frame.outgoingXPercent.toFixed(3)}%, 0, 0)`;
          } else {
            el.style.opacity = "0";
            el.style.transform = "translate3d(0%, 0, 0)";
          }
        }

        if (metaRef.current) {
          metaRef.current.style.opacity = frame.metaOpacity.toFixed(3);
          metaRef.current.style.transform = `translate3d(0, ${frame.metaTranslateY.toFixed(2)}px, 0)`;
        }

        const flyerEl = flyerRef.current;
        if (flyerEl) {
          if (frame.flyerVisible) {
            flyerEl.style.opacity = frame.flyerOpacity.toFixed(3);
            flyerEl.style.transform = `translate3d(${frame.flyerBox.x.toFixed(2)}px, ${frame.flyerBox.y.toFixed(2)}px, 0)`;
            flyerEl.style.width = `${frame.flyerBox.w.toFixed(2)}px`;
            flyerEl.style.height = `${frame.flyerBox.h.toFixed(2)}px`;
            flyerEl.style.boxShadow = `0 24px 60px rgba(0, 0, 0, ${frame.flyerShadowAlpha.toFixed(3)})`;
            for (let idx = 0; idx < ARCHIVE_ITEMS.length; idx++) {
              const img = flyerImgRefs.current[idx];
              if (img) {
                img.style.opacity = idx === frame.flyerIndex ? "1" : "0";
              }
            }
          } else {
            flyerEl.style.opacity = "0";
          }
        }
      }

      setActiveIndex((prev) =>
        prev === frame.displayIndex ? prev : frame.displayIndex
      );
    },
    [reduced]
  );

  useEffect(() => {
    const trackEl = trackRef.current;
    const stickyEl = stickyRef.current;
    if (!trackEl || !stickyEl) return;

    measureGeometry();
    applyProgress(progressRef.current);

    const handleResize = () => {
      measureGeometry();
      applyProgress(progressRef.current);
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(handleResize);
      ro.observe(stickyEl);
    }

    ScrollTrigger.addEventListener("refresh", handleResize);

    const ctx = gsap.context(() => {
      triggerRef.current = ScrollTrigger.create({
        trigger: trackEl,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (!geometryRef.current) {
            measureGeometry();
          }
          applyProgress(self.progress);
        },
      });
    }, trackRef);

    return () => {
      ScrollTrigger.removeEventListener("refresh", handleResize);
      ro?.disconnect();
      triggerRef.current = null;
      ctx.revert();
    };
  }, [applyProgress, measureGeometry]);

  const scrollToIndex = useCallback(
    (idx: number) => {
      const st = triggerRef.current;
      if (!st) return;

      const clamped = Math.min(ARCHIVE_ITEMS.length - 1, Math.max(0, idx));
      const ratio =
        ARCHIVE_ITEMS.length > 1 ? clamped / (ARCHIVE_ITEMS.length - 1) : 0;
      const targetScrollY = st.start + ratio * (st.end - st.start);

      scrollToPosition(targetScrollY, reduced);
    },
    [reduced]
  );

  return (
    <section
      id="archive"
      className="archive-page"
      aria-label="CeylonForce industry verticals"
    >
      <div ref={trackRef} className="scroll-track">
        <div ref={stickyRef} className="sticky-stage">
          <header className="topbar">
            <div className="brand">C E Y L O N / F O R C E .</div>
            <button
              type="button"
              className="index-btn"
              onClick={() => scrollToIndex(0)}
            >
              INDEX
            </button>
          </header>

          <VisualSpecimenStage
            items={ARCHIVE_ITEMS}
            activeIndex={activeIndex}
            stageRef={stageRef}
            slideRefs={slideRefs}
          />

          <ArchiveInspector
            items={ARCHIVE_ITEMS}
            activeIndex={activeIndex}
            thumbRef={thumbRef}
            fillRef={fillRef}
            thumbRefs={thumbRefs}
            metaRef={metaRef}
            onSelectIndex={scrollToIndex}
          />

          <div ref={flyerRef} className="flying-specimen" aria-hidden="true">
            {ARCHIVE_ITEMS.map((item, idx) => (
              <img
                key={item.id}
                ref={(el) => {
                  flyerImgRefs.current[idx] = el;
                }}
                src={item.image}
                alt=""
                className="flying-specimen__img"
                loading="eager"
                decoding="async"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
