import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_DIR = path.resolve('public/images/projects');
const TMP_DIR = path.resolve('scripts/.tmp-covers');

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

function shellHtml({ bg1, bg2, accent, accent2, body }) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1600px;
    height: 1000px;
    overflow: hidden;
    font-family: "Segoe UI", "Inter", system-ui, -apple-system, sans-serif;
    background: radial-gradient(circle at 18% 15%, ${bg1} 0%, ${bg2} 62%, #050812 100%);
    color: #f8fafc;
    position: relative;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      radial-gradient(rgba(255,255,255,0.09) 1.4px, transparent 1.4px);
    background-size: 32px 32px;
    mask-image: radial-gradient(circle at 50% 45%, black 35%, transparent 90%);
  }
  .orb-a {
    position: absolute;
    width: 780px;
    height: 780px;
    border-radius: 50%;
    background: radial-gradient(circle, ${accent}55 0%, transparent 68%);
    top: -180px;
    right: -120px;
    filter: blur(28px);
  }
  .orb-b {
    position: absolute;
    width: 680px;
    height: 680px;
    border-radius: 50%;
    background: radial-gradient(circle, ${accent2}44 0%, transparent 68%);
    bottom: -240px;
    left: -120px;
    filter: blur(32px);
  }
  .stage {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 58px 66px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .window {
    background: rgba(11, 17, 32, 0.78);
    border: 1.5px solid rgba(255, 255, 255, 0.14);
    border-radius: 26px;
    box-shadow:
      0 34px 90px rgba(0, 0, 0, 0.58),
      inset 0 1px 0 rgba(255, 255, 255, 0.16);
    overflow: hidden;
    backdrop-filter: blur(18px);
  }
  .win-bar {
    height: 52px;
    padding: 0 24px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(255, 255, 255, 0.03);
  }
  .dots { display: flex; gap: 9px; }
  .dot { width: 12px; height: 12px; border-radius: 50%; opacity: 0.85; }
  .mono { font-family: "Cascadia Code", "Consolas", monospace; }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 600;
    background: ${accent}28;
    border: 1px solid ${accent}80;
    color: #f8fafc;
  }
  .card {
    background: rgba(20, 30, 54, 0.76);
    border: 1px solid rgba(255, 255, 255, 0.11);
    border-radius: 18px;
    padding: 22px 24px;
  }
  .muted { color: #94a3b8; }
  .kicker { font-size: 14px; letter-spacing: 0.08em; text-transform: uppercase; color: #cbd5e1; font-weight: 700; }
  .big-num { font-size: 46px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; }
  .badge-green { background: rgba(16,185,129,0.2); border: 1px solid rgba(16,185,129,0.55); color: #6ee7b7; padding: 5px 12px; border-radius: 999px; font-size: 14px; font-weight: 700; }
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="orb-a"></div>
  <div class="orb-b"></div>
  <div class="stage">${body}</div>
</body>
</html>`;
}

const COVERS = [
  {
    file: 'arcwright.png',
    html: shellHtml({
      bg1: '#2e1065',
      bg2: '#110c24',
      accent: '#7c3aed',
      accent2: '#4f46e5',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#cbd5e1">arcwright-forge // 9-agent-langgraph.state</div>
            <span class="pill mono">QDRANT · 9,270 CHUNKS</span>
          </div>
          <div style="padding:34px;display:grid;grid-template-columns:1.35fr 0.85fr;gap:26px;align-items:stretch">
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
                <span class="kicker mono" style="color:#c4b5fd">5-PHASE WRITERS ROOM GRAPH</span>
                <span class="badge-green mono">IBM GRANITE 3.1 · SSE LIVE</span>
              </div>
              <svg viewBox="0 0 780 340" width="100%" height="340">
                <defs>
                  <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#8b5cf6"/>
                    <stop offset="100%" stop-color="#38bdf8"/>
                  </linearGradient>
                </defs>
                <path d="M125 90 C 200 90, 210 90, 275 90" stroke="url(#g1)" stroke-width="4" fill="none"/>
                <path d="M405 90 C 470 90, 480 90, 545 90" stroke="url(#g1)" stroke-width="4" fill="none"/>
                <path d="M635 130 C 635 190, 560 220, 485 235" stroke="#a78bfa" stroke-width="4" fill="none"/>
                <path d="M355 235 C 280 235, 260 235, 200 235" stroke="#34d399" stroke-width="4" fill="none"/>
                <path d="M420 190 C 420 155, 110 155, 110 130" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="8 6" fill="none"/>

                <rect x="20" y="46" width="175" height="86" rx="16" fill="#1e1b4b" stroke="#a78bfa" stroke-width="2.5"/>
                <text x="107" y="82" text-anchor="middle" fill="#c4b5fd" font-size="14" font-family="Consolas" font-weight="700">PHASE 01</text>
                <text x="107" y="110" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">Story Miner Yui</text>

                <rect x="275" y="46" width="185" height="86" rx="16" fill="#1e1b4b" stroke="#818cf8" stroke-width="2.5"/>
                <text x="367" y="82" text-anchor="middle" fill="#a5b4fc" font-size="14" font-family="Consolas" font-weight="700">PHASE 02</text>
                <text x="367" y="110" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">5-Angle Enricher</text>

                <rect x="545" y="46" width="210" height="86" rx="16" fill="#1e1b4b" stroke="#38bdf8" stroke-width="2.5"/>
                <text x="650" y="82" text-anchor="middle" fill="#7dd3fc" font-size="14" font-family="Consolas" font-weight="700">PHASE 03 · RAG</text>
                <text x="650" y="110" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">8-Layer Forge</text>

                <rect x="355" y="190" width="205" height="90" rx="16" fill="#2e1065" stroke="#f59e0b" stroke-width="2.5"/>
                <text x="457" y="226" text-anchor="middle" fill="#fcd34d" font-size="14" font-family="Consolas" font-weight="700">DEBATE LOOP &lt; 35</text>
                <text x="457" y="256" text-anchor="middle" fill="#fff" font-size="21" font-weight="800">Validator 43/50</text>

                <rect x="20" y="190" width="210" height="90" rx="16" fill="#064e3b" stroke="#34d399" stroke-width="2.5"/>
                <text x="125" y="226" text-anchor="middle" fill="#6ee7b7" font-size="14" font-family="Consolas" font-weight="700">PHASE 05 · HITL</text>
                <text x="125" y="256" text-anchor="middle" fill="#fff" font-size="21" font-weight="800">Inline ScriptCards</text>
              </svg>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:10px">
                <div style="background:rgba(124,58,237,0.16);border:1px solid rgba(167,139,250,0.3);border-radius:14px;padding:14px 16px">
                  <div class="mono muted" style="font-size:13px">BOOK CORPUS</div>
                  <div style="font-size:28px;font-weight:800;margin-top:4px">28 Books</div>
                </div>
                <div style="background:rgba(79,70,229,0.16);border:1px solid rgba(129,140,248,0.3);border-radius:14px;padding:14px 16px">
                  <div class="mono muted" style="font-size:13px">EMBEDDINGS</div>
                  <div style="font-size:28px;font-weight:800;margin-top:4px">BGE-M3 1024d</div>
                </div>
                <div style="background:rgba(16,185,129,0.14);border:1px solid rgba(52,211,153,0.3);border-radius:14px;padding:14px 16px">
                  <div class="mono muted" style="font-size:13px">RUBRIC SCORE</div>
                  <div style="font-size:28px;font-weight:800;margin-top:4px;color:#6ee7b7">43 / 50</div>
                </div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:20px">
              <div class="card" style="flex:1">
                <div class="kicker mono" style="color:#a78bfa;margin-bottom:14px">INLINE SCRIPTCARD // SCENE 01</div>
                <div style="font-size:24px;font-weight:800;margin-bottom:10px">The Cold Open Hook</div>
                <div style="font-size:17px;line-height:1.55;color:#cbd5e1;margin-bottom:18px">
                  Retrieved narrative tension arc from McKee Ch. 4 &amp; Truby Beat #3 with GPU cosine topic-shift preservation.
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <span class="pill mono" style="font-size:13px">YouTube</span>
                  <span class="pill mono" style="font-size:13px">TikTok</span>
                  <span class="pill mono" style="font-size:13px">Podcast</span>
                </div>
              </div>
              <div class="card">
                <div class="kicker mono" style="color:#38bdf8;margin-bottom:10px">RETRIEVAL PRECISION</div>
                <div style="height:14px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden;margin-bottom:10px">
                  <div style="width:92%;height:100%;background:linear-gradient(90deg,#7c3aed,#38bdf8)"></div>
                </div>
                <div class="mono muted" style="font-size:14px">8-Layer Semantic Chunking · Sub-second Qdrant</div>
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    file: 's2smfg.png',
    html: shellHtml({
      bg1: '#431407',
      bg2: '#160d0a',
      accent: '#ea580c',
      accent2: '#f59e0b',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#fed7aa">s2s-manufacturing // plant-mes-oee.live</div>
            <span class="pill mono">AHM · INOAC · EXPORT</span>
          </div>
          <div style="padding:34px;display:grid;grid-template-columns:1.15fr 1fr;gap:26px">
            <div style="display:flex;flex-direction:column;gap:20px">
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
                <div class="card">
                  <div class="kicker mono" style="color:#fb923c">LIVE OEE</div>
                  <div class="big-num" style="margin-top:8px;color:#fff">94.6%</div>
                  <div class="mono" style="font-size:13px;color:#6ee7b7;margin-top:6px">+3.2% Shift A</div>
                </div>
                <div class="card">
                  <div class="kicker mono" style="color:#fbbf24">AVAILABILITY</div>
                  <div class="big-num" style="margin-top:8px">97.1%</div>
                  <div class="mono muted" style="font-size:13px;margin-top:6px">14 / 14 Machines</div>
                </div>
                <div class="card">
                  <div class="kicker mono" style="color:#34d399">QUALITY OK</div>
                  <div class="big-num" style="margin-top:8px">99.4%</div>
                  <div class="mono muted" style="font-size:13px;margin-top:6px">CAPA Zero Open</div>
                </div>
              </div>
              <div class="card" style="flex:1">
                <div class="kicker mono" style="color:#fdba74;margin-bottom:18px">SINGLE-QR END-TO-END PART LINEAGE</div>
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
                  <div style="background:rgba(234,88,12,0.16);border:1px solid rgba(251,146,60,0.4);border-radius:14px;padding:16px">
                    <div class="mono" style="font-size:12px;color:#fdba74">01 RAW</div>
                    <div style="font-size:19px;font-weight:800;margin-top:6px">Resin Lot</div>
                    <div class="mono muted" style="font-size:12px;margin-top:4px">SUP-0881</div>
                  </div>
                  <div style="background:rgba(234,88,12,0.16);border:1px solid rgba(251,146,60,0.4);border-radius:14px;padding:16px">
                    <div class="mono" style="font-size:12px;color:#fdba74">02 MOLD</div>
                    <div style="font-size:19px;font-weight:800;margin-top:6px">Inject M-14</div>
                    <div class="mono muted" style="font-size:12px;margin-top:4px">Shift A · Op#12</div>
                  </div>
                  <div style="background:rgba(16,185,129,0.16);border:1px solid rgba(52,211,153,0.4);border-radius:14px;padding:16px">
                    <div class="mono" style="font-size:12px;color:#6ee7b7">03 OQC</div>
                    <div style="font-size:19px;font-weight:800;margin-top:6px">AHM Pass</div>
                    <div class="mono muted" style="font-size:12px;margin-top:4px">100% Verified</div>
                  </div>
                  <div style="background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.4);border-radius:14px;padding:16px">
                    <div class="mono" style="font-size:12px;color:#7dd3fc">04 FLEET</div>
                    <div style="font-size:19px;font-weight:800;margin-top:6px">SPK GPS</div>
                    <div class="mono muted" style="font-size:12px;margin-top:4px">En Route</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="kicker mono" style="color:#fb923c">SCAN-TO-DISPATCH QR MATRIX</span>
                <span class="badge-green mono">FLUTTER BRIDGE</span>
              </div>
              <div style="display:flex;justify-content:center;align-items:center;padding:18px 0">
                <svg viewBox="0 0 260 260" width="230" height="230">
                  <rect x="10" y="10" width="240" height="240" rx="22" fill="#0c1220" stroke="#fb923c" stroke-width="3"/>
                  <rect x="36" y="36" width="56" height="56" rx="8" fill="none" stroke="#fff" stroke-width="8"/>
                  <rect x="52" y="52" width="24" height="24" rx="4" fill="#fb923c"/>
                  <rect x="168" y="36" width="56" height="56" rx="8" fill="none" stroke="#fff" stroke-width="8"/>
                  <rect x="184" y="52" width="24" height="24" rx="4" fill="#fb923c"/>
                  <rect x="36" y="168" width="56" height="56" rx="8" fill="none" stroke="#fff" stroke-width="8"/>
                  <rect x="52" y="184" width="24" height="24" rx="4" fill="#fb923c"/>
                  <rect x="114" y="42" width="20" height="20" fill="#e2e8f0"/>
                  <rect x="114" y="76" width="20" height="44" fill="#e2e8f0"/>
                  <rect x="44" y="114" width="50" height="20" fill="#e2e8f0"/>
                  <rect x="148" y="114" width="70" height="20" fill="#fb923c"/>
                  <rect x="114" y="148" width="26" height="26" fill="#e2e8f0"/>
                  <rect x="158" y="156" width="56" height="56" rx="6" fill="#1e293b" stroke="#fb923c" stroke-width="4"/>
                  <line x1="20" y1="130" x2="240" y2="130" stroke="#fb923c" stroke-width="4"/>
                </svg>
              </div>
              <div class="mono" style="font-size:15px;color:#cbd5e1;text-align:center">
                QR#MWT-2026-09481 · Laravel 12 + MySQL + Flutter Print/GPS
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    file: 'kitsu.png',
    html: shellHtml({
      bg1: '#083344',
      bg2: '#07131e',
      accent: '#06b6d4',
      accent2: '#0284c7',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#a5f3fc">kitsu-gateway // omnichannel-outbox.go</div>
            <span class="pill mono">HMAC-SHA256 · GO FIBER</span>
          </div>
          <div style="padding:36px;display:grid;grid-template-columns:1.25fr 0.9fr;gap:28px;align-items:center">
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
                <span class="kicker mono" style="color:#67e8f9">MULTI-CHANNEL TARGET FAN-OUT</span>
                <span class="badge-green mono">12ms MEDIAN DISPATCH</span>
              </div>
              <svg viewBox="0 0 740 380" width="100%" height="380">
                <path d="M210 190 C 310 190, 320 65, 440 65" stroke="#22d3ee" stroke-width="4" fill="none"/>
                <path d="M210 190 C 310 190, 320 148, 440 148" stroke="#38bdf8" stroke-width="4" fill="none"/>
                <path d="M210 190 C 310 190, 320 232, 440 232" stroke="#818cf8" stroke-width="4" fill="none"/>
                <path d="M210 190 C 310 190, 320 315, 440 315" stroke="#34d399" stroke-width="4" fill="none"/>

                <rect x="20" y="128" width="200" height="124" rx="22" fill="#083344" stroke="#22d3ee" stroke-width="3"/>
                <text x="120" y="176" text-anchor="middle" fill="#67e8f9" font-size="15" font-family="Consolas" font-weight="700">KITSU CORE</text>
                <text x="120" y="210" text-anchor="middle" fill="#fff" font-size="24" font-weight="800">Outbox API</text>
                <text x="120" y="236" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="Consolas">Go Fiber + PG</text>

                <rect x="440" y="30" width="280" height="68" rx="16" fill="#0f2937" stroke="#22d3ee" stroke-width="2"/>
                <text x="466" y="61" fill="#fff" font-size="20" font-weight="800">WhatsApp (whatsmeow)</text>
                <text x="466" y="84" fill="#67e8f9" font-size="13" font-family="Consolas">Isolated SQLite /session.db</text>

                <rect x="440" y="114" width="280" height="68" rx="16" fill="#0f2937" stroke="#38bdf8" stroke-width="2"/>
                <text x="466" y="145" fill="#fff" font-size="20" font-weight="800">Telegram Bot Stream</text>
                <text x="466" y="168" fill="#7dd3fc" font-size="13" font-family="Consolas">Webhook + Retry Queue</text>

                <rect x="440" y="198" width="280" height="68" rx="16" fill="#0f2937" stroke="#818cf8" stroke-width="2"/>
                <text x="466" y="229" fill="#fff" font-size="20" font-weight="800">Discord &amp; Slack Hooks</text>
                <text x="466" y="252" fill="#a5b4fc" font-size="13" font-family="Consolas">Signed kts_whsec_***</text>

                <rect x="440" y="282" width="280" height="68" rx="16" fill="#0f2937" stroke="#34d399" stroke-width="2"/>
                <text x="466" y="313" fill="#fff" font-size="20" font-weight="800">Transactional SMTP</text>
                <text x="466" y="336" fill="#6ee7b7" font-size="13" font-family="Consolas">Replay-Protected Delivery</text>
              </svg>
            </div>
            <div style="display:flex;flex-direction:column;gap:20px">
              <div class="card">
                <div class="kicker mono" style="color:#67e8f9;margin-bottom:12px">HOSTED CONNECT LINK</div>
                <div class="mono" style="background:#050b14;padding:14px 16px;border-radius:12px;border:1px solid rgba(34,211,238,0.35);font-size:15px;color:#67e8f9;margin-bottom:14px">
                  GET /api/v1/sessions/:id/qr-stream
                </div>
                <div style="font-size:17px;color:#cbd5e1;line-height:1.5">
                  Headless SSE QR pairing + single-use expiring hosted links with zero cross-tenant device collision.
                </div>
              </div>
              <div class="card">
                <div class="kicker mono" style="color:#38bdf8;margin-bottom:10px">SDK ECOSYSTEM</div>
                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
                  <span class="pill mono">Go Fiber</span>
                  <span class="pill mono">Next.js 15</span>
                  <span class="pill mono">Python SDK</span>
                  <span class="pill mono">Docker</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    file: 'membera.png',
    html: shellHtml({
      bg1: '#172554',
      bg2: '#090e24',
      accent: '#2563eb',
      accent2: '#4f46e5',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#bfdbfe">membera-saas // dual-track-rbac &amp; oklch-engine</div>
            <span class="pill mono">GO 1.23 · REACT 19 PWA</span>
          </div>
          <div style="padding:34px;display:grid;grid-template-columns:1.1fr 1fr;gap:26px">
            <div style="display:flex;flex-direction:column;gap:20px">
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
                  <span class="kicker mono" style="color:#93c5fd">DUAL-TRACK ACCESS CONTROL</span>
                  <span class="badge-green mono">19 PERMISSIONS</span>
                </div>
                <div class="mono" style="background:#060c1d;padding:16px 18px;border-radius:14px;border:1px solid rgba(96,165,250,0.4);font-size:16px;color:#93c5fd;margin-bottom:16px">
                  TenantHasCapability(tier) &amp;&amp; UserHasPermission(rbac)
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
                  <div style="background:rgba(37,99,235,0.18);border:1px solid rgba(96,165,250,0.35);border-radius:12px;padding:14px">
                    <div class="mono muted" style="font-size:12px">TIER 01</div>
                    <div style="font-size:19px;font-weight:800;margin-top:4px">Starter</div>
                  </div>
                  <div style="background:rgba(37,99,235,0.28);border:1px solid rgba(96,165,250,0.55);border-radius:12px;padding:14px">
                    <div class="mono" style="font-size:12px;color:#93c5fd">TIER 02</div>
                    <div style="font-size:19px;font-weight:800;margin-top:4px">Growth</div>
                  </div>
                  <div style="background:rgba(79,70,229,0.32);border:1px solid rgba(129,140,248,0.65);border-radius:12px;padding:14px">
                    <div class="mono" style="font-size:12px;color:#c7d2fe">TIER 03</div>
                    <div style="font-size:19px;font-weight:800;margin-top:4px">Enterprise</div>
                  </div>
                </div>
              </div>
              <div class="card">
                <div class="kicker mono" style="color:#93c5fd;margin-bottom:14px">HEX-TO-OKLCH WHITE-LABEL THEME ENGINE</div>
                <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;height:68px">
                  <div style="border-radius:12px;background:#dbeafe"></div>
                  <div style="border-radius:12px;background:#93c5fd"></div>
                  <div style="border-radius:12px;background:#3b82f6"></div>
                  <div style="border-radius:12px;background:#1a2ffb;border:2px solid #fff"></div>
                  <div style="border-radius:12px;background:#1e40af"></div>
                  <div style="border-radius:12px;background:#172554"></div>
                </div>
                <div class="mono muted" style="font-size:13px;margin-top:12px">Perceptually uniform OKLCH tonal ramps across Staff &amp; Member PWAs</div>
              </div>
            </div>
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="kicker mono" style="color:#6ee7b7">TURNSTILE FIFO CHECK-IN</span>
                <span class="badge-green mono">GATE #02 OPEN</span>
              </div>
              <div style="background:#070e20;border:1px solid rgba(52,211,153,0.45);border-radius:18px;padding:24px;margin:18px 0">
                <div class="mono" style="font-size:14px;color:#6ee7b7">ATOMIC PGSQL TRANSACTION · 18ms</div>
                <div style="font-size:32px;font-weight:800;margin:8px 0">Member Verified</div>
                <div style="font-size:16px;color:#cbd5e1;line-height:1.5">
                  PT Session Pack #A-04 (nearest expiry) deducted -1 in strict FIFO order. Locker #27 assigned automatically.
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                <div style="background:rgba(255,255,255,0.05);border-radius:14px;padding:16px">
                  <div class="mono muted" style="font-size:12px">BACKEND</div>
                  <div style="font-size:20px;font-weight:800;margin-top:4px">Go 1.23 Chi v5</div>
                </div>
                <div style="background:rgba(255,255,255,0.05);border-radius:14px;padding:16px">
                  <div class="mono muted" style="font-size:12px">DATABASE</div>
                  <div style="font-size:20px;font-weight:800;margin-top:4px">PostgreSQL 17</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    file: 'bel-system.png',
    html: shellHtml({
      bg1: '#1e3a8a',
      bg2: '#091124',
      accent: '#2563eb',
      accent2: '#38bdf8',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#bfdbfe">bel-system // hybrid-factory-paging.console</div>
            <span class="pill mono">0ms MP3 · VOICERSS AI TTS</span>
          </div>
          <div style="padding:36px;display:flex;flex-direction:column;gap:24px">
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
                <span class="kicker mono" style="color:#93c5fd">LIVE ACOUSTIC BROADCAST WAVEFORM · ZONE A &amp; B</span>
                <span class="badge-green mono">BROADCASTING · FONNTE WA SENT</span>
              </div>
              <svg viewBox="0 0 1320 210" width="100%" height="210">
                ${Array.from({ length: 54 }, (_, i) => {
                  const n = Math.sin((i / 53) * Math.PI);
                  const h = Math.round(24 + n * 155 * (0.45 + 0.55 * Math.abs(Math.sin(i * 0.72))));
                  const y = Math.round(105 - h / 2);
                  const fill = i % 3 === 0 ? '#60a5fa' : '#2563eb';
                  return `<rect x="${12 + i * 24}" y="${y}" width="14" height="${h}" rx="7" fill="${fill}" opacity="${(0.55 + n * 0.45).toFixed(2)}"/>`;
                }).join('')}
              </svg>
            </div>
            <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:20px">
              <div class="card">
                <div class="kicker mono" style="color:#93c5fd">HYBRID AUDIO ENGINE</div>
                <div style="font-size:24px;font-weight:800;margin:10px 0 8px">Local MP3 -> AI TTS Fallback</div>
                <div style="font-size:16px;color:#cbd5e1;line-height:1.5">
                  Concatenates pre-recorded plant clips first, falls back to VoiceRSS Indonesian "Intan" with number-to-word conversion.
                </div>
              </div>
              <div class="card">
                <div class="kicker mono" style="color:#6ee7b7">WHATSAPP ESCALATION</div>
                <div class="big-num" style="margin:10px 0 6px;color:#6ee7b7">100%</div>
                <div class="mono muted" style="font-size:14px">Fonnte Group Delivery Logged</div>
              </div>
              <div class="card">
                <div class="kicker mono" style="color:#7dd3fc">FACTORY STACK</div>
                <div style="font-size:22px;font-weight:800;margin:10px 0 8px">Laravel + MySQL 8</div>
                <div class="mono muted" style="font-size:14px">Auto Temp-Audio Cleanup &amp; PDF Logbook</div>
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    file: 'bbca-forecast.png',
    html: shellHtml({
      bg1: '#042f2e',
      bg2: '#071417',
      accent: '#14b8a6',
      accent2: '#10b981',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#99f6e4">lstm-quant // multi-asset-forecast.py</div>
            <span class="pill mono">5 TRAINED .H5 MODELS · KERAS</span>
          </div>
          <div style="padding:34px;display:grid;grid-template-columns:1.45fr 0.75fr;gap:26px">
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
                <span class="kicker mono" style="color:#5eead4">LSTM NEURAL TRAJECTORY VS ARIMA BASELINE</span>
                <span class="badge-green mono">YFINANCE LIVE FEED</span>
              </div>
              <svg viewBox="0 0 840 370" width="100%" height="370">
                <defs>
                  <linearGradient id="areaTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.42"/>
                    <stop offset="100%" stop-color="#14b8a6" stop-opacity="0.0"/>
                  </linearGradient>
                </defs>
                <line x1="20" y1="80" x2="820" y2="80" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
                <line x1="20" y1="165" x2="820" y2="165" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
                <line x1="20" y1="250" x2="820" y2="250" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
                <line x1="590" y1="25" x2="590" y2="340" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 6"/>
                <text x="604" y="48" fill="#fcd34d" font-size="14" font-family="Consolas" font-weight="700">LSTM FORECAST HORIZON -&gt;</text>

                <path d="M 30 290 C 120 270, 190 230, 260 245 C 340 260, 410 175, 490 182 C 540 186, 565 145, 590 138 L 810 72 L 810 340 L 30 340 Z" fill="url(#areaTeal)"/>
                <path d="M 30 295 C 130 285, 220 255, 340 245 C 450 235, 530 198, 590 188 L 810 158" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 6" fill="none"/>
                <path d="M 30 290 C 120 270, 190 230, 260 245 C 340 260, 410 175, 490 182 C 540 186, 565 145, 590 138" stroke="#2dd4bf" stroke-width="5" fill="none"/>
                <path d="M 590 138 C 660 116, 735 92, 810 72" stroke="#6ee7b7" stroke-width="6" fill="none"/>
                <circle cx="590" cy="138" r="9" fill="#fff" stroke="#14b8a6" stroke-width="4"/>
                <circle cx="810" cy="72" r="9" fill="#6ee7b7"/>
              </svg>
            </div>
            <div style="display:flex;flex-direction:column;gap:14px">
              <div class="card"><div class="mono" style="color:#5eead4;font-size:13px">IDX EQUITY</div><div style="font-size:24px;font-weight:800;margin-top:4px">BBCA.JK &amp; BBRI.JK</div></div>
              <div class="card"><div class="mono" style="color:#38bdf8;font-size:13px">US TECH</div><div style="font-size:24px;font-weight:800;margin-top:4px">NVDA &amp; AAPL</div></div>
              <div class="card"><div class="mono" style="color:#fbbf24;font-size:13px">CRYPTO</div><div style="font-size:24px;font-weight:800;margin-top:4px">BTC-USD</div></div>
              <div class="card"><div class="mono muted" style="font-size:13px">PIPELINE</div><div style="font-size:18px;font-weight:700;margin-top:4px">Flask · TensorFlow · MinMaxScaler</div></div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    file: 'drowsiness-cv.png',
    html: shellHtml({
      bg1: '#0c4a6e',
      bg2: '#07111e',
      accent: '#0284c7',
      accent2: '#38bdf8',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#bae6fd">drowsiness-cv // mediapipe-face-mesh.stream</div>
            <span class="pill mono">30 FPS · OPENCV + SCIPY</span>
          </div>
          <div style="padding:34px;display:grid;grid-template-columns:1.1fr 1fr;gap:26px;align-items:center">
            <div class="card" style="display:flex;justify-content:center;align-items:center;min-height:430px;position:relative">
              <svg viewBox="0 0 420 400" width="380" height="360">
                <circle cx="210" cy="200" r="165" fill="none" stroke="rgba(56,189,248,0.22)" stroke-width="2" stroke-dasharray="10 8"/>
                <circle cx="210" cy="200" r="120" fill="none" stroke="rgba(56,189,248,0.38)" stroke-width="2"/>
                <polygon points="210,55 315,120 330,225 275,320 210,348 145,320 90,225 105,120" fill="rgba(2,132,199,0.12)" stroke="#38bdf8" stroke-width="2.5"/>
                <polyline points="105,120 210,150 315,120" fill="none" stroke="rgba(125,211,252,0.55)" stroke-width="1.8"/>
                <polyline points="90,225 210,210 330,225" fill="none" stroke="rgba(125,211,252,0.55)" stroke-width="1.8"/>
                <line x1="210" y1="55" x2="210" y2="348" stroke="rgba(125,211,252,0.4)" stroke-width="1.5"/>
                <ellipse cx="155" cy="172" rx="34" ry="15" fill="rgba(56,189,248,0.22)" stroke="#7dd3fc" stroke-width="3"/>
                <circle cx="155" cy="172" r="6" fill="#fff"/>
                <ellipse cx="265" cy="172" rx="34" ry="15" fill="rgba(56,189,248,0.22)" stroke="#7dd3fc" stroke-width="3"/>
                <circle cx="265" cy="172" r="6" fill="#fff"/>
                <ellipse cx="210" cy="272" rx="44" ry="14" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2.5"/>
              </svg>
            </div>
            <div style="display:flex;flex-direction:column;gap:20px">
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="kicker mono" style="color:#7dd3fc">EYE ASPECT RATIO (EAR)</span>
                  <span class="badge-green mono">DRIVER ALERT</span>
                </div>
                <div class="big-num" style="margin:10px 0 8px;color:#38bdf8">0.314</div>
                <div class="mono muted" style="font-size:14px">SciPy Euclidean distance · Threshold &lt; 0.25</div>
              </div>
              <div class="card">
                <div class="kicker mono" style="color:#6ee7b7">MOUTH ASPECT RATIO (MAR)</div>
                <div class="big-num" style="margin:10px 0 8px">0.142</div>
                <div class="mono muted" style="font-size:14px">Real-time yawn detection + Pygame acoustic alarm</div>
              </div>
              <div class="card">
                <div class="kicker mono" style="color:#cbd5e1">VISION PIPELINE</div>
                <div style="font-size:20px;font-weight:800;margin-top:6px">468 MediaPipe Landmarks · Flask MJPEG</div>
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
  {
    file: 'remodio.png',
    html: shellHtml({
      bg1: '#3b0764',
      bg2: '#11091f',
      accent: '#9333ea',
      accent2: '#ec4899',
      body: `
        <div class="window">
          <div class="win-bar">
            <div class="dots">
              <span class="dot" style="background:#f87171"></span>
              <span class="dot" style="background:#fbbf24"></span>
              <span class="dot" style="background:#34d399"></span>
            </div>
            <div class="mono" style="font-size:16px;color:#e9d5ff">remodio-engine // storyboard-composition.tsx</div>
            <span class="pill mono">REMOTION 4 · ZOD 4 · 60 FPS</span>
          </div>
          <div style="padding:34px;display:flex;flex-direction:column;gap:22px">
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
              <div class="card" style="border-color:rgba(192,132,252,0.5)">
                <div class="mono" style="font-size:13px;color:#d8b4fe">SCENE 01 · 00:00 - 00:04</div>
                <div style="font-size:24px;font-weight:800;margin:8px 0">Kinetic Opening Hook</div>
                <div class="mono muted" style="font-size:14px">spring() + interpolate()</div>
              </div>
              <div class="card" style="border-color:rgba(244,114,182,0.55)">
                <div class="mono" style="font-size:13px;color:#f9a8d4">SCENE 02 · 00:04 - 00:18</div>
                <div style="font-size:24px;font-weight:800;margin:8px 0">Product UI Motion</div>
                <div class="mono muted" style="font-size:14px">Zod-Validated Storyboard JSON</div>
              </div>
              <div class="card" style="border-color:rgba(56,189,248,0.5)">
                <div class="mono" style="font-size:13px;color:#7dd3fc">SCENE 03 · 00:18 - 00:30</div>
                <div style="font-size:24px;font-weight:800;margin:8px 0">VoiceStudio Narration</div>
                <div class="mono muted" style="font-size:14px">scripts/generate-tts.ts</div>
              </div>
            </div>
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
                <span class="kicker mono" style="color:#e9d5ff">DETERMINISTIC MULTI-TRACK TIMELINE · FRAME 0428 / 1800</span>
                <span class="badge-green mono">60 FPS RENDER READY</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:14px">
                <div style="display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:center">
                  <span class="mono muted" style="font-size:14px">V1 // VISUALS</span>
                  <div style="display:grid;grid-template-columns:1.1fr 1.8fr 1.2fr;gap:8px;height:44px">
                    <div style="background:linear-gradient(90deg,#7e22ce,#a855f7);border-radius:10px;display:flex;align-items:center;padding:0 14px;font-weight:700;font-size:14px">01 Hook</div>
                    <div style="background:linear-gradient(90deg,#9333ea,#ec4899);border-radius:10px;display:flex;align-items:center;padding:0 14px;font-weight:700;font-size:14px">02 Feature Walkthrough</div>
                    <div style="background:linear-gradient(90deg,#4f46e5,#06b6d4);border-radius:10px;display:flex;align-items:center;padding:0 14px;font-weight:700;font-size:14px">03 CTA Outro</div>
                  </div>
                </div>
                <div style="display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:center">
                  <span class="mono muted" style="font-size:14px">A1 // TTS VOICE</span>
                  <div style="height:44px;background:rgba(147,51,234,0.24);border:1px solid rgba(192,132,252,0.45);border-radius:10px;display:flex;align-items:center;padding:0 16px;gap:6px">
                    ${Array.from({ length: 42 }, (_, i) => {
                      const h = 10 + Math.round(22 * Math.abs(Math.sin(i * 0.65)));
                      return `<span style="width:12px;height:${h}px;background:#d8b4fe;border-radius:4px;opacity:0.85"></span>`;
                    }).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `,
    }),
  },
];

for (const cover of COVERS) {
  const htmlPath = path.join(TMP_DIR, cover.file.replace('.png', '.html'));
  const outPath = path.join(OUT_DIR, cover.file);
  fs.writeFileSync(htmlPath, cover.html, 'utf8');
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1600,1000',
      `--screenshot=${outPath}`,
      `file:///${htmlPath.replace(/\\/g, '/')}`,
    ],
    { stdio: 'pipe' },
  );
  console.log(`Rendered ${cover.file}`);
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
