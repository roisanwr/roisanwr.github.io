import { useEffect, useMemo, useRef, useState } from 'react';
import {
  tunnelProjects,
  type ProjectCategory,
  type TunnelProject,
} from '../data/flightTimeline';
import { closeTopLayerDialog } from './ProjectDialog';

interface ProjectIndexDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (project: TunnelProject) => void;
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'SaaS & Platform',
  'Enterprise ERP',
  'AI & Data',
  'Product App',
];

export function ProjectIndexDrawer({ isOpen, onClose, onSelectProject }: ProjectIndexDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return tunnelProjects;
    return tunnelProjects.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.removeAttribute('data-closing');
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      void closeTopLayerDialog(dialog);
    }
  }, [isOpen]);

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
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          void closeTopLayerDialog(dialog);
        }
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      removeOutside = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      removeOutside?.();
    };
  }, [onClose]);

  const handlePick = (proj: TunnelProject) => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    onSelectProject(proj);
  };

  return (
    <dialog
      ref={dialogRef}
      className="index-dialog"
      aria-labelledby="index-dialog-title"
      data-lenis-prevent=""
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="index-shell">
        <div className="index-header">
          <div>
            <h1 id="index-dialog-title" className="index-title">
              Flight Manifest ({tunnelProjects.length} Projects)
            </h1>
            <p className="index-caption">
              Select any project to autopilot the aircraft directly to its portal altitude and inspect the case study.
            </p>
          </div>
          <button
            type="button"
            className="btn-close-case"
            onClick={() => dialogRef.current && void closeTopLayerDialog(dialogRef.current)}
            autoFocus
          >
            Close (Esc)
          </button>
        </div>

        <div className="index-filters" role="group" aria-label="Filter projects by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-chip ${selectedCategory === cat ? 'is-active' : ''}`}
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <ul className="index-list">
          {filtered.map((proj) => (
            <li key={proj.id}>
              <button
                type="button"
                className="index-row"
                style={{ '--row-accent': proj.accent } as React.CSSProperties}
                onClick={() => handlePick(proj)}
              >
                <span className="index-row-num">{proj.indexLabel}</span>
                <span className="index-row-main">
                  <span className="index-row-title">{proj.title}</span>
                  <span className="index-row-sub">{proj.subtitle}</span>
                </span>
                <span className="index-row-meta">
                  <span className={`mode-pill mode-pill--${proj.experienceMode}`}>
                    {proj.experienceMode === '3c-plus' ? 'PORTAL STORY' : 'CASE STUDY'}
                  </span>
                  <span>
                    {proj.year} · {proj.altitudeFt.toLocaleString()} FT
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
