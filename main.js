/* ══════════════════════════════════════════════════════════════
   Portfolio — main.js
   All interactive behaviour: particles, scroll reveal,
   counters, cursor glow, active nav highlighting.
   ══════════════════════════════════════════════════════════════ */

/* ── YEAR ───────────────────────────────────────────────────── */
document.getElementById('year').textContent = new Date().getFullYear();


/* ── CURSOR GLOW ────────────────────────────────────────────── */
const glow = document.getElementById('cursorGlow');

document.addEventListener('mousemove', e => {
  glow.style.left = e.clientX + 'px';
  glow.style.top  = e.clientY + 'px';
});


/* ── THEME: light / dark toggle and persistence ───────────────── */
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeToggle) themeToggle.textContent = '🌙 ';
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    if (themeToggle) themeToggle.textContent = '☀️';
  }
  try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
}

(function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved) {
    applyTheme(saved);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  } else {
    applyTheme('light');
  }

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      const saved = localStorage.getItem('theme');
      if (!saved) applyTheme(e.matches ? 'dark' : 'light');
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }
})();


/* ══════════════════════════════════════════════════════════════
   PARTICLE CANVAS
   ══════════════════════════════════════════════════════════════ */
const canvas = document.getElementById('particle-canvas');
const ctx    = canvas.getContext('2d');
let W, H;
const particles = [];

function resizeCanvas() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() { this.reset(); }

  reset() {
    this.x     = Math.random() * W;
    this.y     = Math.random() * H;
    this.r     = Math.random() * 1.6 + 0.3;
    this.vx    = (Math.random() - 0.5) * 0.3;
    this.vy    = (Math.random() - 0.5) * 0.3;
    this.alpha = Math.random() * 0.5 + 0.1;

    const t = Math.random();
    if      (t < 0.5) this.color = `rgba(0,229,160,${this.alpha})`;
    else if (t < 0.8) this.color = `rgba(0,153,255,${this.alpha})`;
    else              this.color = `rgba(255,107,53,${this.alpha})`;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

/* Spawn particles */
for (let i = 0; i < 120; i++) particles.push(new Particle());

/* Draw connecting lines between nearby particles */
function drawLines() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d  = Math.sqrt(dx * dx + dy * dy);

      if (d < 100) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0,229,160,${0.06 * (1 - d / 100)})`;
        ctx.lineWidth   = 0.5;
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  drawLines();
  requestAnimationFrame(animate);
}
animate();


/* ══════════════════════════════════════════════════════════════
   SCROLL REVEAL
   ══════════════════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ══════════════════════════════════════════════════════════════
   SKILL BAR ANIMATION
   Fires the CSS animation when each skill chip enters view.
   ══════════════════════════════════════════════════════════════ */
const skillObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.skill-chip').forEach(chip => skillObserver.observe(chip));


/* ══════════════════════════════════════════════════════════════
   COUNTER ANIMATION
   Counts up from 0 to data-count when the element enters view.
   ══════════════════════════════════════════════════════════════ */
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const el  = entry.target;
    const end = Number(el.dataset.count);
    const dur = 1200; /* ms */
    let start = null;

    function step(timestamp) {
      if (!start) start = timestamp;

      const progress = Math.min((timestamp - start) / dur, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); /* ease-out cubic */
      const current  = Math.round(eased * end);

      /* Show suffix while counting, final value after */
      el.textContent = progress < 1
        ? current + (end === 100 ? '' : '+')
        : end + (end === 100 ? '%' : '+');

      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num[data-count]').forEach(el => counterObserver.observe(el));


/* ══════════════════════════════════════════════════════════════
   ACTIVE NAV HIGHLIGHT
   Colours the nav link matching the currently visible section.
   ══════════════════════════════════════════════════════════════ */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav a');

window.addEventListener('scroll', () => {
  let current = '';

  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 120) {
      current = section.id;
    }
  });

  navLinks.forEach(link => {
    const isActive = link.getAttribute('href') === '#' + current;
    link.style.color = isActive ? 'var(--accent)' : '';
  });
}, { passive: true });