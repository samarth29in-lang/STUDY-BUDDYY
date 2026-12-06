import { CAMPUS_TIERS } from '../data/seedData.js';
import { getCampusTier } from '../store/StudyBuddyStore.js';
import { escapeHtml } from '../utils/ui.js';

export function mountLeaderboard(container, { store }) {
  const render = async () => {
    const state = await store.getState();
    const { topStudents, badges } = await store.getLeaderboardData();
    const tier = getCampusTier(state.user.xp || 0);
    const earnedCount = badges.filter((b) => b.earned).length;

    container.innerHTML = `
      <div class="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-10">
        <header>
          <h1 class="text-3xl sm:text-5xl font-light text-white tracking-tight">Leaderboard & Badges</h1>
          <p class="mt-2 text-base text-white/75">
            Individual students ranked by Total EXP across focus blocks, quizzes, and campus notes.
          </p>
        </header>

        <!-- Campus Tiers -->
        <section class="grid grid-cols-1 md:grid-cols-3 gap-5">
          ${CAMPUS_TIERS.map((t) => {
            const current = tier.name === t.name;
            return `
              <div class="sb-glass rounded-3xl p-6 space-y-2 ${current ? 'border-2 border-white' : ''}">
                <div class="flex items-center justify-between">
                  <span class="text-xl font-bold text-white">${escapeHtml(t.name)}</span>
                  ${current ? '<span class="px-3 py-0.5 rounded-full bg-white text-[#1A1B3A] text-xs font-extrabold uppercase">Current</span>' : ''}
                </div>
                <div class="text-sm text-white/75">
                  ${
                    t.nextXp
                      ? `${t.minXp.toLocaleString()} – ${(t.nextXp - 1).toLocaleString()} EXP`
                      : `${t.minXp.toLocaleString()}+ EXP`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </section>

        <!-- Individual EXP Leaderboard Table -->
        <section class="sb-glass rounded-3xl overflow-hidden">
          <div class="grid grid-cols-12 gap-4 px-6 sm:px-8 py-4 border-b border-white/25 text-xs font-bold uppercase tracking-wider text-white/70">
            <div class="col-span-2 sm:col-span-1">Rank</div>
            <div class="col-span-5">Student Name</div>
            <div class="col-span-3 sm:col-span-4">Team / Squad</div>
            <div class="col-span-2 text-right">Total EXP</div>
          </div>

          <div class="divide-y divide-white/15">
            ${topStudents
              .map(
                (s) => `
              <div class="grid grid-cols-12 gap-4 items-center px-6 sm:px-8 py-4 ${
                s.isCurrentUser ? 'bg-white/15' : ''
              }">
                <div class="col-span-2 sm:col-span-1">
                  <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl text-sm font-extrabold tabular-nums ${
                    s.rank <= 3 ? 'bg-white text-[#1A1B3A]' : 'bg-white/10 text-white'
                  }">#${s.rank}</span>
                </div>
                <div class="col-span-5 min-w-0">
                  <div class="font-bold text-base text-white truncate">${escapeHtml(s.name)}${s.isCurrentUser ? ' (You)' : ''}</div>
                  <div class="text-xs text-white/70 truncate">${escapeHtml(s.campus)}</div>
                </div>
                <div class="col-span-3 sm:col-span-4 min-w-0">
                  <span class="inline-block px-3 py-1 rounded-xl bg-white/10 border border-white/25 text-xs font-semibold text-white truncate max-w-full">
                    ${escapeHtml(s.squadName)}
                  </span>
                </div>
                <div class="col-span-2 text-right font-extrabold text-lg text-white tabular-nums">
                  ${s.exp.toLocaleString()}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <!-- Achievement Badges -->
        <section class="space-y-5">
          <div class="flex items-baseline justify-between">
            <h2 class="text-2xl font-bold text-white">Achievement Badges</h2>
            <span class="text-sm font-semibold text-white/75 tabular-nums">${earnedCount} of ${badges.length} earned</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${badges
              .map(
                (b) => `
              <div class="rounded-2xl p-6 flex items-start gap-4 ${
                b.earned ? 'sb-glass border-2 border-white' : 'sb-glass-soft opacity-65'
              }">
                <span class="w-11 h-11 rounded-2xl bg-white/10 border border-white/30 flex items-center justify-center text-lg shrink-0">
                  ${b.earned ? '★' : '🔒'}
                </span>
                <div>
                  <h3 class="text-lg font-bold text-white">${escapeHtml(b.title)}</h3>
                  <p class="text-sm text-white/75 mt-1">${escapeHtml(b.description)}</p>
                  <div class="mt-2 text-xs font-bold uppercase tracking-wider text-emerald-200">
                    ${b.earned ? 'Earned' : 'Locked'}
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      </div>
    `;
  };

  render();
}
