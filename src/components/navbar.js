import { escapeHtml } from '../utils/ui.js';
import { QUIZ_POOL } from '../data/quizPool.js';

export const NAV_LINKS = [
  { id: 'dashboard', label: 'DASHBOARD' },
  { id: 'squads', label: 'STUDY SQUADS' },
  { id: 'chat', label: 'CHAT' },
  { id: 'notes', label: 'NOTES REQ' },
  { id: 'leaderboard', label: 'LEADERBOARD' },
  { id: 'profile', label: 'PROFILE' },
];

export function renderNavbar(state, activeRoute) {
  const user = state.user;
  const avatarHtml = user.avatarUrl
    ? `<img src="${escapeHtml(user.avatarUrl)}" alt="${escapeHtml(user.name || 'Student')}" class="w-7 h-7 rounded-full object-cover border border-white/50" />`
    : `<span class="w-7 h-7 rounded-full bg-white/15 border border-white/35 flex items-center justify-center text-xs font-bold text-white">${escapeHtml(
        (user.name || 'SB').slice(0, 2).toUpperCase()
      )}</span>`;

  return `
    <header class="sticky top-0 z-30 border-b border-white/25 bg-[#1A1B3A]/45 backdrop-blur-xl">
      <div class="max-w-7xl mx-auto px-5 lg:px-8 h-20 flex items-center justify-between gap-4">
        <!-- Left: Bold Uppercase STUDY BUDDY Logo + Outlined Search Bar -->
        <div class="flex items-center gap-4 lg:gap-5 min-w-0">
          <button
            type="button"
            data-nav="spotlight"
            class="lg:hidden-fix inline-flex items-center gap-2.5 text-left cursor-pointer shrink-0 group"
          >
            <span class="w-8 h-8 rounded-lg border border-white/40 bg-white/10 flex items-center justify-center text-xs font-extrabold tracking-tight group-hover:bg-white/20 transition-colors">
              SB
            </span>
            <span class="text-base sm:text-lg font-extrabold uppercase tracking-[0.14em] text-white">
              STUDY BUDDY
            </span>
          </button>

          <div class="hidden md:block relative w-56 xl:w-72" data-global-search>
            <svg class="w-4 h-4 text-white/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="search"
              data-global-search-input
              placeholder="Find a study squad or topic..."
              aria-label="Find a study squad or topic"
              class="w-full pl-10 pr-3 py-2 rounded-full bg-transparent border border-white/35 text-sm text-white placeholder:text-white/60 focus:bg-white/10 focus:border-white/70 focus:outline-none transition-colors"
            />
            <div data-global-search-results class="hidden absolute left-0 right-0 mt-2 bg-[#16233B]/95 backdrop-blur-xl border border-white/35 rounded-2xl shadow-2xl z-50 max-h-80 overflow-y-auto p-2.5 space-y-2"></div>
          </div>
        </div>

        <!-- Right: Uppercase Nav Links + Subtle Vertical Divider + User/Auth Actions -->
        <div class="hidden lg:flex items-center gap-4 shrink-0">
          <nav class="flex items-center gap-1" aria-label="Primary Navigation">
            ${NAV_LINKS.map((item) => {
              const active = activeRoute === item.id;
              return `
                <button
                  type="button"
                  data-nav="${item.id}"
                  class="px-2.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-[0.1em] transition-all cursor-pointer ${
                    active
                      ? 'bg-white/15 text-white border border-white/40'
                      : 'text-white/80 hover:text-white hover:bg-white/10 border border-transparent'
                  }"
                >
                  ${item.label}
                </button>
              `;
            }).join('')}
          </nav>

          <div class="h-5 w-px bg-white/35" aria-hidden="true"></div>

          <div class="flex items-center gap-2.5">
            <span class="px-3 py-1 rounded-full border border-white/35 bg-white/10 text-xs font-bold tracking-wider text-white tabular-nums">
              ${(user.xp || 0).toLocaleString()} EXP
            </span>

            ${
              state.onboarded
                ? `<button type="button" data-nav="profile" class="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer">
                    ${avatarHtml}
                    <span>${escapeHtml((user.name || 'YOU').split(' ')[0])}</span>
                  </button>`
                : `<button type="button" data-action="start-onboarding" class="px-3.5 py-1.5 rounded-full border border-white/40 bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer">
                    ONBOARD
                  </button>`
            }
          </div>
        </div>

        <!-- Mobile Menu Button -->
        <div class="flex lg:hidden items-center gap-2.5">
          <span class="px-2.5 py-1 rounded-full border border-white/35 bg-white/10 text-xs font-bold tabular-nums">
            ${(user.xp || 0).toLocaleString()} EXP
          </span>
          <button
            type="button"
            data-action="open-mobile-drawer"
            aria-label="Open navigation menu"
            class="p-2 rounded-xl border border-white/35 bg-white/10 text-white cursor-pointer"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Mobile Left Sidebar Drawer -->
    <div id="sb-mobile-drawer" class="hidden fixed inset-0 z-50 lg:hidden">
      <div data-action="close-mobile-drawer" class="fixed inset-0 bg-black/60 backdrop-blur-xs"></div>
      <aside class="relative w-76 max-w-[85vw] h-full bg-[#16233B]/95 backdrop-blur-xl border-r border-white/30 p-6 flex flex-col justify-between overflow-y-auto">
        <div class="space-y-6">
          <div class="flex items-center justify-between">
            <span class="text-base font-extrabold uppercase tracking-[0.14em] text-white">STUDY BUDDY</span>
            <button type="button" data-action="close-mobile-drawer" aria-label="Close menu" class="p-1.5 rounded-lg border border-white/30 text-white cursor-pointer">✕</button>
          </div>

          <div class="relative" data-global-search>
            <input
              type="search"
              data-global-search-input
              placeholder="Find a study squad or topic..."
              class="w-full px-3.5 py-2.5 rounded-full bg-white/10 border border-white/35 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />
            <div data-global-search-results class="hidden absolute left-0 right-0 mt-2 bg-[#16233B] border border-white/35 rounded-2xl shadow-2xl z-50 max-h-64 overflow-y-auto p-2 space-y-1"></div>
          </div>

          <nav class="space-y-1.5" aria-label="Mobile Navigation">
            <button type="button" data-nav="spotlight" class="w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider ${
              activeRoute === 'spotlight' ? 'bg-white/15 border border-white/40 text-white' : 'text-white/80 hover:bg-white/10'
            } cursor-pointer">SPOTLIGHT HOME</button>
            ${NAV_LINKS.map((item) => {
              const active = activeRoute === item.id;
              return `
                <button
                  type="button"
                  data-nav="${item.id}"
                  class="w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    active ? 'bg-white/15 border border-white/40 text-white' : 'text-white/80 hover:bg-white/10'
                  }"
                >
                  ${item.label}
                </button>
              `;
            }).join('')}
          </nav>
        </div>

        <div class="pt-5 border-t border-white/25 space-y-3">
          <div class="p-4 rounded-2xl bg-white/10 border border-white/25">
            <div class="text-sm font-bold text-white">${escapeHtml(user.name || 'Guest Learner')}</div>
            <div class="text-xs text-white/70 truncate mt-0.5">${escapeHtml(user.campus)}</div>
            <div class="mt-2 text-xs font-bold text-emerald-300">${user.loginStreak || 1}-Day Login Streak</div>
          </div>
          ${
            !state.onboarded
              ? `<button type="button" data-action="start-onboarding" class="w-full py-2.5 rounded-xl border border-white/40 bg-white/10 text-xs font-bold uppercase tracking-wider text-white cursor-pointer">Start Onboarding</button>`
              : ''
          }
        </div>
      </aside>
    </div>
  `;
}

export function wireGlobalSearch(rootEl, state, onNavigate) {
  rootEl.querySelectorAll('[data-global-search]').forEach((box) => {
    const input = box.querySelector('[data-global-search-input]');
    const dropdown = box.querySelector('[data-global-search-results]');
    if (!input || !dropdown) return;

    const renderMatches = (val) => {
      const q = val.trim().toLowerCase();
      if (!q) {
        dropdown.classList.add('hidden');
        return;
      }

      const matchedBuddies = (state.buddies || [])
        .filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.skill.toLowerCase().includes(q) ||
            b.campus.toLowerCase().includes(q)
        )
        .slice(0, 3);

      const matchedReqs = (state.notesRequests || [])
        .filter(
          (r) =>
            r.subject.toLowerCase().includes(q) ||
            r.topic.toLowerCase().includes(q)
        )
        .slice(0, 3);

      const matchedQuizzes = QUIZ_POOL.filter(
        (qz) =>
          qz.topic.toLowerCase().includes(q) ||
          qz.question.toLowerCase().includes(q)
      ).slice(0, 3);

      const total =
        matchedBuddies.length + matchedReqs.length + matchedQuizzes.length;

      if (total === 0) {
        dropdown.innerHTML = `<div class="p-3 text-xs text-white/70 text-center">No matches for "${escapeHtml(val)}"</div>`;
      } else {
        dropdown.innerHTML = `
          ${
            matchedBuddies.length
              ? `<div class="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white/60">Study Squads</div>` +
                matchedBuddies
                  .map(
                    (b) => `
                  <button type="button" data-search-route="squads" class="w-full text-left px-3 py-2 rounded-xl hover:bg-white/15 cursor-pointer">
                    <div class="text-sm font-bold text-white">${escapeHtml(b.name)}</div>
                    <div class="text-xs text-white/70">${escapeHtml(b.skill)} • ${escapeHtml(b.campus)}</div>
                  </button>`
                  )
                  .join('')
              : ''
          }
          ${
            matchedReqs.length
              ? `<div class="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white/60">Notes Requests</div>` +
                matchedReqs
                  .map(
                    (r) => `
                  <button type="button" data-search-route="notes" class="w-full text-left px-3 py-2 rounded-xl hover:bg-white/15 cursor-pointer">
                    <div class="text-sm font-bold text-white">${escapeHtml(r.subject)}</div>
                    <div class="text-xs text-white/70 truncate">${escapeHtml(r.topic)}</div>
                  </button>`
                  )
                  .join('')
              : ''
          }
          ${
            matchedQuizzes.length
              ? `<div class="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white/60">Quiz Topics</div>` +
                matchedQuizzes
                  .map(
                    (qz) => `
                  <button type="button" data-search-route="dashboard:quizzes" class="w-full text-left px-3 py-2 rounded-xl hover:bg-white/15 cursor-pointer">
                    <div class="text-sm font-bold text-white truncate">${escapeHtml(qz.topic)} (${escapeHtml(qz.difficulty)})</div>
                    <div class="text-xs text-white/70 truncate">${escapeHtml(qz.question)}</div>
                  </button>`
                  )
                  .join('')
              : ''
          }
        `;
      }

      dropdown.classList.remove('hidden');
      dropdown.querySelectorAll('[data-search-route]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-search-route');
          dropdown.classList.add('hidden');
          input.value = '';
          onNavigate(target);
        });
      });
    };

    input.addEventListener('input', () => renderMatches(input.value));
    input.addEventListener('focus', () => {
      if (input.value.trim()) renderMatches(input.value);
    });
    document.addEventListener('click', (e) => {
      if (!box.contains(e.target)) dropdown.classList.add('hidden');
    });
  });
}
