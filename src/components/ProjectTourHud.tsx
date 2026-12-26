import { useEffect } from 'react';
import type { StoryCardNode, StoryCorridor } from '../data/storyCorridors';
import { clamp01, flightState } from '../lib/flightState';
import { TOUR_VIEW_US } from '../scene/ProjectTourScene';

interface ProjectTourHudProps {
  corridorStack: StoryCorridor[];
  stage: number;
  hasFullCaseSheet: boolean;
  onChangeStage: (stage: number) => void;
  onActivateCard: (card: StoryCardNode, stage: number) => void;
  onJumpBreadcrumb: (depthIndex: number) => void;
  onExit: () => void;
  onOpenFullSheet: () => void;
}

export function ProjectTourHud({
  corridorStack,
  stage,
  hasFullCaseSheet,
  onChangeStage,
  onActivateCard,
  onJumpBreadcrumb,
  onExit,
  onOpenFullSheet,
}: ProjectTourHudProps) {
  const corridor = corridorStack[corridorStack.length - 1];
  const cards = corridor.cards;
  const activeCard = cards[stage] ?? cards[0];
  const isNested = corridorStack.length > 1;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        onChangeStage(Math.min(cards.length - 1, stage + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        onChangeStage(Math.max(0, stage - 1));
      }
    };

    let triggeredExit = false;
    const onWheel = (e: WheelEvent) => {
      if (flightState.portalArmed) return;
      e.preventDefault();
      if (triggeredExit) return;
      const next = clamp01(flightState.tourTargetP + e.deltaY * 0.00038);
      flightState.tourTargetP = next;
      if (next >= 0.985 && e.deltaY > 0) {
        triggeredExit = true;
        onExit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
    };
  }, [stage, cards.length, onChangeStage, onExit]);

  const jumpToStage = (idx: number) => {
    flightState.tourTargetP = TOUR_VIEW_US[idx] ?? 0.13;
    onChangeStage(idx);
  };

  return (
    <div
      className="tour-hud-layer"
      role="region"
      aria-label={`${corridor.breadcrumbLabel} Portal Story`}
      style={{ '--tour-accent': corridor.accent } as React.CSSProperties}
    >
      <div className="tour-topbar">
        <nav className="tour-badge-pill" aria-label="Portal story breadcrumb">
          <button
            type="button"
            className="crumb-btn"
            onClick={() => onJumpBreadcrumb(-1)}
          >
            MAIN SKY
          </button>
          {corridorStack.map((item, idx) => {
            const isLast = idx === corridorStack.length - 1;
            return (
              <span key={item.id} className="crumb-segment">
                <span className="crumb-sep" aria-hidden="true">&gt;</span>
                {isLast ? (
                  <span className="tour-proj-title">{item.breadcrumbLabel}</span>
                ) : (
                  <button
                    type="button"
                    className="crumb-btn"
                    onClick={() => onJumpBreadcrumb(idx)}
                  >
                    {item.breadcrumbLabel}
                  </button>
                )}
              </span>
            );
          })}
        </nav>

        <div className="tour-top-actions">
          {hasFullCaseSheet && !isNested && (
            <button type="button" className="mini-toggle" onClick={onOpenFullSheet}>
              Full Case Sheet
            </button>
          )}
          <button type="button" className="tour-exit-btn" onClick={onExit}>
            {isNested
              ? `Back to ${corridorStack[corridorStack.length - 2].breadcrumbLabel} (Esc)`
              : 'Exit to Main Sky (Esc)'}
          </button>
        </div>
      </div>

      <div className="tour-bottom-stack">
        {activeCard && (
          <div className="tour-action-bar">
            <button
              type="button"
              className={`tour-card-action-btn ${
                activeCard.action.type === 'portal' ? 'is-portal' : ''
              }`}
              onClick={() => onActivateCard(activeCard, stage)}
            >
              {activeCard.action.type === 'portal'
                ? `Enter Nested Portal: ${activeCard.action.targetCorridor.breadcrumbLabel} ->`
                : `Open Pop-up: ${activeCard.title}`}
            </button>
          </div>
        )}

        <div className="tour-bottombar">
          <button
            type="button"
            className="tour-step-btn"
            disabled={stage === 0}
            onClick={() => jumpToStage(Math.max(0, stage - 1))}
          >
            &lt;- Prev
          </button>

          <div className="tour-chapters" role="tablist" aria-label="Story Chapters">
            {cards.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={stage === idx}
                className={`tour-chapter-pill ${stage === idx ? 'is-active' : ''}`}
                onClick={() => jumpToStage(idx)}
              >
                {card.shortLabel}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="tour-step-btn"
            disabled={stage === cards.length - 1}
            onClick={() => jumpToStage(Math.min(cards.length - 1, stage + 1))}
          >
            Next -&gt;
          </button>
        </div>
      </div>
    </div>
  );
}
