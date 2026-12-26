import { useCallback, useEffect, useRef } from 'react';
import type { StoryModalDetail } from '../data/storyCorridors';
import { closeTopLayerDialog } from './ProjectDialog';

interface StoryCardModalProps {
  detail: StoryModalDetail | null;
  accent: string;
  surfaceTint: string;
  isOpen: boolean;
  onClose: () => void;
}

export function StoryCardModal({
  detail,
  accent,
  surfaceTint,
  isOpen,
  onClose,
}: StoryCardModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const handleCloseClick = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    void closeTopLayerDialog(dialog);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && detail) {
      if (!dialog.open) {
        dialog.removeAttribute('data-closing');
        dialog.showModal();
      }
      dialog.scrollTop = 0;
    } else if (!isOpen && dialog.open) {
      void closeTopLayerDialog(dialog);
    }
  }, [isOpen, detail]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      void closeTopLayerDialog(dialog);
    };

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    let removeOutside: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const onBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isDialogContent) return;
        void closeTopLayerDialog(dialog);
      };
      dialog.addEventListener('click', onBackdropClick);
      removeOutside = () => dialog.removeEventListener('click', onBackdropClick);
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      removeOutside?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="case-dialog"
      aria-labelledby="story-modal-title"
      data-lenis-prevent=""
      style={
        {
          '--case-accent': accent,
          '--case-tint': surfaceTint,
        } as React.CSSProperties
      }
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {detail && (
        <div className="case-shell">
          <div className="case-topbar">
            <div className="case-meta-line">
              <span className="mono-tag">{detail.eyebrow}</span>
            </div>
            <button
              type="button"
              className="btn-close-case"
              onClick={handleCloseClick}
              autoFocus
            >
              Back to Flight (Esc)
            </button>
          </div>

          <div className="case-body">
            <div className="case-head">
              <h1 id="story-modal-title" className="case-title">
                {detail.title}
              </h1>
              <p className="case-subtitle">{detail.subtitle}</p>
            </div>

            {detail.image && (
              <figure className="case-media">
                <img
                  src={detail.image}
                  alt={`${detail.title} preview`}
                  width={1200}
                  height={720}
                />
              </figure>
            )}

            {detail.flowSummary && (
              <div className="case-architecture-banner">
                <p className="case-banner-label">Pipeline &amp; Flow</p>
                <p className="case-banner-text">{detail.flowSummary}</p>
              </div>
            )}

            <div className="case-columns">
              <div className="case-col-main">
                <h2>Detailed Breakdown</h2>
                <p>{detail.lead}</p>

                <h2>Key Points</h2>
                <ul className="case-highlights">
                  {detail.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <aside className="case-col-side">
                <h2>Technologies</h2>
                <ul className="stack-list">
                  {detail.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>

                {(detail.links?.live || detail.links?.github) && (
                  <div className="case-external-links">
                    <h2>Links</h2>
                    <div className="case-link-buttons">
                      {detail.links.live && (
                        <a
                          href={detail.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-solid"
                        >
                          {detail.links.live.includes('youtu') ? 'Watch Demo Video' : 'Live Preview'}
                        </a>
                      )}
                      {detail.links.github && (
                        <a
                          href={detail.links.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline"
                        >
                          GitHub Repo
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
