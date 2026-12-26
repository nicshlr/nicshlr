// Renders the profile README cards (assets/cards/*.png) from HTML/CSS with headless Chrome.
// PNGs instead of SVGs so the app icons and the Steam art render everywhere on GitHub.
// Usage: node scripts/cards/build.mjs   (set CHROME to override the Chrome path)
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(here, '../../assets/cards')
const tmp = join(here, '.tmp')
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const img = (name) => pathToFileURL(join(here, 'img', name)).href
const icon = (name, color) =>
  readFileSync(join(here, 'icons', `${name}.svg`), 'utf8')
    .replace(/<title>.*?<\/title>/, '')
    .replace('<svg ', `<svg fill="${color}" `)

// Lucide-style line glyphs for the projects without an app icon
const glyph = {
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7v10M18 11c0 4-6 3-11 6"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
}
const lineIcon = (name, color, size = 26) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyph[name]}</svg>`

const arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>'

const base = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: transparent; }
  body { font-family: 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif; color: #e2e8f0; -webkit-font-smoothing: antialiased; }
  .mono { font-family: 'Cascadia Code', Consolas, ui-monospace, monospace; }
  .frame { border-radius: 20px; padding: 1px; height: 100vh;
    background: linear-gradient(135deg, rgba(100,255,218,.55), rgba(255,255,255,.07) 38%, rgba(255,255,255,.05) 62%, rgba(124,58,237,.6)); }
  .inner { height: 100%; border-radius: 19px; position: relative; overflow: hidden;
    background:
      radial-gradient(90% 70% at 0% 0%, var(--glow-a, rgba(100,255,218,.11)), transparent 60%),
      radial-gradient(80% 90% at 100% 100%, var(--glow-b, rgba(124,58,237,.20)), transparent 60%),
      #0d0d17; }
  .grain { position: absolute; inset: 0; opacity: .5;
    background-image: radial-gradient(rgba(255,255,255,.05) 1px, transparent 1px); background-size: 18px 18px;
    mask-image: linear-gradient(135deg, #000, transparent 55%); }
  .num { font-size: 13px; letter-spacing: .08em; color: rgba(226,232,240,.36); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { font-size: 11.5px; padding: 4px 10px; border-radius: 999px; color: #64ffda;
    background: rgba(100,255,218,.07); border: 1px solid rgba(100,255,218,.2); }
  .chip.dim { color: #a3acc9; background: rgba(255,255,255,.04); border-color: rgba(255,255,255,.1); }
  .desc { color: #8892b0; line-height: 1.55; }
  .cta { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 13px; color: #e2e8f0; white-space: nowrap; }
  .cta svg { color: #64ffda; }
`

function page(width, height, body, extraCss = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${base}${extraCss}</style></head>
<body style="width:${width}px;height:${height}px">${body}</body></html>`
}

// ---------- featured release ----------
function featured() {
  const css = `
    .inner { --glow-a: rgba(255,176,64,.16); --glow-b: rgba(124,58,237,.22); display: flex; gap: 26px; padding: 24px; align-items: center; }
    .art { width: 410px; height: 192px; border-radius: 14px; flex: none; background: url('${img('lanternhold-steam-header.jpg')}') center/cover;
      box-shadow: 0 0 0 1px rgba(255,255,255,.1), 0 18px 50px -12px rgba(255,170,60,.45), 0 0 80px -20px rgba(255,170,60,.35); }
    .col { flex: 1; display: flex; flex-direction: column; gap: 11px; min-width: 0; position: relative; }
    .top { display: flex; justify-content: space-between; align-items: center; white-space: nowrap; }
    .pill { display: inline-flex; align-items: center; gap: 8px; font-size: 11.5px; font-weight: 700; letter-spacing: .12em;
      color: #64ffda; padding: 5px 12px 5px 10px; border-radius: 999px; background: rgba(100,255,218,.09); border: 1px solid rgba(100,255,218,.28); }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: #64ffda; box-shadow: 0 0 0 3px rgba(100,255,218,.18), 0 0 12px #64ffda; }
    h1 { font-size: 38px; font-weight: 800; letter-spacing: -.02em; line-height: 1;
      background: linear-gradient(120deg, #ffe3a3, #ffb347 55%, #ff8a3d); -webkit-background-clip: text; color: transparent; }
    .desc { font-size: 14px; }
    .row { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 3px; }
    .btn { display: inline-flex; align-items: center; gap: 8px; background: #64ffda; color: #0c0c14; font-weight: 700; font-size: 13.5px;
      padding: 9px 14px; border-radius: 10px; box-shadow: 0 8px 26px -8px rgba(100,255,218,.7); white-space: nowrap; }
    .btn svg { width: 16px; height: 16px; }
  `
  return page(840, 258, `
<div class="frame"><div class="inner"><div class="grain"></div>
  <div class="art"></div>
  <div class="col">
    <div class="top"><span class="pill"><span class="dot"></span>OUT NOW ON STEAM</span><span class="num mono">WIN · MAC · LINUX</span></div>
    <h1>Lanternhold</h1>
    <p class="desc">A cozy action-defense RPG where you are the town's only tower. Guard a singing drill against waves of shadows and forge your own build between dives.</p>
    <div class="row">
      <div class="chips"><span class="chip">Java</span><span class="chip">libGDX</span></div>
      <span class="btn">${icon('steam', '#0c0c14')} Get it on Steam</span>
    </div>
  </div>
</div></div>`, css)
}

// ---------- project cards ----------
const projects = [
  { id: 'tapanova', num: '02', name: 'TapaNova', kind: 'iOS · Android game', logo: { img: 'tapnova.png' }, glow: 'rgba(100,255,218,.14)',
    desc: 'Color-matching arcade game with accessibility focus and smooth 60fps gameplay.',
    tags: ['Flutter', 'Dart', 'Firebase'], cta: 'App Store · Google Play' },
  { id: 'floodix', num: '03', name: 'Floodix', kind: 'iOS puzzle game', logo: { img: 'floodix.png' }, glow: 'rgba(6,182,212,.14)',
    desc: 'Minimalist flood-fill puzzle game: capture the whole board in as few moves as possible.',
    tags: ['Flutter', 'Dart'], cta: 'App Store' },
  { id: 'mevora', num: '04', name: 'Mevora', kind: 'iOS health app', logo: { img: 'mevora.png' }, glow: 'rgba(160,200,170,.14)',
    desc: 'Private symptom diary for mood, sleep, symptoms and medication, with PDF export for doctor visits. All data stays encrypted on the device.',
    tags: ['Flutter', 'Riverpod', 'SQLCipher'], cta: 'App Store' },
  { id: 'website', num: '05', name: 'nicshlr.dev', kind: 'My developer website', logo: { line: 'globe', color: '#a78bfa' }, glow: 'rgba(124,58,237,.16)',
    desc: 'My home base as a developer: projects, live demos, app privacy pages and contact. A fast static Next.js site on Cloudflare Pages.',
    tags: ['Next.js', 'TypeScript', 'Cloudflare'], cta: 'Visit site' },
  { id: 'demos', num: '06', name: 'Demo Showcase', kind: 'Website templates', logo: { line: 'layout', color: '#64ffda' }, glow: 'rgba(100,255,218,.12)',
    desc: 'Interactive website templates for different industries: SaaS, restaurant and creative portfolio.',
    tags: ['Next.js', 'TypeScript', 'Tailwind'], cta: 'nicshlr.dev/#demos' },
  { id: 'cutflow', num: '07', name: 'CutFlow', kind: 'TypeScript monorepo', logo: { line: 'branch', color: '#22d3ee' }, glow: 'rgba(6,182,212,.14)',
    desc: 'Enterprise-grade TypeScript monorepo with advanced tooling, CI/CD pipelines and automated deployments.',
    tags: ['TypeScript', 'Node.js', 'Docker'], cta: null },
]

function projectCard(p) {
  const css = `
    .inner { --glow-a: ${p.glow}; padding: 22px 22px 20px; display: flex; flex-direction: column; }
    .head { display: flex; align-items: center; gap: 14px; }
    .logo { width: 54px; height: 54px; border-radius: 14px; flex: none; display: grid; place-items: center;
      box-shadow: 0 0 0 1px rgba(255,255,255,.1), 0 10px 28px -8px ${p.glow.replace(/[\d.]+\)$/, '.9)')}; }
    .logo img { width: 100%; height: 100%; border-radius: 14px; display: block; }
    .logo.line { background: linear-gradient(135deg, rgba(100,255,218,.12), rgba(124,58,237,.18)); }
    .title { flex: 1; min-width: 0; }
    h2 { font-size: 21px; font-weight: 700; letter-spacing: -.01em; }
    .kind { font-size: 12.5px; color: #718096; margin-top: 2px; }
    .num { align-self: flex-start; }
    .desc { font-size: 13.5px; margin-top: 16px; flex: 1; }
    .foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 8px; }
  `
  const logo = p.logo.img
    ? `<div class="logo"><img src="${img(p.logo.img)}"></div>`
    : `<div class="logo line">${lineIcon(p.logo.line, p.logo.color)}</div>`
  return page(410, 236, `
<div class="frame"><div class="inner"><div class="grain"></div>
  <div class="head">${logo}<div class="title"><h2>${p.name}</h2><div class="kind">${p.kind}</div></div><span class="num mono">${p.num}</span></div>
  <p class="desc">${p.desc}</p>
  <div class="foot">
    <div class="chips">${p.tags.map((t) => `<span class="chip">${t}</span>`).join('')}</div>
    ${p.cta ? `<span class="cta">${p.cta} ${arrow}</span>` : ''}
  </div>
</div></div>`, css)
}

// ---------- experience timeline ----------
const jobs = [
  { when: 'Jul 2023 – Present', role: 'Software Developer', where: 'Private Bank, Luxembourg', now: true,
    desc: 'Secure financial applications in an enterprise environment with Jenkins CI/CD pipelines and strict security standards.' },
  { when: 'Jul 2021 – Jul 2023', role: 'Software Developer', where: 'Luxembourg Tech Company',
    desc: 'Scalable Angular web applications for international clients; led feature development cycles.' },
  { when: 'Aug 2018 – Jun 2021', role: 'Software Development Trainee', where: 'Healthcare Technology',
    desc: 'Reliable, user-critical healthcare applications built with Angular.' },
]

function timeline() {
  const css = `
    .inner { padding: 28px 30px 26px 30px; }
    .rail { position: absolute; left: 41px; top: 40px; bottom: 44px; width: 2px; border-radius: 2px;
      background: linear-gradient(#64ffda, #7c3aed 70%, rgba(124,58,237,.15)); }
    .job { position: relative; padding-left: 40px; }
    .job + .job { margin-top: 22px; }
    .node { position: absolute; left: 4px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: #0d0d17; border: 2px solid #7c3aed; }
    .job.now .node { border-color: #64ffda; background: #64ffda; box-shadow: 0 0 0 5px rgba(100,255,218,.15), 0 0 18px #64ffda; }
    .when { font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: #64ffda; display: flex; align-items: center; gap: 10px; }
    .job:not(.now) .when { color: #a78bfa; }
    .badge { font-size: 10.5px; letter-spacing: .1em; color: #0c0c14; background: #64ffda; border-radius: 999px; padding: 2px 8px; font-weight: 700; }
    h3 { font-size: 18px; font-weight: 700; margin-top: 5px; }
    h3 span { color: #8892b0; font-weight: 500; }
    .desc { font-size: 13.5px; margin-top: 3px; }
  `
  return page(840, 294, `
<div class="frame"><div class="inner"><div class="grain"></div><div class="rail"></div>
  ${jobs.map((j) => `
  <div class="job${j.now ? ' now' : ''}"><span class="node"></span>
    <div class="when mono">${j.when}${j.now ? '<span class="badge">NOW</span>' : ''}</div>
    <h3>${j.role} <span>· ${j.where}</span></h3>
    <p class="desc">${j.desc}</p>
  </div>`).join('')}
</div></div>`, css)
}

// ---------- stack ----------
const stack = [
  ['Java', 'openjdk', '#f89820'], ['React', 'react', '#61dafb'], ['Flutter', 'flutter', '#54c5f8'],
  ['Dart', 'dart', '#2cb7f6'], ['Next.js', 'nextdotjs', '#ffffff'], ['TypeScript', 'typescript', '#3178c6'],
  ['Node.js', 'nodedotjs', '#5fa04e'], ['Tailwind', 'tailwindcss', '#38bdf8'], ['SQL', null, '#a78bfa'],
]
const also = [['Angular', 'angular', '#e23237'], ['Jenkins', 'jenkins', '#d24939']]

function stackCard() {
  const css = `
    .inner { padding: 24px 26px; display: flex; flex-direction: column; gap: 16px; }
    .grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; position: relative; }
    .tech { width: 147px; display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 12px; font-size: 14.5px; font-weight: 600;
      background: rgba(255,255,255,.035); border: 1px solid rgba(255,255,255,.08); }
    .tech svg { width: 22px; height: 22px; flex: none; }
    .also { font-size: 13px; color: #718096; display: flex; align-items: center; gap: 14px; position: relative; }
    .also span { display: inline-flex; align-items: center; gap: 7px; color: #a3acc9; }
    .also svg { width: 15px; height: 15px; }
  `
  const tile = ([name, slug, color]) =>
    `<div class="tech" style="box-shadow: inset 0 -2px 0 ${color}55">${slug ? icon(slug, color) : lineIcon('database', color, 22)}${name}</div>`
  return page(840, 176, `
<div class="frame"><div class="inner"><div class="grain"></div>
  <div class="grid">${stack.map(tile).join('')}</div>
  <div class="also">Also at work and in earlier roles: ${also.map(([n, s, c]) => `<span>${icon(s, c)}${n}</span>`).join('')}<span>CI/CD</span></div>
</div></div>`, css)
}

// ---------- render ----------
const cards = [
  ['lanternhold', 840, 258, featured()],
  ...projects.map((p) => [p.id, 410, 236, projectCard(p)]),
  ['experience', 840, 316, timeline()],
  ['stack', 840, 176, stackCard()],
]

mkdirSync(out, { recursive: true })
mkdirSync(tmp, { recursive: true })
for (const [name, w, h, html] of cards) {
  const file = join(tmp, `${name}.html`)
  writeFileSync(file, html)
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
    '--default-background-color=00000000', '--allow-file-access-from-files',
    `--window-size=${w},${h}`, `--screenshot=${join(out, `${name}.png`)}`, pathToFileURL(file).href,
  ], { stdio: 'ignore' })
  console.log(`assets/cards/${name}.png`)
}
rmSync(tmp, { recursive: true, force: true })
