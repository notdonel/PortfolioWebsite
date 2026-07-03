// i will find the One Piece and become King of the Pirates
// ...after i finish this portfolio

(function () {
'use strict';

// the two most important things in this file
const out = document.getElementById('out');
const inp = document.getElementById('inp');

// & is not & — trust me bro
const ESC = s => String(s)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// scroll down like Zoro navigating — always ends up at the bottom eventually
function scrollEnd() { out.scrollTop = out.scrollHeight; }

// make element, insert words, stick it in the terminal. revolutionary stuff.
function add(cls, html) {
  const d = document.createElement('div');
  if (cls)       d.className = cls;
  if (html != null) d.innerHTML = html;
  out.appendChild(d);
  scrollEnd();
  return d;
}

// the silence between words. very poetic.
function blank() {
  const d = document.createElement('div');
  d.className = 'blank';
  out.appendChild(d);
  scrollEnd();
}

// chops HTML into little pieces like Zoro chops everything
function parseHTML(html) {
  const chunks = [];
  const re = /(<[^>]+>)|([^<]+)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m[1]) chunks.push({ tag: true,  v: m[1] });
    else for (const ch of m[2]) chunks.push({ tag: false, v: ch });
  }
  return chunks;
}

// types one letter at a time like i'm writing this at 2AM (i was)
function typeInto(el, html, ms, cb) {
  if (!ms) { el.innerHTML = html; scrollEnd(); if (cb) cb(); return; }
  const chunks = parseHTML(html);
  let i = 0, built = '';
  function tick() {
    if (i >= chunks.length) { if (cb) cb(); return; }
    const c = chunks[i++];
    built += c.v;
    el.innerHTML = built;
    scrollEnd();
    c.tag ? tick() : setTimeout(tick, ms);
  }
  tick();
}

// "are we there yet" — every item in the queue, probably
let printing = false;

function printItems(items, done) {
  printing = true;
  inp.disabled = true;
  let i = 0;
  function next() {
    if (i >= items.length) {
      printing = false;
      inp.disabled = false;
      inp.focus();
      scrollEnd();
      if (done) done();
      return;
    }
    const item = items[i++];
    setTimeout(() => renderItem(item, next), item.delay || 0);
  }
  next();
}

// the big switch. like Luffy switching from "I'm gonna be Pirate King"
// to actually doing it. except this actually works.
function renderItem(item, cb) {
  switch (item.t) {

    case 'blank': blank(); cb(); break;

    case 'raw':
      add(item.cls || 'ln', item.html || '');
      cb(); break;

    case 'type': {
      const d = add('ln ' + (item.cls || ''));
      typeInto(d, item.html, item.ms || 0, cb);
      break;
    }

    // this one has an underline. fancy.
    case 'head': {
      const d = add('ln sec');
      typeInto(d, item.v, 20, cb);
      break;
    }

    // not quite a header, not quite normal — the Nami of line types
    case 'sub': {
      const d = add('ln sub');
      typeInto(d, item.v, 14, cb);
      break;
    }

    case 'text': {
      const d = add('ln txt');
      typeInto(d, item.v, item.ms != null ? item.ms : 8, cb);
      break;
    }

    // whispers
    case 'dim': {
      const d = add('ln dim');
      typeInto(d, item.v, 6, cb);
      break;
    }

    // "here's the menu. i won't explain further."
    case 'cmd':
      add('ln',
        `  <span class="g2c" style="display:inline-block;min-width:clamp(80px,18vw,110px)">${ESC(item.k)}</span>` +
        `<span class="dim">— ${ESC(item.d)}</span>`
      );
      cb(); break;

    // i spent way too long deciding how many blocks = 100%.
    // it's 18. the answer is 18. i don't know why.
    case 'skill': {
      const filled = Math.round(Math.min(item.p, 100) / 100 * 18);
      add('ln sr',
        `<span class="sn">${ESC(item.n)}</span>` +
        `<span class="sf">${'█'.repeat(filled)}</span>` +
        `<span class="se">${'░'.repeat(18 - filled)}</span>` +
        `<span class="sp">${item.p}%</span>`
      );
      cb(); break;
    }

    case 'link':
      add('ln',
        `<span class="g2c" style="display:inline-block;min-width:80px">${ESC(item.label)}</span>` +
        `  <a href="${item.href}" target="_blank" rel="noopener noreferrer">${ESC(item.display)}</a>`
      );
      cb(); break;

    // project cards — like wanted posters but for ships i built.
    // using a <table> for label/value rows because CSS grid kept collapsing.
    // sometimes the old ways are the right ways.
    case 'proj': {
      const status = item.active
        ? `<span class="pulse" style="color:var(--amber)">● IN PROGRESS</span>`
        : `<span class="g2c">✓ SHIPPED</span>`;

      const rows = [
        ['what', item.what],
        ['role', item.role],
        ['why',  item.why ],
        ['hard', item.hard],
      ].map(([l, v]) =>
        `<tr><td class="lbl">${l}:</td><td class="val">${ESC(v)}</td></tr>`
      ).join('');

      const tags  = item.stack.map(s => `<span class="tag">${ESC(s)}</span>`).join('');
      const links = [];
      if (item.demo) links.push(`<a href="${item.demo}" target="_blank" rel="noopener">demo ↗</a>`);
      if (item.repo) links.push(`<a href="${item.repo}" target="_blank" rel="noopener">github ↗</a>`);

      const card = add('proj-card');
      card.innerHTML =
        `<div class="proj-title">${ESC(item.name)}  ${status}</div>` +
        `<table class="proj-table"><tbody>${rows}</tbody></table>` +
        `<div class="proj-tags">${tags}</div>` +
        (links.length ? `<div class="proj-links">${links.join('  ')}</div>` : '');

      const hr = document.createElement('hr');
      hr.className = 'proj-sep';
      out.appendChild(hr);
      scrollEnd();
      cb();
      break;
    }

    default: cb();
  }
}

// ----------------------------------------------------------------
// THE CONTENT
// if you're a recruiter reading this source code: hi. hire me.
// ----------------------------------------------------------------

const PAGES = {

  intro: [
    { t:'blank' },
    { t:'text', v:"I'm Don'EL — a software engineer who builds apps that get used.", ms:10 },
    { t:'text', v:'I work across web and mobile: React, Node, Firebase, Kotlin, Flutter.', ms:8 },
    { t:'text', v:'Currently open to full-time roles, freelance, and remote work.', ms:8 },
    { t:'blank' },
    { t:'text', v:"I write clean code, care about good UX, and won't ghost you.", ms:8 },
    { t:'blank' },
    { t:'dim',  v:"Type 'help' to see all commands." },
    { t:'blank' },
  ],

  // yes i put the commands in order. no i don't regret it.
  help: [
    { t:'blank' },
    { t:'head', v:'COMMANDS' },
    { t:'blank' },
    { t:'cmd', k:'intro',    d:"who I am & what I'm looking for" },
    { t:'cmd', k:'projects', d:'key projects — what, why, how'   },
    { t:'cmd', k:'skills',   d:'languages, frameworks & tools'   },
    { t:'cmd', k:'about',    d:'background, personality, interests' },
    { t:'cmd', k:'contact',  d:'how to reach me'                 },
    { t:'cmd', k:'resume',   d:'download my CV'                  },
    { t:'cmd', k:'clear',    d:'clear the screen  (alias: cls)'  },
    { t:'cmd', k:'help',     d:'show this screen'                },
    { t:'blank' },
    { t:'dim', v:'↑ ↓ — history   Tab — autocomplete' },
    { t:'blank' },
  ],

  projects: [
    { t:'blank' },
    { t:'head', v:'PROJECTS' },
    { t:'blank' },
    { t:'proj', active:true,
      name: 'Visa Alerts App',
      what: 'Notifies users of visa appointment availability, status changes, and deadlines in real time.',
      role: 'Solo — design, frontend & backend',
      why:  'Visa appointment hunting is genuinely painful. Wanted to kill the manual refresh loop.',
      hard: 'Reliable push delivery cross-platform without destroying battery life.',
      stack:['React Native','Node.js','Firebase','Push Notifications'],
      repo:'https://github.com/notdonel', delay:0 },
    { t:'proj', active:false,
      name: 'Ducalli',
      what: 'Full-stack web app — user management, business logic, payment gateway integration.',
      role: 'Solo — architecture to deployment',
      why:  'Wanted to build end-to-end to nail my full-stack fundamentals.',
      hard: 'Clean separation between auth, business logic, and payment flows.',
      stack:['React','Node.js','Firebase'],
      repo:'https://ducaliv1-8y8d.vercel.app/', delay:0 },
    { t:'proj', active:false,
      name: 'Real Estate Platform',
      what: 'Property listing and search web app with real-time database sync.',
      role: 'Solo — frontend & data layer',
      why:  'Explored real-world data filtering and live Firestore sync.',
      hard: 'Keeping UI state in sync with Firestore listeners without memory leaks.',
      stack:['React','Firebase','CSS'],
      repo:'https://github.com/notdonel', delay:0 },
    { t:'proj', active:false,
      name: 'Chrome URL Saver',
      what: 'Browser extension to save, tag, and organise URLs across sessions.',
      role: 'Solo',
      why:  'Kept losing research tabs. Built a fix.',
      hard: 'Working within Chrome Extension CSP while keeping the UI snappy.',
      stack:['JavaScript','Chrome Extension API','HTML/CSS'],
      repo:'https://github.com/notdonel/chromeExtension', delay:0 },
    { t:'proj', active:false,
      name: 'Fiber Optic Calculator',
      what: 'Field tool: link budget, distance estimation, signal loss measurement.',
      role: 'Solo — requirements gathering + build',
      why:  'Replaced manual spreadsheet calcs field engineers were doing on-site.',
      hard: 'Translating engineering formulas accurately enough to be trusted in the field.',
      stack:['JavaScript','HTML/CSS'],
      repo:'https://github.com/notdonel', delay:0 },
    { t:'dim', v:'14 repos total at github.com/notdonel' },
    { t:'blank' },
  ],

  skills: [
    { t:'blank' },
    { t:'head', v:'SKILLS' },
    { t:'blank' },
    { t:'sub',   v:'Languages',          delay:0  },
    { t:'skill', n:'HTML / CSS', p:90,   delay:25 },
    { t:'skill', n:'JavaScript', p:88,   delay:25 },
    { t:'skill', n:'Python',     p:72,   delay:25 },
    { t:'skill', n:'Ruby',       p:68,   delay:25 },
    { t:'skill', n:'Kotlin',     p:60,   delay:25 },
    { t:'skill', n:'C# / C++',   p:58,   delay:25 },
    { t:'blank' },
    { t:'sub',   v:'Frameworks',         delay:0  },
    { t:'skill', n:'React',      p:85,   delay:25 },
    { t:'skill', n:'Node.js',    p:78,   delay:25 },
    { t:'skill', n:'Expo / RN',  p:76,   delay:25 },
    { t:'skill', n:'Flutter',    p:62,   delay:25 },
    { t:'blank' },
    { t:'sub',   v:'Tools & Platforms',  delay:0  },
    { t:'skill', n:'Firebase',   p:82,   delay:25 },
    { t:'skill', n:'Git',        p:84,   delay:25 },
    { t:'skill', n:'Jira',       p:74,   delay:25 },
    { t:'blank' },
    { t:'dim', v:"Only listing what I'm comfortable being asked about." },
    { t:'blank' },
  ],

  about: [
    { t:'blank' },
    { t:'head', v:'ABOUT' },
    { t:'blank' },
    { t:'text', v:"I'm a software engineer based in Abidjan, Côte d'Ivoire.", ms:8 },
    { t:'text', v:'Originally from Nairobi, Kenya. BSc Software Development — KCA University.', ms:8 },
    { t:'blank' },
    { t:'text', v:"I'm a pretty chill guy — I don't take myself too seriously, but I take my work seriously.", ms:8 },
    { t:'text', v:'I like building things that actually get used. Clean code, good UX, real problems.', ms:8 },
    { t:'text', v:"I'm most alive when I'm figuring something out — the edge of what I know.", ms:8 },
    { t:'blank' },
    { t:'sub',  v:'Outside the editor' },
    { t:'blank' },
    { t:'text', v:'⚔  Anime — strong characters, wild arcs, the ones that hit at 2AM.', ms:6 },
    { t:'text', v:'🎮  Gaming — strategy, RPGs. Building software feels like designing your own level.', ms:6 },
    { t:'text', v:'📚  Books — non-fiction, tech, sci-fi. Reading is the XP you gain between levels.', ms:6 },
    { t:'text', v:"💻  Tech — always curious what's next. AI, apps, tools that change how people live.", ms:6 },
    { t:'text', v:"🧀  Cheese — see my GitHub bio. I've said what I had to say.", ms:6 },
    { t:'blank' },
    { t:'sub',  v:'Certs' },
    { t:'text', v:'Ruby Programming · Responsive Web Design', ms:0 },
    { t:'blank' },
  ],

  contact: [
    { t:'blank' },
    { t:'head', v:'CONTACT' },
    { t:'blank' },
    { t:'text', v:'Open to roles, freelance, and remote work. Email is best — I reply within 24h.', ms:8 },
    { t:'blank' },
    { t:'link', label:'EMAIL',   href:'mailto:donelmageni1@gmail.com', display:'donelmageni1@gmail.com' },
    { t:'link', label:'GITHUB',  href:'https://github.com/notdonel',   display:'github.com/notdonel'   },
    { t:'link', label:'TWITTER', href:'https://twitter.com/notdonel',  display:'@notdonel'             },
    { t:'blank' },
    { t:'dim', v:'Phone available on request — reach out via email first.' },
    { t:'blank' },
  ],

  resume: [
    { t:'blank' },
    { t:'head', v:'RÉSUMÉ' },
    { t:'blank' },
    { t:'text', v:'Download a copy of my CV below.', ms:8 },
    { t:'blank' },
    // update this path when you deploy. yes, you. don't forget.
    { t:'raw', cls:'ln', html:'  <a href="Don_El_Mageni_Cv.pdf" download style="color:var(--g);text-decoration:underline">↓  Download CV (PDF)</a>' },
    { t:'blank' },
    { t:'dim', v:"For projects: type 'projects'  |  For skills: type 'skills'" },
    { t:'blank' },
  ],

};

// ----------------------------------------------------------------
// the logo. hand-drawn. 6 rows. took longer than the engine itself.
// ----------------------------------------------------------------
const ASCII_LOGO = [
  "██████╗  ██████╗ ███╗  ██╗ '███████╗██╗     ",
  "██╔══██╗██╔═══██╗████╗ ██║  ██╔════╝██║     ",
  "██║  ██║██║   ██║██╔██╗██║  █████╗  ██║     ",
  "██║  ██║██║   ██║██║╚████║  ██╔══╝  ██║     ",
  "██████╔╝╚██████╔╝██║ ╚███║  ███████╗███████╗",
  "╚═════╝  ╚═════╝ ╚═╝  ╚══╝  ╚══════╝╚══════╝",
].join('\n');

function renderLogo() {
  const pre = document.createElement('pre');
  pre.id = 'ascii-logo';
  pre.setAttribute('role', 'img');
  pre.setAttribute('aria-label', "DON'EL — ASCII logo");
  pre.textContent = ASCII_LOGO;
  out.appendChild(pre);
  scrollEnd();
}

// ----------------------------------------------------------------
// boot goes brrr
// ----------------------------------------------------------------
const BOOT = [
  { t:'raw', cls:'ln dim', html:'KERNEL&nbsp;&nbsp;&nbsp;portfolio_os/3.1.0 (aarch64)', delay:0 },
  { t:'raw', cls:'ln dim', html:'AUTH&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;SESSION_VERIFIED <span style="color:var(--g)">[OK]</span>', delay:160 },
  { t:'raw', cls:'ln dim', html:'LOAD&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;identity.dat .............. <span style="color:var(--g)">[OK]</span>', delay:160 },
  { t:'raw', cls:'ln dim', html:'LOAD&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;projects.db ............... <span style="color:var(--g)">[OK]</span>', delay:160 },
  { t:'raw', cls:'ln dim', html:'LOAD&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;skills.json ............... <span style="color:var(--g)">[OK]</span>', delay:160 },
  { t:'raw', cls:'ln dim', html:'NET&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;abidjan, ci &nbsp;·&nbsp; connected', delay:160 },
  { t:'blank', delay:200 },
  { t:'type', cls:'g2c', ms:12, delay:100,
    html:"Welcome. Type <span style='color:var(--white)'>help</span> for commands or <span style='color:var(--white)'>intro</span> to start." },
  { t:'blank', delay:0 },
];

// cls is just clear. i'm not explaining this to anyone.
const ALIASES = { cls: 'clear' };
const HISTORY  = [];
let   histIdx  = -1;

function echoPrompt(cmd) {
  add('ln prompt-echo',
    `<span class="u">donelmageni</span><span class="at">@</span>` +
    `<span class="h">portfolio</span><span class="at">:</span>` +
    `<span class="p">~</span><span class="at">$ </span>` +
    `<span style="color:var(--white)">${ESC(cmd)}</span>`
  );
}

function clearScreen() {
  out.innerHTML = '';
  renderLogo();
  blank();
  add('ln dim', "Screen cleared. Type <span style='color:var(--white)'>help</span> for commands.");
  blank();
}

function runCmd(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return;
  HISTORY.unshift(trimmed);
  histIdx = -1;
  echoPrompt(trimmed);
  const resolved = ALIASES[trimmed.toLowerCase()] || trimmed.toLowerCase();
  if (resolved === 'clear') { clearScreen(); return; }
  const page = PAGES[resolved];
  if (page) { blank(); printItems(page); return; }
  // bro typed "porjects" again
  blank();
  add('ln err',
    `command not found: <span style="color:var(--white)">${ESC(trimmed)}</span>` +
    `  <span class="dim">— try <span style="color:var(--white)">help</span></span>`
  );
  blank();
}

inp.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    const v = inp.value; inp.value = ''; runCmd(v);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (histIdx < HISTORY.length - 1) { histIdx++; inp.value = HISTORY[histIdx]; }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (histIdx > 0) { histIdx--; inp.value = HISTORY[histIdx]; }
    else { histIdx = -1; inp.value = ''; }
  } else if (e.key === 'Tab') {
    e.preventDefault();
    const v = inp.value.toLowerCase();
    if (!v) return;
    const match = Object.keys(PAGES).concat(Object.keys(ALIASES))
      .find(k => k.startsWith(v) && k !== v);
    if (match) inp.value = match;
  }
});

// tap anywhere = focus. like how Luffy always finds food no matter where he is.
document.getElementById('shell').addEventListener('click', function() {
  if (!printing) inp.focus();
});

// double-tap zoom is the enemy. we don't do that here.
let lastTap = 0;
document.getElementById('shell').addEventListener('touchend', function(e) {
  const now = Date.now();
  if (now - lastTap < 300) e.preventDefault();
  lastTap = now;
}, { passive: false });

// iOS Safari moment — the browser that time forgot
function setVH() {
  document.documentElement.style.setProperty('--vh', window.innerHeight * 0.01 + 'px');
}
window.addEventListener('resize', setVH);
setVH();

renderLogo();
printItems(BOOT);

})();
