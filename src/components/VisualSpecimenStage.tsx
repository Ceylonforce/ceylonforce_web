import type React from "react";
import type { ArchiveItem } from "../data/archiveItems";

interface VisualSpecimenStageProps {
  items: ArchiveItem[];
  activeIndex: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
  slideRefs: React.RefObject<(HTMLDivElement | null)[]>;
}

export const VisualSpecimenStage: React.FC<VisualSpecimenStageProps> = ({
  items,
  activeIndex,
  stageRef,
  slideRefs,
}) => {
  return (
    <div className="visual-pane" ref={stageRef} aria-live="polite">
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={item.id}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            className={`visual-card ${isActive ? "is-active" : ""}`}
          >
            <img
              src={item.image}
              alt={item.imageAlt}
              className="specimen-img"
              loading="eager"
              decoding="async"
            />
          </div>
        );
      })}
    </div>
  );
};
