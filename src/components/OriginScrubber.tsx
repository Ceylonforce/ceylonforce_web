import type React from "react";
import type { ArchiveItem } from "../data/archiveItems";

interface OriginScrubberProps {
  items: ArchiveItem[];
  activeIndex: number;
  thumbRef: React.RefObject<HTMLDivElement | null>;
  fillRef: React.RefObject<HTMLDivElement | null>;
  onSelectIndex: (index: number) => void;
}

export const OriginScrubber: React.FC<OriginScrubberProps> = ({
  items,
  activeIndex,
  thumbRef,
  fillRef,
  onSelectIndex,
}) => {
  const activeTitle = items[activeIndex]?.title ?? "TECHNOLOGY";

  return (
    <div className="timeline-block">
      <div className="timeline-label">{activeTitle}</div>
      <div className="scrubber-rail">
        <div className="scrubber-fill" ref={fillRef} />
        <div className="scrubber-thumb" ref={thumbRef} />
      </div>
      <div
        className="year-ticks"
        role="tablist"
        aria-label="CeylonForce industry verticals"
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${item.year}: ${item.title}`}
              className={`year-btn ${isActive ? "is-active" : ""}`}
              onClick={() => onSelectIndex(idx)}
            >
              {item.year}
              <span className="year-btn__label"> {item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
