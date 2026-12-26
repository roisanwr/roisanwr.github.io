import { useCallback, useEffect, useRef } from 'react';
import { tunnelProjects, type TunnelProject } from '../data/flightTimeline';

interface ProjectDialogProps {
  project: TunnelProject | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (project: TunnelProject) => void;
}

let cachedSupportsDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export async function closeTopLayerDialog(dialog: HTMLDialogElement): Promise<void> {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function ProjectDialog({ project, isOpen, onClose, onNavigate }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const suppressCloseRef = useRef(false);

  const handleCloseClick = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    suppressCloseRef.current = false;
    void closeTopLayerDialog(dialog);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && project) {
      suppressCloseRef.current = false;
      if (!dialog.open) {
        dialog.removeAttribute('data-closing');
        dialog.showModal();
      }
      dialog.scrollTop = 0;
      document.title = `${project.title} | Taqiyuddin Rois Anwar`;
    } else if (!isOpen && dialog.open) {
      suppressCloseRef.current = true;
      void closeTopLayerDialog(dialog);
    }
  }, [isOpen, project]);

  useEffect(() => {
    if (!isOpen && !project) {
      document.title = 'Taqiyuddin Rois Anwar | Flight Timeline Portfolio';
    }
  }, [isOpen, project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      suppressCloseRef.current = false;
      void closeTopLayerDialog(dialog);
    };

    const handleClose = () => {
      dialog.returnValue = '';
      if (suppressCloseRef.current) {
        suppressCloseRef.current = false;
        return;
      }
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
          suppressCloseRef.current = false;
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

  const idx = project ? tunnelProjects.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    idx >= 0 ? tunnelProjects[(idx - 1 + tunnelProjects.length) % tunnelProjects.length] : null;
  const nextProject =
    idx >= 0 ? tunnelProjects[(idx + 1) % tunnelProjects.length] : null;

  return (
    <dialog
      ref={dialogRef}
      className="case-dialog"
      aria-labelledby="case-dialog-title"
      data-lenis-prevent=""
      style={
        project
          ? ({
              '--case-accent': project.accent,
              '--case-tint': project.surfaceTint,
            } as React.CSSProperties)
          : undefined
      }
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {project && (
        <div className="case-shell">
          <div className="case-topbar">
            <div className="case-meta-line">
              <span className="mono-tag">
                {project.indexLabel} / {String(tunnelProjects.length).padStart(2, '0')}
              </span>
              <span className="meta-sep" aria-hidden="true">|</span>
              <span>{project.year}</span>
              <span className="meta-sep" aria-hidden="true">|</span>
              <span>{project.altitudeFt.toLocaleString()} FT</span>
            </div>

            <button
              type="button"
              className="btn-close-case"
              onClick={handleCloseClick}
              autoFocus
            >
              Resume Flight (Esc)
            </button>
          </div>

          <div className="case-body">
            <div className="case-head">
              <h1 id="case-dialog-title" className="case-title">
                {project.title}
              </h1>
              <p className="case-subtitle">{project.subtitle}</p>
              <p className="case-role">
                {project.category} · {project.role}
              </p>
            </div>

            {project.image ? (
              <figure className="case-media">
                <img
                  src={project.image}
                  alt={`${project.title} interface screenshot`}
                  width={1200}
                  height={720}
                />
              </figure>
            ) : extractYouTubeId(project.links?.live) ? (
              <div className="case-video-frame">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(project.links?.live)}`}
                  title={`${project.title} demo video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="case-architecture-banner">
                <p className="case-banner-label">System Architecture</p>
                <p className="case-banner-text">{project.architecture}</p>
              </div>
            )}

            <div className="case-columns">
              <div className="case-col-main">
                <h2>Overview</h2>
                <p>{project.summary}</p>

                {project.image && (
                  <>
                    <h2>Architecture</h2>
                    <p>{project.architecture}</p>
                  </>
                )}

                <h2>Engineering Highlights</h2>
                <ul className="case-highlights">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <aside className="case-col-side">
                <h2>Tech Stack</h2>
                <ul className="stack-list">
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>

                {(project.links?.live || project.links?.github) && (
                  <div className="case-external-links">
                    <h2>Links</h2>
                    <div className="case-link-buttons">
                      {project.links.live && (
                        <a
                          href={project.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-solid"
                        >
                          {extractYouTubeId(project.links.live) ? 'Watch Demo Video' : 'Live Preview'}
                        </a>
                      )}
                      {project.links.github && (
                        <a
                          href={project.links.github}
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

          <div className="case-footer-nav">
            {prevProject && (
              <button
                type="button"
                className="btn-case-switch"
                onClick={() => onNavigate(prevProject)}
              >
                <span className="switch-dir">Previous Waypoint</span>
                <span className="switch-name">
                  {prevProject.indexLabel}. {prevProject.title} ({prevProject.year})
                </span>
              </button>
            )}
            {nextProject && (
              <button
                type="button"
                className="btn-case-switch btn-case-switch--right"
                onClick={() => onNavigate(nextProject)}
              >
                <span className="switch-dir">Next Waypoint</span>
                <span className="switch-name">
                  {nextProject.indexLabel}. {nextProject.title} ({nextProject.year})
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
