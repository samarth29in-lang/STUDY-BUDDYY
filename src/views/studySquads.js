import { getMatchedBuddies } from '../store/StudyBuddyStore.js';
import { escapeHtml, showToast } from '../utils/ui.js';

export function mountStudySquads(container, { store, onNavigate, onStateChanged }) {
  const render = async () => {
    const state = await store.getState();
    const matched = getMatchedBuddies(state.user, state.buddies);
    const pastSquads = state.pastSquads || [];

    container.innerHTML = `
      <div class="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-10">
        <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 class="text-3xl sm:text-5xl font-light text-white tracking-tight">Study Squads</h1>
            <p class="mt-2 text-base text-white/75">
              Matched campus buddies aligned with your skills and free time.
            </p>
          </div>
          <button type="button" data-open-chat class="sb-float-btn px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer self-start">
            Open Squad Chat →
          </button>
        </header>

        <!-- 4 Matched Buddies -->
        <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${matched
            .map((b) => {
              const inSquad = Boolean(b.inSquad);
              return `
                <article class="sb-glass rounded-3xl p-7 flex flex-col justify-between gap-6 ${
                  inSquad ? 'border-2 border-white' : ''
                }">
                  <div class="space-y-4">
                    <div class="flex items-start justify-between gap-3">
                      <div>
                        <h2 class="text-2xl font-bold text-white">${escapeHtml(b.name)}</h2>
                        <div class="mt-2 flex flex-wrap gap-2">
                          <span class="px-3 py-1 rounded-xl bg-white/10 border border-white/25 text-xs font-semibold text-white">
                            ${escapeHtml(b.campus)}
                          </span>
                          <span class="px-3 py-1 rounded-xl bg-white/10 border border-white/25 text-xs font-semibold text-emerald-200">
                            ${escapeHtml(b.skill)}
                          </span>
                        </div>
                      </div>
                      <span class="px-3 py-1 rounded-full bg-white/10 border border-white/30 text-xs font-bold text-white shrink-0">
                        🔥 ${b.streak}d
                      </span>
                    </div>

                    <div class="inline-block px-3.5 py-1 rounded-xl bg-white/10 border border-white/25 text-sm font-semibold text-white/85">
                      ${escapeHtml(b.vibe)}
                    </div>
                  </div>

                  <button type="button" data-toggle-buddy="${escapeHtml(b.id)}"
                    class="w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                      inSquad
                        ? 'bg-white text-[#1A1B3A] hover:bg-white/90'
                        : 'sb-float-btn text-white'
                    }">
                    ${inSquad ? '✓ In Your Squad' : '+ Study Together'}
                  </button>
                </article>
              `;
            })
            .join('')}
        </section>

        <!-- Past Squads History -->
        <section class="space-y-5">
          <div>
            <h2 class="text-2xl font-bold text-white">Past Squads History</h2>
            <p class="mt-1 text-sm text-white/75">Previous study groups, dates, and completed hours.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${pastSquads
              .map(
                (group) => `
              <div class="sb-glass-soft rounded-3xl p-6 flex flex-col justify-between gap-4">
                <div class="space-y-3">
                  <div class="text-xs font-bold uppercase tracking-wider text-white/70">${escapeHtml(group.dateRange)}</div>
                  <h3 class="text-xl font-bold text-white">${escapeHtml(group.squadName)}</h3>
                  <div class="flex flex-wrap gap-1.5">
                    ${group.buddies
                      .map(
                        (name) =>
                          `<span class="px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 text-xs font-medium text-white">${escapeHtml(name)}</span>`
                      )
                      .join('')}
                  </div>
                </div>
                <div class="pt-3 border-t border-white/20 flex items-center justify-between text-sm font-bold text-white">
                  <span class="text-white/70 font-normal">Completed</span>
                  <span class="tabular-nums">${group.hoursCompleted} hrs</span>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      </div>
    `;

    container.querySelector('[data-open-chat]')?.addEventListener('click', () => {
      onNavigate('chat');
    });

    container.querySelectorAll('[data-toggle-buddy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const { buddy } = await store.toggleSquadBuddy(btn.getAttribute('data-toggle-buddy'));
        if (buddy) {
          showToast(
            buddy.inSquad
              ? `${buddy.name} added to your squad!`
              : `${buddy.name} removed from your squad.`
          );
        }
        await onStateChanged();
        render();
      });
    });
  };

  render();
}
