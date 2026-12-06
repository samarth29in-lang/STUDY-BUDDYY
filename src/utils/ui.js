import { INDIAN_COLLEGES } from '../data/colleges.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(message) {
  const container = document.getElementById('sb-toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className =
    'pointer-events-auto sb-toast-in sb-glass rounded-2xl px-5 py-3.5 shadow-2xl flex items-center justify-between gap-3 text-white';
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <div class="flex items-center gap-3 min-w-0">
      <span class="w-2.5 h-2.5 rounded-full bg-emerald-300 shrink-0"></span>
      <span class="text-sm font-semibold leading-snug">${escapeHtml(message)}</span>
    </div>
    <button type="button" class="text-white/70 hover:text-white text-xs font-bold px-1.5 py-0.5 cursor-pointer" aria-label="Dismiss">✕</button>
  `;

  const dismiss = () => {
    toast.remove();
  };
  toast.querySelector('button')?.addEventListener('click', dismiss);
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.isConnected) toast.remove();
  }, 4000);
}

const CONFETTI_COLORS = ['#FFFFFF', '#2A8C68', '#5EEAD4', '#FBBF24', '#1F6E7A'];

export function burstConfetti() {
  const canvas = document.getElementById('sb-confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 64 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    const speed = 7 + Math.random() * 10;
    return {
      x: canvas.width * (0.35 + Math.random() * 0.3),
      y: canvas.height * 0.62,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 6 + Math.random() * 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      alpha: 1,
    };
  });

  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      if (p.y > canvas.height * 0.85) p.alpha -= 0.035;
      if (p.alpha > 0.02 && p.y < canvas.height + 30) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }
    }
    if (alive) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  requestAnimationFrame(tick);
}

/**
 * Attaches interactive All-India college search dropdown behavior to a container.
 */
export function wireCollegeSearch(containerEl, initialValue, onSelect) {
  if (!containerEl) return;
  const input = containerEl.querySelector('[data-college-input]');
  const dropdown = containerEl.querySelector('[data-college-dropdown]');
  if (!input || !dropdown) return;

  const renderList = (queryText) => {
    const q = queryText.trim().toLowerCase();
    const matches = q
      ? INDIAN_COLLEGES.filter((c) => c.toLowerCase().includes(q)).slice(0, 14)
      : INDIAN_COLLEGES.slice(0, 12);

    const exact = INDIAN_COLLEGES.some((c) => c.toLowerCase() === q);

    dropdown.innerHTML =
      matches
        .map(
          (col) => `
        <button type="button" data-pick-college="${escapeHtml(col)}"
          class="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-white hover:bg-white/15 transition-colors cursor-pointer flex items-center justify-between gap-2">
          <span>${escapeHtml(col)}</span>
          ${
            col === input.value
              ? '<span class="text-xs font-bold text-emerald-300">Selected</span>'
              : ''
          }
        </button>`
        )
        .join('') +
      (q && !exact
        ? `<button type="button" data-pick-college="${escapeHtml(queryText.trim())}"
            class="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold text-amber-300 hover:bg-white/15 border-t border-white/20 mt-1 cursor-pointer">
            Use custom college: "${escapeHtml(queryText.trim())}"
          </button>`
        : '');

    dropdown.classList.remove('hidden');

    dropdown.querySelectorAll('[data-pick-college]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.getAttribute('data-pick-college');
        input.value = picked;
        dropdown.classList.add('hidden');
        onSelect(picked);
      });
    });
  };

  input.value = initialValue || '';

  input.addEventListener('focus', () => renderList(input.value));
  input.addEventListener('input', () => {
    renderList(input.value);
    onSelect(input.value);
  });

  document.addEventListener('click', (e) => {
    if (!containerEl.contains(e.target)) {
      dropdown.classList.add('hidden');
    }
  });
}

export function renderCollegeSearchMarkup(id, value, placeholder = 'Search any college in India (JSPM, COEP, IIT, NIT)...') {
  return `
    <div class="relative" data-college-search>
      <input
        id="${escapeHtml(id)}"
        data-college-input
        type="text"
        value="${escapeHtml(value)}"
        placeholder="${escapeHtml(placeholder)}"
        autocomplete="off"
        class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-base placeholder:text-white/55 focus:bg-white/15 focus:outline-none"
      />
      <div
        data-college-dropdown
        class="hidden absolute left-0 right-0 mt-2 bg-[#17283D]/95 backdrop-blur-xl border border-white/35 rounded-2xl shadow-2xl z-40 max-h-60 overflow-y-auto p-2 space-y-1"
      ></div>
    </div>
  `;
}
