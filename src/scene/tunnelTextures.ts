import * as THREE from 'three';
import {
  tunnelProjects,
  type MilestonePlaque,
  type PortalGateSpec,
  type TunnelProject,
} from '../data/flightTimeline';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Crisp architectural header banner mounted atop each Portal Gate ring.
 */
export function createGateHeaderTexture(gate: PortalGateSpec): {
  texture: THREE.CanvasTexture;
  dispose: () => void;
} {
  const W = 1024;
  const H = 280;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const paint = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // Translucent crisp frosted glass header plate
    drawRoundedRect(ctx, 18, 18, W - 36, H - 36, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(gate.accent, 0.55);
    ctx.lineWidth = 4;
    ctx.stroke();

    // Accent indicator bar on top center
    drawRoundedRect(ctx, W * 0.5 - 70, 18, 140, 8, 4);
    ctx.fillStyle = gate.accent;
    ctx.fill();

    // Altitude & Chapter kicker
    ctx.textAlign = 'center';
    ctx.fillStyle = gate.accent;
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText(`${gate.altitudeLabel}   //   ${gate.chapter}`, W * 0.5, 78);

    // Large architectural Year numeral
    ctx.fillStyle = '#0B0E14';
    ctx.font = '800 94px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(gate.year, W * 0.5, 178);

    // Subtitle
    ctx.fillStyle = '#334155';
    ctx.font = '500 25px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(gate.subtitle, W * 0.5, 228);

    texture.needsUpdate = true;
  };

  paint();
  if (document.fonts?.ready) {
    void document.fonts.ready.then(paint);
  }

  return { texture, dispose: () => texture.dispose() };
}

/**
 * Crisp glass plaque for early career milestones (2021-2024) inside the initial tunnel segments.
 */
export function createMilestoneTexture(item: MilestonePlaque, isNight = false): {
  texture: THREE.CanvasTexture;
  dispose: () => void;
} {
  const W = 900;
  const H = 440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const paint = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    drawRoundedRect(ctx, 12, 12, W - 24, H - 24, 24);
    ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(item.accent, isNight ? 0.72 : 0.5);
    ctx.lineWidth = 4;
    ctx.stroke();

    // Accent strip
    ctx.fillStyle = item.accent;
    drawRoundedRect(ctx, 48, 48, 8, H - 96, 4);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = isNight ? '#93C5FD' : item.accent;
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText(`MILESTONE  |  ${item.year}`, 84, 96);

    ctx.fillStyle = isNight ? '#F8FAFC' : '#0B0E14';
    ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(item.title, 84, 174);

    // Wrap detail text cleanly
    ctx.fillStyle = isNight ? '#CBD5E1' : '#334155';
    ctx.font = '500 30px "Plus Jakarta Sans", system-ui, sans-serif';
    const words = item.detail.split(' ');
    let line = '';
    let y = 242;
    const maxW = W - 140;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW) {
        ctx.fillText(line, 84, y);
        line = word;
        y += 44;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 84, y);

    texture.needsUpdate = true;
  };

  paint();
  if (document.fonts?.ready) {
    void document.fonts.ready.then(paint);
  }

  return { texture, dispose: () => texture.dispose() };
}

/**
 * High-contrast 3D glass card texture for each portfolio project lining the flight tunnel.
 */
export function createTunnelProjectTexture(project: TunnelProject, isNight = false): {
  texture: THREE.CanvasTexture;
  dispose: () => void;
} {
  const W = 1120;
  const H = 680;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;

  const paintMotif = () => {
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    if (isNight) {
      grad.addColorStop(0, '#0B1222');
      grad.addColorStop(0.55, '#121E36');
      grad.addColorStop(1, hexToRgba(project.accent, 0.36));
    } else {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.5, project.surfaceTint);
      grad.addColorStop(1, hexToRgba(project.accent, 0.24));
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = isNight ? hexToRgba('#93C5FD', 0.24) : hexToRgba(project.accent, 0.3);
    ctx.fillStyle = isNight ? hexToRgba('#60A5FA', 0.14) : hexToRgba(project.accent, 0.12);

    switch (project.motif) {
      case 'architecture':
        for (let i = 0; i < 4; i++) {
          const inset = 82 + i * 48;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(inset, inset * 0.65, W - inset * 2, H - inset * 1.3);
        }
        break;
      case 'network':
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 8; i++) {
          const y = 110 + i * 64;
          ctx.beginPath();
          ctx.moveTo(80, H * 0.5);
          ctx.bezierCurveTo(W * 0.35, H * 0.5, W * 0.65, y, W - 80, y);
          ctx.stroke();
        }
        break;
      case 'factory':
        for (let r = 95; r <= 310; r += 52) {
          ctx.beginPath();
          ctx.arc(W * 0.5, H * 0.5, r, 0, Math.PI * 2);
          ctx.lineWidth = r === 199 ? 3.5 : 1.8;
          ctx.stroke();
        }
        break;
      case 'rag':
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(210 + i * 170, H * 0.5 + (i % 2 === 0 ? -36 : 36), 118, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        break;
      case 'audio':
        for (let i = 0; i < 40; i++) {
          const norm = Math.sin((i / 40) * Math.PI);
          const bh = 42 + norm * 290 * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.25)));
          ctx.fillStyle = hexToRgba(project.accent, 0.12 + norm * 0.2);
          ctx.fillRect(100 + i * 23, H * 0.5 - bh * 0.5, 13, bh);
        }
        break;
      default:
        ctx.lineWidth = 4;
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          for (let x = 80; x <= W - 80; x += 18) {
            const t = (x - 80) / (W - 160);
            const y = H * 0.56 - t * 130 + Math.sin(t * 11 + w) * (42 + w * 14);
            if (x === 80) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = hexToRgba(project.accent, 0.35 - w * 0.08);
          ctx.stroke();
        }
        break;
    }
    ctx.restore();
  };

  let cachedImg: HTMLImageElement | null = null;

  const paint = (img?: HTMLImageElement | null) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    const hasImg = Boolean(img && img.complete && img.naturalWidth > 0);
    const footerY = 456;
    const footerH = H - footerY;

    // 1. Top Visual Showcase Stage (vivid, crystal-clear product artwork with ZERO heavy scrim wash-out!)
    if (hasImg && img) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, footerY + 12);
      ctx.clip();

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = W / (footerY + 12);
      let dw = W;
      let dh = footerY + 12;
      let dx = 0;
      let dy = 0;
      if (imgRatio > boxRatio) {
        dw = dh * imgRatio;
        dx = -(dw - W) * 0.5;
      } else {
        dh = W / imgRatio;
        dy = -(dh - (footerY + 12)) * 0.35;
      }
      ctx.drawImage(img, dx, dy, dw, dh);

      // Subtle top vignette ONLY for top badge contrast (leaves 85% of artwork 100% pure & vivid!)
      const topVig = ctx.createLinearGradient(0, 0, 0, 96);
      topVig.addColorStop(0, 'rgba(6, 10, 22, 0.72)');
      topVig.addColorStop(1, 'rgba(6, 10, 22, 0)');
      ctx.fillStyle = topVig;
      ctx.fillRect(0, 0, W, 96);
      ctx.restore();
    } else {
      paintMotif();
    }

    // 2. Crisp Editorial Footer Dock (Bottom 33% of the 3D Card)
    ctx.fillStyle = isNight ? '#0B1222' : '#FFFFFF';
    ctx.fillRect(0, footerY, W, footerH);

    // Subtle hairline divider between visual showcase & footer
    ctx.fillStyle = isNight ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.1)';
    ctx.fillRect(0, footerY, W, 2);

    // Top accent bar
    ctx.fillStyle = project.accent;
    ctx.fillRect(0, 0, W, 9);

    const accentInk = isNight ? '#93C5FD' : project.accent;
    const primaryInk = isNight ? '#F8FAFC' : '#0B0E14';
    const secondaryInk = isNight ? '#CBD5E1' : '#334155';
    const mutedInk = isNight ? '#94A3B8' : '#475569';

    // Top-left index & category badge pill
    const leftBadge = `${project.indexLabel} / ${String(tunnelProjects.length).padStart(2, '0')}  ·  ${project.category.toUpperCase()}`;
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    const lw = ctx.measureText(leftBadge).width + 32;
    drawRoundedRect(ctx, 28, 24, lw, 40, 20);
    ctx.fillStyle = 'rgba(9, 14, 28, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'left';
    ctx.fillText(leftBadge, 44, 51);

    // Top-right year & mode badge pill
    const modeTag = project.experienceMode === '3c-plus' ? 'PORTAL STORY' : 'CASE STUDY';
    const rightBadge = `${project.year}  ·  ${modeTag}`;
    const rw = ctx.measureText(rightBadge).width + 32;
    drawRoundedRect(ctx, W - 28 - rw, 24, rw, 40, 20);
    ctx.fillStyle =
      project.experienceMode === '3c-plus'
        ? hexToRgba(project.accent, 0.92)
        : 'rgba(9, 14, 28, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'right';
    ctx.fillText(rightBadge, W - 44, 51);

    // Footer Left: Bold Project Title + Subtitle + Stack
    ctx.textAlign = 'left';
    ctx.fillStyle = primaryInk;
    ctx.font = '800 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(project.title, 42, footerY + 66);

    ctx.fillStyle = secondaryInk;
    ctx.font = '500 23px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(project.subtitle, 42, footerY + 108);

    ctx.fillStyle = mutedInk;
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText(project.stack.slice(0, 4).join('  ·  '), 42, footerY + 166);

    // Footer Right: Crisp CTA Pill
    const ctaLabel =
      project.experienceMode === '3c-plus' ? 'OPEN PORTAL ->' : 'CASE STUDY ->';
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    const cw = ctx.measureText(ctaLabel).width + 44;
    const cx = W - 42 - cw;
    const cy = footerY + 132;
    drawRoundedRect(ctx, cx, cy, cw, 52, 26);
    ctx.fillStyle = project.experienceMode === '3c-plus' ? project.accent : isNight ? '#1E293B' : '#0B0E14';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(ctaLabel, cx + cw * 0.5, cy + 33);

    // Subtle accent dot next to title
    ctx.fillStyle = accentInk;

    texture.needsUpdate = true;
  };

  paint(null);

  if (project.image) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedImg = img;
      paint(img);
    };
    img.src = project.image;
  }

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => paint(cachedImg));
  }

  return { texture, dispose: () => texture.dispose() };
}
