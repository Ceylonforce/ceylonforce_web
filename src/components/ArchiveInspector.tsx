import type React from "react";
import type { ArchiveItem } from "../data/archiveItems";
import { OriginScrubber } from "./OriginScrubber";

interface ArchiveInspectorProps {
  items: ArchiveItem[];
  activeIndex: number;
  thumbRef: React.RefObject<HTMLDivElement | null>;
  fillRef: React.RefObject<HTMLDivElement | null>;
  thumbRefs: React.RefObject<(HTMLButtonElement | null)[]>;
  metaRef: React.RefObject<HTMLDivElement | null>;
  onSelectIndex: (index: number) => void;
}

export const ArchiveInspector: React.FC<ArchiveInspectorProps> = ({
  items,
  activeIndex,
  thumbRef,
  fillRef,
  thumbRefs,
  metaRef,
  onSelectIndex,
}) => {
  const activeItem = items[activeIndex] ?? items[0];

  return (
    <aside className="inspector-pane">
      <div>
        <div className="eyebrow-group">
          <div>07 INDUSTRIES. ONE FORCE.</div>
          <div className="eyebrow-sub">CEYLONFORCE / HOLDINGS ARCHIVE</div>
        </div>

        <div className="thumb-strip" aria-label="CeylonForce industry thumbnails">
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  thumbRefs.current[idx] = el;
                }}
                type="button"
                className={`thumb-btn ${isActive ? "is-active" : ""}`}
                aria-label={`${item.year}: ${item.title}`}
                aria-pressed={isActive}
                onClick={() => onSelectIndex(idx)}
              >
                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  className="thumb-img"
                  loading="eager"
                  decoding="async"
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="meta-block" ref={metaRef}>
        <h1 className="object-title">{activeItem.title}</h1>
        <p className="object-subtitle">{activeItem.subtitle}</p>
        <ul
          className="capability-list"
          aria-label={`${activeItem.title} capabilities`}
        >
          {activeItem.capabilities.map((cap) => (
            <li key={cap} className="capability-pill">
              {cap}
            </li>
          ))}
        </ul>
        <div className="object-code">{activeItem.code}</div>
      </div>

      <OriginScrubber
        items={items}
        activeIndex={activeIndex}
        thumbRef={thumbRef}
        fillRef={fillRef}
        onSelectIndex={onSelectIndex}
      />
    </aside>
  );
};
