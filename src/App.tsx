import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Lenis from 'lenis';
import { profile } from './data/profile';
import {
  altitudeStops,
  tunnelProjects,
  type PortalGateSpec,
  type TunnelProject,
} from './data/flightTimeline';
import { flightState } from './lib/flightState';
import { FlightCanvas, type TelemetrySnapshot } from './scene/FlightCanvas';
import { DEFAULT_HERO_AIRCRAFT, type HeroAircraftId } from './scene/AircraftModels';
import { ProjectDialog } from './components/ProjectDialog';
import { ProjectIndexDrawer } from './components/ProjectIndexDrawer';
import { ProjectTourHud } from './components/ProjectTourHud';
import { StoryCardModal } from './components/StoryCardModal';
import { TOUR_VIEW_US } from './scene/ProjectTourScene';
import {
  buildProjectCorridor,
  type StoryCardNode,
  type StoryCorridor,
  type StoryModalDetail,
} from './data/storyCorridors';
import { JourneyContact } from './components/JourneyContact';
import { flightAudio } from './utils/sound';

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function App() {
  const flightTrackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    altitudeFt: 3200,
    activeGate: null,
    nearestProject: null,
    progress: 0,
  });
  const [inEditorial, setInEditorial] = useState(false);
  const [hoveredProject, setHoveredProject] = useState<TunnelProject | null>(null);
  const [activeProject, setActiveProject] = useState<TunnelProject | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [skyMode, setSkyMode] = useState<'auto' | 'day' | 'night'>(() => {
    if (typeof window === 'undefined') return 'auto';
    const saved = window.localStorage.getItem('sky_theme_mode');
    return saved === 'day' || saved === 'night' || saved === 'auto' ? saved : 'auto';
  });
  const [clockNight, setClockNight] = useState<boolean>(() => {
    const h = new Date().getHours();
    return h >= 18 || h < 6;
  });
  const isNight = skyMode === 'night' || (skyMode === 'auto' && clockNight);
  const [heroAircraft, setHeroAircraft] = useState<HeroAircraftId>(DEFAULT_HERO_AIRCRAFT);
  const [corridorStack, setCorridorStack] = useState<
    Array<{ corridor: StoryCorridor; resumeU: number; sourceProject?: TunnelProject }>
  >([]);
  const [tourStage, setTourStage] = useState(0);
  const [storyModal, setStoryModal] = useState<{
    detail: StoryModalDetail;
    accent: string;
    surfaceTint: string;
  } | null>(null);
  const [diveFlashing, setDiveFlashing] = useState(false);
  const [postExitLock, setPostExitLock] = useState(false);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);
  const [pendingPortal, setPendingPortal] = useState<{
    label: string;
    accent: string;
    onEnter: () => void;
  } | null>(null);
  const [portalCharge, setPortalCharge] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) {
        setWebglSupported(false);
      }
    } catch {
      setWebglSupported(false);
    }

    return () => mq.removeEventListener('change', onMq);
  }, []);

  // Lenis smooth scroll engine + pointer parallax driving flightState.p / v / mx / my
  useEffect(() => {
    const hasNativeScrollTimeline = window.CSS?.supports?.('animation-timeline', 'scroll()') ?? false;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const lenis = reducedMotion
      ? null
      : new Lenis({
          lerp: 0.085,
          smoothWheel: true,
        });
    lenisRef.current = lenis;

    const updateFlightScroll = () => {
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastTime) / 1000);
      const scrollY = window.scrollY;
      const rawVel = (scrollY - lastScrollY) / dt;
      lastScrollY = scrollY;
      lastTime = now;

      flightState.v += (rawVel * 0.035 - flightState.v) * 0.16;

      const doc = document.documentElement;
      const maxDoc = Math.max(1, doc.scrollHeight - window.innerHeight);
      if (!hasNativeScrollTimeline && progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxDoc))})`;
      }

      const track = flightTrackRef.current;
      if (track) {
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, scrollY / scrollable));
        flightState.p = p;
        const rect = track.getBoundingClientRect();
        setInEditorial(rect.bottom < window.innerHeight * 0.45);
      }
    };

    const raf = (time: number) => {
      lenis?.raf(time);
      updateFlightScroll();
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onPointerMove = (e: PointerEvent) => {
      flightState.mx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      flightState.my = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const autopilotToU = useCallback(
    (u: number, instant = false) => {
      const track = flightTrackRef.current;
      if (!track) return;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetY = scrollable * Math.min(1, Math.max(0, u));
      if (lenisRef.current) {
        if (instant) {
          lenisRef.current.scrollTo(targetY, { immediate: true, force: true });
          window.scrollTo({ top: targetY, behavior: 'auto' });
        } else {
          lenisRef.current.scrollTo(targetY, { duration: 1.25 });
        }
      } else {
        window.scrollTo({ top: targetY, behavior: instant || reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion],
  );

  const handleHoverProject = useCallback((project: TunnelProject | null) => {
    setHoveredProject((prev) => {
      if (project && prev?.id !== project.id) {
        flightAudio.playHover();
      }
      return project;
    });
  }, []);

  const triggerSpaceTimeWarp = useCallback((accent: string, onMidpoint: () => void) => {
    flightState.portalArmed = false;
    flightState.diveShowPortal = false;
    flightState.portalApproach = 0;
    flightState.diveAccent = accent;
    flightState.warpStart = performance.now();
    setPendingPortal(null);
    setPortalCharge(0);

    // Sync crisp radial shockwave flash with the 3D SpaceTimeWarp hyperspace tunnel peak (460ms)
    window.setTimeout(() => setDiveFlashing(true), 320);
    window.setTimeout(() => {
      onMidpoint();
    }, 460);
    window.setTimeout(() => setDiveFlashing(false), 680);
  }, []);

  const dismissPendingPortal = useCallback(() => {
    flightState.portalArmed = false;
    flightState.diveShowPortal = false;
    flightState.portalApproach = 0;
    setPendingPortal(null);
    setPortalCharge(0);
    flightAudio.playExit();
  }, []);

  const armPortal = useCallback((label: string, accent: string, onEnter: () => void) => {
    flightState.diveAccent = accent;
    flightState.diveShowPortal = true;
    flightState.portalArmed = true;
    flightState.portalArmedAt = performance.now();
    flightState.portalApproach = 0;
    setPortalCharge(0);
    setPendingPortal({ label, accent, onEnter });
  }, []);

  // Scroll forward (wheel or touch swipe) to pilot the glider straight into the armed Sling-Ring Portal!
  useEffect(() => {
    if (!pendingPortal) return;

    let entered = false;
    let lastTouchY: number | null = null;

    const advanceApproach = (delta: number) => {
      if (entered) return;
      const next = Math.max(0, Math.min(1, flightState.portalApproach + delta));
      flightState.portalApproach = next;
      setPortalCharge(next);
      if (next >= 1) {
        entered = true;
        flightAudio.playEnter();
        triggerSpaceTimeWarp(pendingPortal.accent, pendingPortal.onEnter);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      advanceApproach(e.deltaY * 0.0016);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) lastTouchY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (lastTouchY === null || e.touches.length === 0) return;
      const y = e.touches[0].clientY;
      const dy = lastTouchY - y; // swipe up = fly forward into portal
      lastTouchY = y;
      if (Math.abs(dy) > 1) {
        e.preventDefault();
        advanceApproach(dy * 0.0045);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissPendingPortal();
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        advanceApproach(0.35);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pendingPortal, triggerSpaceTimeWarp, dismissPendingPortal]);

  const handleSelectProject = useCallback(
    (project: TunnelProject) => {
      flightAudio.playEnter();
      setHoveredProject(null);
      setStoryModal(null);

      if (project.experienceMode === '3c-plus') {
        autopilotToU(Math.max(0.02, project.u - 0.024), true);
        const corridor = buildProjectCorridor(project);
        // Always land inside Main Sky (max 0.845) so user always flies through remaining projects & Golden Sky before #journey
        const resumeAfterU = Math.min(0.845, project.u + 0.018);
        setDialogOpen(false);
        setActiveProject(null);
        flightState.inspectU = null;

        // Open the Sling-Ring Portal ahead and let the user scroll to fly through it!
        armPortal(project.title, project.accent, () => {
          flightState.tourActive = true;
          flightState.tourP = 0.05;
          flightState.tourTargetP = TOUR_VIEW_US[0];
          flightState.tourStage = 0;
          setCorridorStack([{ corridor, resumeU: resumeAfterU, sourceProject: project }]);
          setTourStage(0);
        });
        return;
      }

      // Modal-only projects open directly without a 3D portal
      flightState.portalArmed = false;
      setPendingPortal(null);
      flightState.tourActive = false;
      setCorridorStack([]);
      flightState.inspectU = project.u;
      flightState.inspectSide = project.side;
      autopilotToU(Math.max(0.02, project.u - 0.024), true);
      setActiveProject(project);
      setDialogOpen(true);
    },
    [autopilotToU, armPortal],
  );

  const handleChangeTourStage = useCallback((nextStage: number) => {
    flightAudio.playGatePass();
    flightState.tourTargetP = TOUR_VIEW_US[nextStage] ?? 0.13;
    flightState.tourStage = nextStage;
    setTourStage(nextStage);
  }, []);

  const exitLockRef = useRef(false);

  const handleActivateTourCard = useCallback(
    (card: StoryCardNode, cardStage: number) => {
      const currentEntry = corridorStack[corridorStack.length - 1];
      if (!currentEntry) return;

      if (card.action.type === 'modal') {
        flightAudio.playEnter();
        flightState.tourTargetP = TOUR_VIEW_US[cardStage] ?? flightState.tourTargetP;
        setStoryModal({
          detail: card.action.detail,
          accent: currentEntry.corridor.accent,
          surfaceTint: currentEntry.corridor.surfaceTint,
        });
        return;
      }

      // Nested Portal: open a new 3D Sling-Ring Portal ahead and let the user scroll through it!
      if (exitLockRef.current) return;
      flightAudio.playEnter();
      const targetCorridor = card.action.targetCorridor;
      const nextStageAfterBranch = Math.min(
        currentEntry.corridor.cards.length - 1,
        cardStage + 1,
      );
      const returnU = TOUR_VIEW_US[nextStageAfterBranch] ?? TOUR_VIEW_US[cardStage] ?? 0.57;

      armPortal(targetCorridor.breadcrumbLabel, targetCorridor.accent, () => {
        flightState.tourP = 0.05;
        flightState.tourTargetP = TOUR_VIEW_US[0];
        flightState.tourStage = 0;
        setTourStage(0);
        setCorridorStack((prev) => [
          ...prev,
          { corridor: targetCorridor, resumeU: returnU },
        ]);
      });
    },
    [corridorStack, armPortal],
  );

  const handleExitTour = useCallback(() => {
    if (exitLockRef.current || corridorStack.length === 0) return;
    exitLockRef.current = true;
    const topEntry = corridorStack[corridorStack.length - 1];
    const isNested = corridorStack.length > 1;
    flightAudio.playExit();
    setStoryModal(null);

    if (flightState.tourP > 0.68) {
      flightState.tourTargetP = 1.0;
    }

    triggerSpaceTimeWarp(topEntry.corridor.accent, () => {
      if (isNested) {
        flightState.tourP = topEntry.resumeU;
        flightState.tourTargetP = topEntry.resumeU;
        setCorridorStack((prev) => prev.slice(0, -1));
      } else {
        setPostExitLock(true);
        flightState.tourActive = false;
        flightState.tourStage = 0;
        flightState.tourP = 0;
        flightState.tourTargetP = 0;
        flightState.v = 0;
        flightState.p = topEntry.resumeU;
        setCorridorStack([]);
        setTourStage(0);
        autopilotToU(topEntry.resumeU, true);
        window.setTimeout(() => setPostExitLock(false), 680);
      }
      window.setTimeout(() => {
        exitLockRef.current = false;
      }, 680);
    });
  }, [corridorStack, triggerSpaceTimeWarp, autopilotToU]);

  const handleJumpBreadcrumb = useCallback(
    (depthIndex: number) => {
      if (exitLockRef.current || corridorStack.length === 0) return;
      if (depthIndex < 0) {
        exitLockRef.current = true;
        const rootEntry = corridorStack[0];
        flightAudio.playExit();
        setStoryModal(null);
        if (flightState.tourP > 0.68) {
          flightState.tourTargetP = 1.0;
        }
        triggerSpaceTimeWarp(rootEntry.corridor.accent, () => {
          setPostExitLock(true);
          flightState.tourActive = false;
          flightState.tourStage = 0;
          flightState.tourP = 0;
          flightState.tourTargetP = 0;
          flightState.v = 0;
          flightState.p = rootEntry.resumeU;
          setCorridorStack([]);
          setTourStage(0);
          autopilotToU(rootEntry.resumeU, true);
          window.setTimeout(() => {
            setPostExitLock(false);
            exitLockRef.current = false;
          }, 680);
        });
        return;
      }
      if (depthIndex < corridorStack.length - 1) {
        handleExitTour();
      }
    },
    [corridorStack, triggerSpaceTimeWarp, autopilotToU, handleExitTour],
  );

  const handleOpenTourSheet = useCallback(() => {
    const rootProject = corridorStack[0]?.sourceProject;
    if (!rootProject) return;
    setActiveProject(rootProject);
    setDialogOpen(true);
  }, [corridorStack]);

  const handleCloseProject = useCallback(() => {
    flightAudio.playExit();
    flightState.inspectU = null;
    flightState.inspectSide = 1;
    setDialogOpen(false);
    setActiveProject(null);
  }, []);

  const handleNavigateProject = useCallback(
    (next: TunnelProject) => {
      flightAudio.playEnter();
      flightState.inspectU = next.u;
      flightState.inspectSide = next.side;
      autopilotToU(Math.max(0.02, next.u - 0.024), true);
      setActiveProject(next);
      setDialogOpen(true);
    },
    [autopilotToU],
  );

  // Sync live 3D night flag + HTML data-theme attribute & watch clock in AUTO mode
  useEffect(() => {
    flightState.isNight = isNight;
    document.documentElement.dataset.theme = isNight ? 'night' : 'day';
  }, [isNight]);

  useEffect(() => {
    if (skyMode !== 'auto') return;
    const checkClock = () => {
      const h = new Date().getHours();
      setClockNight(h >= 18 || h < 6);
    };
    checkClock();
    const id = window.setInterval(checkClock, 60000);
    return () => window.clearInterval(id);
  }, [skyMode]);

  const cycleSkyMode = () => {
    const next = skyMode === 'auto' ? 'day' : skyMode === 'day' ? 'night' : 'auto';
    setSkyMode(next);
    window.localStorage.setItem('sky_theme_mode', next);
  };

  const skyModeLabel =
    skyMode === 'auto'
      ? `AUTO · ${isNight ? 'NIGHT' : 'DAY'}`
      : skyMode === 'night'
        ? 'NIGHT SKY'
        : 'DAY SKY';

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    flightAudio.setEnabled(next);
  };

  const toggleMotion = () => {
    const next = !motionPaused;
    setMotionPaused(next);
    flightState.paused = next;
  };

  const activeCard = hoveredProject ?? telemetry.nearestProject;
  const activeCorridor = corridorStack[corridorStack.length - 1]?.corridor ?? null;
  const inTour = Boolean(activeCorridor);
  const anyModalOpen = dialogOpen || indexOpen || Boolean(storyModal);
  const lockMainScroll = anyModalOpen || Boolean(pendingPortal) || inTour || postExitLock;

  // Pause Lenis smooth-wheel while any native <dialog> is open, inside a Tour, armed portal, or during post-exit cooldown!
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (lockMainScroll) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lockMainScroll]);

  // Absorb leftover wheel/touch scroll inertia during post-exit cooldown so user lands cleanly in Main Sky / Golden Sky
  useEffect(() => {
    if (!postExitLock) return;
    const absorb = (e: Event) => {
      e.preventDefault();
    };
    window.addEventListener('wheel', absorb, { passive: false });
    window.addEventListener('touchmove', absorb, { passive: false });
    return () => {
      window.removeEventListener('wheel', absorb);
      window.removeEventListener('touchmove', absorb);
    };
  }, [postExitLock]);
  const showIntroOverlay = telemetry.progress < 0.055 && !activeProject && !inTour && !pendingPortal;
  const showFlightHud = !inEditorial && !activeProject && !inTour && !pendingPortal;
  const showGoldenBanner = !inEditorial && telemetry.progress > 0.87 && !activeProject && !inTour;

  const activeGateLabel = (gate: PortalGateSpec | null) =>
    gate ? `${gate.year} · ${gate.chapter}` : 'TAKEOFF · JAKARTA';

  const fallbackGallery = (
    <section className="webgl-fallback" aria-label="Projects fallback gallery">
      <div className="editorial-container">
        <p className="section-index">WEBGL FALLBACK</p>
        <h2 className="section-subheading">
          Hardware WebGL is unavailable in this browser. Explore all {tunnelProjects.length} projects below.
        </h2>
        <div className="fallback-grid">
          {tunnelProjects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              className="fallback-card"
              onClick={() => handleSelectProject(proj)}
            >
              <span className="mono-tag">
                {proj.indexLabel} | {proj.year}
              </span>
              <strong>{proj.title}</strong>
              <span>{proj.subtitle}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div className="app-root">
      <a href="#main-heading" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div
        id="scroll-progress"
        ref={progressBarRef}
        className="scroll-progress-bar"
        aria-hidden="true"
      />

      {/* Full-viewport 3D Portal Gate Flight World */}
      {webglSupported ? (
        <WebGLErrorBoundary fallback={fallbackGallery}>
          <FlightCanvas
            isNight={isNight}
            heroAircraft={heroAircraft}
            activeProject={activeProject}
            hoveredProject={hoveredProject}
            activeCorridor={activeCorridor}
            onActivateTourCard={handleActivateTourCard}
            onTourStageSync={setTourStage}
            onHoverProject={handleHoverProject}
            onSelectProject={handleSelectProject}
            onTelemetry={setTelemetry}
          />
        </WebGLErrorBoundary>
      ) : null}

      {/* Minimal Floating Top Studio Chrome (hidden during 3C+ Tour) */}
      {!inTour && (
      <header className="studio-chrome">
        <a
          href="#top"
          className="wordmark-pill"
          onClick={(e) => {
            e.preventDefault();
            autopilotToU(0);
          }}
        >
          <span className="wordmark-mark" aria-hidden="true">RA</span>
          <span className="wordmark-text">{profile.shortName}</span>
        </a>

        <div className="chrome-right">
          <div className="altitude-readout" aria-live="off">
            <span className="alt-era">{activeGateLabel(telemetry.activeGate)}</span>
            <span className="alt-sep" aria-hidden="true">|</span>
            <span className="alt-ft">{telemetry.altitudeFt.toLocaleString()} FT</span>
          </div>

          <nav className="pill-nav" aria-label="Primary">
            <button
              type="button"
              className={`pill-nav-item ${!inEditorial ? 'is-active' : ''}`}
              onClick={() => autopilotToU(0.085)}
            >
              FLIGHT
            </button>
            <span className="pill-divider" aria-hidden="true" />
            <a href="#journey" className="pill-nav-item">
              JOURNEY
            </a>
            <span className="pill-divider" aria-hidden="true" />
            <a href="#contact" className="pill-nav-item">
              CONTACT
            </a>
          </nav>

          <button
            type="button"
            className="mini-toggle"
            title="Cycle Sky Time: Auto (by local clock) -> Day -> Night"
            onClick={cycleSkyMode}
          >
            {skyModeLabel}
          </button>
          <button
            type="button"
            className="mini-toggle"
            title="Switch between Concept Glider (2C) and Gulfstream G650 (2A)"
            onClick={() => setHeroAircraft((a) => (a === 'glider' ? 'g650' : 'glider'))}
          >
            {heroAircraft === 'glider' ? '2C GLIDER' : '2A G650'}
          </button>
          <button
            type="button"
            className="mini-toggle"
            aria-pressed={soundEnabled}
            onClick={toggleSound}
          >
            {soundEnabled ? 'SFX ON' : 'SFX OFF'}
          </button>
          <button
            type="button"
            className="mini-toggle"
            aria-pressed={motionPaused}
            onClick={toggleMotion}
          >
            {motionPaused ? 'PLAY' : 'PAUSE'}
          </button>

          {/* Compact Mobile Controls Trigger (<=640px) */}
          <button
            type="button"
            className="mobile-controls-btn"
            aria-expanded={mobileControlsOpen}
            aria-controls="mobile-controls-popover"
            onClick={() => setMobileControlsOpen((o) => !o)}
          >
            {mobileControlsOpen ? 'Close' : 'Controls'}
          </button>
        </div>

        {mobileControlsOpen && (
          <div id="mobile-controls-popover" className="mobile-controls-popover">
            <button
              type="button"
              className="mobile-ctrl-item"
              onClick={cycleSkyMode}
            >
              <span>Sky Mode</span>
              <strong>{skyModeLabel}</strong>
            </button>
            <button
              type="button"
              className="mobile-ctrl-item"
              onClick={() => setHeroAircraft((a) => (a === 'glider' ? 'g650' : 'glider'))}
            >
              <span>Aircraft</span>
              <strong>{heroAircraft === 'glider' ? '2C Glider' : '2A G650'}</strong>
            </button>
            <button
              type="button"
              className="mobile-ctrl-item"
              aria-pressed={soundEnabled}
              onClick={toggleSound}
            >
              <span>Sound FX</span>
              <strong>{soundEnabled ? 'ON' : 'OFF'}</strong>
            </button>
            <button
              type="button"
              className="mobile-ctrl-item"
              aria-pressed={motionPaused}
              onClick={toggleMotion}
            >
              <span>3D Motion</span>
              <strong>{motionPaused ? 'PAUSED' : 'ACTIVE'}</strong>
            </button>
            <button
              type="button"
              className="mobile-ctrl-item"
              onClick={() => {
                setMobileControlsOpen(false);
                setIndexOpen(true);
              }}
            >
              <span>Flight Manifest</span>
              <strong>All {tunnelProjects.length} Projects</strong>
            </button>
          </div>
        )}
      </header>
      )}

      {/* Crisp Radial Space-Time Shockwave Flash synced with 3D SpaceTimeWarp tunnel */}
      <div className={`dive-veil ${diveFlashing ? 'is-active' : ''}`} aria-hidden="true" />

      {/* Armed 3D Portal Prompt: scroll forward to pilot the glider straight through the Sling-Ring */}
      {pendingPortal && (
        <div
          className="portal-ready-hud"
          role="status"
          aria-live="polite"
          style={{ '--portal-accent': pendingPortal.accent } as React.CSSProperties}
        >
          <div className="portal-ready-pill">
            <div className="portal-ready-copy">
              <span className="portal-ready-kicker">PORTAL OPEN · {pendingPortal.label.toUpperCase()}</span>
              <span className="portal-ready-sub">
                Scroll forward to fly into the portal
              </span>
              <div className="portal-charge-track" aria-hidden="true">
                <div
                  className="portal-charge-fill"
                  style={{ transform: `scaleX(${Math.max(0.06, portalCharge)})` }}
                />
              </div>
            </div>
            <div className="portal-ready-actions">
              <button
                type="button"
                className="portal-dive-now-btn"
                onClick={() => {
                  flightAudio.playEnter();
                  triggerSpaceTimeWarp(pendingPortal.accent, pendingPortal.onEnter);
                }}
              >
                Warp Now -&gt;
              </button>
              <button
                type="button"
                className="portal-cancel-btn"
                onClick={dismissPendingPortal}
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3C+ Recursive Portal Story HUD with Breadcrumb */}
      {corridorStack.length > 0 && !dialogOpen && !storyModal && !pendingPortal && (
        <ProjectTourHud
          corridorStack={corridorStack.map((item) => item.corridor)}
          stage={tourStage}
          hasFullCaseSheet={Boolean(corridorStack[0]?.sourceProject)}
          onChangeStage={handleChangeTourStage}
          onActivateCard={handleActivateTourCard}
          onJumpBreadcrumb={handleJumpBreadcrumb}
          onExit={handleExitTour}
          onOpenFullSheet={handleOpenTourSheet}
        />
      )}

      <main id="top">
        {/* Scrollable 3D Flight Tunnel Track */}
        <section
          id="flight-corridor"
          ref={flightTrackRef}
          className="flight-scroll-track"
          aria-label="3D Cloud-Pocket Waypoints Portfolio"
        >
          {/* Act 1: Editorial Intro Floating Cleanly Over Live Sky + Idle Craft */}
          <div className={`intro-sky-overlay ${showIntroOverlay ? 'is-visible' : 'is-receded'}`}>
            <div className="intro-sky-card">
              <div className="intro-profile-row">
                <img
                  src={profile.photo}
                  alt={profile.fullName}
                  className="intro-avatar"
                  width={44}
                  height={44}
                />
                <div className="intro-status-meta">
                  <span className="intro-status-pill">
                    <span className="status-dot" aria-hidden="true" />
                    Available · {profile.location}
                  </span>
                  <span className="intro-role-tag">{profile.role}</span>
                </div>
              </div>

              <h1 id="main-heading" tabIndex={-1} className="intro-name">
                {profile.fullName}
              </h1>
              <p className="intro-lead">{profile.headline}</p>
              <p className="intro-desc">{profile.subheadline}</p>

              <dl className="intro-stats-row">
                {profile.introStats.map((stat) => (
                  <div key={stat.label} className="intro-stat-cell">
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="intro-actions">
                <button
                  type="button"
                  className="btn-solid"
                  onClick={() => autopilotToU(0.095)}
                >
                  Start Flight (2021 -&gt; 2026)
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setIndexOpen(true)}
                >
                  All {tunnelProjects.length} Projects
                </button>
                <a
                  href={profile.contact.cvUrl}
                  download="Taqiyuddin-Rois-Anwar-CV.pdf"
                  className="btn-outline"
                >
                  Download CV (PDF)
                </a>
              </div>

              <p className="intro-micro-hint">
                Scroll to pilot through clouds · Click any card for Case Study or Portal Story
              </p>
            </div>
          </div>

          {!webglSupported && fallbackGallery}
        </section>

        {/* Act 3: Above-the-Clouds Editorial Journey, Experience, Stack & Contact */}
        <JourneyContact
          onOpenIndex={() => setIndexOpen(true)}
          onReturnToFlight={() => autopilotToU(0.085)}
        />
      </main>

      {/* Right Vertical Altitude & Year Autopilot Rail */}
      <aside
        className={`altitude-rail ${showFlightHud ? 'is-visible' : ''}`}
        aria-label="Flight timeline years"
        aria-hidden={!showFlightHud}
      >
        <ul className="altitude-stops">
          {altitudeStops.map((stop, i) => {
            const nextStop = altitudeStops[i + 1];
            const isCurrent =
              telemetry.progress >= stop.u - 0.025 &&
              (!nextStop || telemetry.progress < nextStop.u - 0.025);
            return (
              <li key={stop.id}>
                <button
                  type="button"
                  className={`altitude-stop-btn ${isCurrent ? 'is-current' : ''}`}
                  tabIndex={showFlightHud ? 0 : -1}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => autopilotToU(stop.u)}
                >
                  <span className="stop-label">{stop.label}</span>
                  <span className="stop-tick" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Bottom Flight Waypoint & Manifest HUD */}
      <div
        className={`waypoint-hud ${showFlightHud && !showIntroOverlay ? 'is-visible' : ''}`}
        aria-hidden={!showFlightHud || showIntroOverlay}
      >
        {activeCard ? (
          <button
            type="button"
            className="waypoint-focus-btn"
            tabIndex={showFlightHud && !showIntroOverlay ? 0 : -1}
            onClick={() => handleSelectProject(activeCard)}
          >
            <span
              className="waypoint-swatch"
              style={{ backgroundColor: activeCard.accent }}
              aria-hidden="true"
            />
            <span className="waypoint-idx">
              {activeCard.indexLabel} / {String(tunnelProjects.length).padStart(2, '0')}
            </span>
            <span className="waypoint-title">{activeCard.title}</span>
            <span className="waypoint-cta">
              {activeCard.experienceMode === '3c-plus' ? 'Enter Portal Story ->' : 'Read Case Study ->'}
            </span>
          </button>
        ) : (
          <div className="waypoint-hint">
            Scroll through Cloud Pockets · Click any project card to read Case Study or enter Portal Story
          </div>
        )}

        <button
          type="button"
          className="manifest-btn"
          tabIndex={showFlightHud && !showIntroOverlay ? 0 : -1}
          onClick={() => setIndexOpen(true)}
        >
          Manifest ({tunnelProjects.length})
        </button>
      </div>

      {/* Above-the-Clouds Golden Sky Banner */}
      <div
        className={`golden-sky-banner ${showGoldenBanner ? 'is-visible' : ''}`}
        aria-hidden={!showGoldenBanner}
      >
        <p className="golden-kicker">35,000 FT // ABOVE THE CLOUDS</p>
        <p className="golden-text">
          Clear horizon ahead. Keep scrolling for full experience, capabilities, and direct contact.
        </p>
      </div>

      {/* Native top-layer <dialog> for Case Studies */}
      <ProjectDialog
        project={activeProject}
        isOpen={dialogOpen}
        onClose={handleCloseProject}
        onNavigate={handleNavigateProject}
      />

      {/* Native top-layer <dialog> for Story Card Detail Pop-ups inside 3C+ Corridors */}
      <StoryCardModal
        detail={storyModal?.detail ?? null}
        accent={storyModal?.accent ?? '#1A2FFB'}
        surfaceTint={storyModal?.surfaceTint ?? '#EEF1FF'}
        isOpen={Boolean(storyModal)}
        onClose={() => setStoryModal(null)}
      />

      {/* Native top-layer <dialog> for Full Flight Manifest / Project Index */}
      <ProjectIndexDrawer
        isOpen={indexOpen}
        onClose={() => setIndexOpen(false)}
        onSelectProject={(proj) => {
          setIndexOpen(false);
          handleSelectProject(proj);
        }}
      />
    </div>
  );
}
