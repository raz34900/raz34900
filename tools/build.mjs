// Builds assets/*.png and README.md from projects.json.
// Run from the repo root:  npm install && npm run build
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'fs'

const root = new URL('..', import.meta.url).pathname
const USER = 'raz34900'
const projects = JSON.parse(readFileSync(root + 'projects.json', 'utf8'))
const font = (w) =>
  `@font-face{font-family:A;font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(`${root}tools/fonts/assistant-latin-${w}-normal.woff2`).toString('base64')})}`

const css = ['400', '600', '800'].map(font).join('') + `
*{box-sizing:border-box;margin:0}body{font-family:A}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.55) 1.4px,transparent 1.7px);background-size:20px 20px;opacity:.26;-webkit-mask-image:linear-gradient(to right,transparent 40%,#000 100%)}
.orb{position:absolute;border-radius:50%;filter:blur(2px)}
.hero{width:900px;height:270px;border-radius:22px;position:relative;overflow:hidden;background:linear-gradient(125deg,#241a3d 0%,#4b2f86 55%,#9b6bd6 100%);color:#fff;padding:0 50px;display:flex;flex-direction:column;justify-content:center}
.hero .k{font-size:17px;letter-spacing:.6px;color:#d8c7ff;font-weight:600}
.hero h1{font-size:60px;font-weight:800;line-height:1.05;margin-top:8px}
.hero h1 span{color:#e6d4ff}
.hero p{font-size:23px;color:#ece3ff;margin-top:14px;font-weight:600}
.o1{width:240px;height:240px;right:-50px;top:-70px;background:radial-gradient(circle at 35% 35%,#ffc3e8,#e46fb8 60%,transparent 70%);opacity:.7}
.o2{width:160px;height:160px;right:190px;bottom:-80px;background:radial-gradient(circle at 35% 35%,#c9b6ff,#7b5cd6 60%,transparent 70%);opacity:.75}
.sec{width:900px;height:96px;border-radius:18px;position:relative;overflow:hidden;background:linear-gradient(120deg,#3b2770 0%,#6f4bb8 100%);color:#fff;display:flex;align-items:center;gap:20px;padding:0 30px}
.sec .num{flex:none;width:54px;height:54px;border-radius:50%;background:#f08bd0;color:#2a1846;font-size:26px;font-weight:800;display:grid;place-items:center;box-shadow:0 0 0 6px rgba(255,255,255,.16);position:relative}
.sec h2{font-size:34px;font-weight:800;line-height:1;position:relative}
.sec p{font-size:17px;color:#e3d8ff;margin-top:5px;position:relative}
.card{width:440px;height:270px;border-radius:20px;overflow:hidden;background:#fff;border:1.5px solid #e6e1f0;position:relative;display:flex;flex-direction:column}
.top{height:112px;position:relative;overflow:hidden;padding:20px 24px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.top h2{color:#fff;font-size:32px;font-weight:800;line-height:1;position:relative}
.pill{position:relative;font-size:13.5px;font-weight:600;color:#fff;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.38);border-radius:20px;padding:4px 12px;white-space:nowrap}
.bd{padding:16px 24px 18px;display:flex;flex-direction:column;gap:10px;flex:1}
.bd p{font-size:17.5px;color:#3b3550;line-height:1.4}
.foot{display:flex;align-items:center;justify-content:space-between;margin-top:auto}
.tags{display:flex;gap:7px;flex-wrap:wrap}
.tags span{font-size:13.5px;font-weight:600;color:#4f4866;background:#f3f0f8;border-radius:8px;padding:4px 10px}
.go{font-size:14px;font-weight:800;color:#6f4bb8;white-space:nowrap}
.soon{border:2px dashed #d6cfe6;background:#fbfaff;align-items:center;justify-content:center;text-align:center;gap:10px}
.soon .plus{width:58px;height:58px;border-radius:50%;background:#f0ebfa;color:#9a8fb5;font-size:34px;display:grid;place-items:center}
.soon h3{font-size:24px;font-weight:800;color:#5e5577}.soon p{font-size:16px;color:#9a8fb5}
.award{width:440px;height:150px;border-radius:20px;position:relative;overflow:hidden;display:flex;align-items:center;gap:20px;padding:0 26px;border:1.5px solid var(--b);background:var(--bg)}
.medal{flex:none;width:76px;height:76px;border-radius:50%;background:var(--m);display:grid;place-items:center;color:#fff;font-size:30px;font-weight:800;box-shadow:inset 0 -5px 0 rgba(0,0,0,.12),0 0 0 6px rgba(255,255,255,.7)}
.medal small{font-size:15px;margin-top:-6px}
.award h3{font-size:22px;font-weight:800;color:#2e2640;line-height:1.15}
.award .y{font-size:14px;font-weight:600;color:var(--t);letter-spacing:.4px}
.award p{font-size:16px;color:#5a5270;margin-top:4px;line-height:1.3}`

const card = (p) => `<div class="card"><div class="top" style="background:${p.gradient}"><div class="dots"></div><h2>${p.title}</h2><span class="pill">${p.category}</span></div><div class="bd"><p>${p.description}</p><div class="foot"><div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div>${p.repo ? '<span class="go">View repo →</span>' : ''}</div></div></div>`
const sec = (n, t, s) => `<div class="sec"><div class="dots"></div><div class="num">${n}</div><div><h2>${t}</h2><p>${s}</p></div></div>`
const award = (place, sup, year, title, desc, m, bg, b, t) =>
  `<div class="award" style="--m:${m};--bg:${bg};--b:${b};--t:${t}"><div class="medal"><div style="text-align:center;line-height:1">${place}<small>${sup}</small></div></div><div><div class="y">${year}</div><h3>${title}</h3><p>${desc}</p></div></div>`

const sections = [
  ['about', 'About me', 'Education, focus and interests'],
  ['stack', 'Tech stack', 'Languages, game development and AI'],
  ['projects', 'Featured projects', `${projects.length} projects · games, deep learning and computer vision`],
  ['awards', 'Awards', 'Hackathon wins'],
  ['connect', "Let's connect", 'LinkedIn and email'],
]

const items = [
  ['hero', `<div class="hero"><div class="dots"></div><div class="orb o1"></div><div class="orb o2"></div><div style="position:relative"><div class="k">github.com/${USER}</div><h1>Hi, I'm <span>Raz Natanzon</span></h1><p>Software Engineer · AI Program Manager · Tech Educator</p></div></div>`],
  ...sections.map(([id, t, s], i) => [`sec-${id}`, sec(i + 1, t, s)]),
  ...projects.map((p) => [`card-${p.id}`, card(p)]),
  ['card-soon', `<div class="card soon"><div class="plus">+</div><h3>Next project</h3><p>Coming soon</p></div>`],
  ['award-einstein', award('3', 'rd', 'ALBERT EINSTEIN HACKATHON · 2025', '3rd place', 'A platform that analyzes classroom social dynamics', 'linear-gradient(145deg,#e0a26a,#b5713a)', '#fdf6ef', '#f0dcc8', '#a8662f')],
  ['award-afeka', award('2', 'nd', 'AFEKA HACKATHON · 2024', '2nd place', 'An AI-based system for simulating timed exams', 'linear-gradient(145deg,#c9cfdb,#8e97a8)', '#f6f7fa', '#dfe3ea', '#6c7586')],
]

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 960, height: 400 } })
for (const [name, html] of items) {
  await page.setContent(`<style>${css}</style><div style="padding:10px;display:inline-block">${html}</div>`)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(150)
  await page.locator('.hero, .card, .sec, .award').first().screenshot({ path: `${root}assets/${name}.png`, omitBackground: true })
  console.log('ok', name)
}
await browser.close()

const banner = (id, alt) => `<img src="assets/sec-${id}.png" width="100%" alt="${alt}">`
const cell = (p) => {
  const img = `<img src="assets/card-${p.id}.png" width="49%" alt="${p.title}">`
  return p.repo ? `<a href="https://github.com/${USER}/${p.repo}">${img}</a>` : img
}
const cells = [...projects.map(cell), `<img src="assets/card-soon.png" width="49%" alt="Next project">`]
const rows = []
for (let i = 0; i < cells.length; i += 2) rows.push(`<p align="center">\n  ${cells.slice(i, i + 2).join('\n  ')}\n</p>`)

const badge = (label, color, logo) =>
  `<img src="https://img.shields.io/badge/${encodeURIComponent(label).replace(/-/g, '--')}-${color}?style=for-the-badge&logo=${encodeURIComponent(logo)}&logoColor=white" alt="${label}">`

writeFileSync(root + 'README.md', `<p align="center"><img src="assets/hero.png" width="100%" alt="Hi, I'm Raz Natanzon"></p>

<p align="center">
I'm passionate about the intersection of <b>artificial intelligence</b>, <b>game development</b> and <b>software architecture</b>.<br>
I turn complex technical concepts into robust, user-centric products and educational initiatives.
</p>

<br>

${banner('about', 'About me')}

- **Education:** B.Sc. in Software Engineering, specializing in AI and Machine Learning.
- **Current focus:** Leading technical programs, exploring computer vision and building tactical AI simulations.
- **Interests:** Deep learning, game AI (FSM, A*), data structures, and bridging the gap between R&D and product management.
- **Fun fact:** When I'm not coding or designing complex systems, I'm probably planning my next trip to Iceland, eating sushi, or hanging out with my cats.

<br>

${banner('stack', 'Tech stack')}

<p align="center">
  ${badge('Java', 'ED8B00', 'openjdk')}
  ${badge('Python', '3776AB', 'python')}
  ${badge('C#', '512BD4', 'dotnet')}
  ${badge('C++', '00599C', 'cplusplus')}
  ${badge('Dart', '0175C2', 'dart')}
  <br>
  ${badge('Unity', '222222', 'unity')}
  ${badge('OpenCV', '5C3EE8', 'opencv')}
  ${badge('PyTorch', 'EE4C2C', 'pytorch')}
  ${badge('TensorFlow', 'FF6F00', 'tensorflow')}
  ${badge('Flutter', '02569B', 'flutter')}
</p>

<br>

${banner('projects', 'Featured projects')}

${rows.join('\n\n')}

<br>

${banner('awards', 'Awards')}

<p align="center">
  <img src="assets/award-einstein.png" width="49%" alt="3rd place, Albert Einstein Hackathon 2025">
  <img src="assets/award-afeka.png" width="49%" alt="2nd place, Afeka Hackathon 2024">
</p>

<br>

${banner('connect', "Let's connect")}

<p align="center">
  <a href="https://www.linkedin.com/in/raz-natanzon"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
  <a href="mailto:Raz34900@gmail.com"><img src="https://img.shields.io/badge/Email-6F4BB8?style=for-the-badge&logo=gmail&logoColor=white" alt="Email"></a>
</p>
`)
console.log('README.md written')
