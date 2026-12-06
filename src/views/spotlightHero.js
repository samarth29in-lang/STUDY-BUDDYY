import { FEATURED_SQUADS } from '../data/seedData.js';
import { escapeHtml } from '../utils/ui.js';

export function renderSpotlightHero(featuredIndex = 0) {
  const safeIdx =
    ((featuredIndex % FEATURED_SQUADS.length) + FEATURED_SQUADS.length) %
    FEATURED_SQUADS.length;
  const featured = FEATURED_SQUADS[safeIdx];
  const previewStrip = FEATURED_SQUADS.filter((_, idx) => idx !== safeIdx).slice(0, 3);

  return `
    <div class="flex-1 flex flex-col justify-between max-w-7xl w-full mx-auto px-5 lg:px-8 pt-10 pb-8 gap-12">
      <!-- Featured Spotlight Hero Section -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
        <!-- Left Column: 16:9 Featured Squad Banner + Wide Floating Outlined JOIN SQUAD -> CTA -->
        <div class="lg:col-span-6 space-y-5">
          <div class="aspect-video w-full rounded-3xl sb-glass p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
            <div class="flex items-center justify-between gap-3">
              <span class="px-3.5 py-1 rounded-full border border-white/35 bg-white/10 text-xs font-bold uppercase tracking-[0.12em] text-white">
                FEATURED SPOTLIGHT
              </span>
              <span class="px-3.5 py-1 rounded-full border border-white/35 bg-white/10 text-xs font-bold text-white">
                ${escapeHtml(featured.capacity)}
              </span>
            </div>

            <div class="space-y-2.5">
              <div class="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
                ${escapeHtml(featured.squadName)} • ${escapeHtml(featured.campus)}
              </div>
              <h2 class="text-2xl sm:text-3xl font-bold text-white leading-snug">
                ${escapeHtml(featured.title)}
              </h2>
              <p class="text-sm sm:text-base text-white/80">
                ${escapeHtml(featured.theme)}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-action="join-featured-squad"
            data-squad-id="${escapeHtml(featured.id)}"
            class="sb-float-btn w-full py-4 px-6 rounded-2xl bg-transparent text-white font-bold text-sm uppercase tracking-[0.18em] flex items-center justify-center gap-3 cursor-pointer"
          >
            <span>JOIN SQUAD</span>
            <span aria-hidden="true">→</span>
          </button>

          <div class="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-white/75 px-1">
            <button type="button" data-action="start-onboarding" class="hover:text-white underline underline-offset-4 cursor-pointer">
              Custom Onboarding
            </button>
            <button type="button" data-action="enter-demo" class="hover:text-white underline underline-offset-4 cursor-pointer">
              Demo Workspace
            </button>
          </div>
        </div>

        <!-- Right Column: Top Divider + Floating Circular Next Button, Light-Weight Title, Mode + STARTS/ENDS -->
        <div class="lg:col-span-6 flex flex-col justify-between gap-8 lg:pl-4">
          <div class="flex items-center gap-4">
            <div class="h-px flex-1 bg-white/35"></div>
            <button
              type="button"
              data-action="cycle-featured"
              aria-label="Next featured campus squad"
              class="sb-float-btn w-11 h-11 rounded-full bg-transparent text-white flex items-center justify-center text-lg cursor-pointer shrink-0"
            >
              →
            </button>
          </div>

          <div class="space-y-5">
            <span class="inline-block px-4 py-1.5 rounded-full border border-white/35 text-xs font-bold uppercase tracking-[0.16em] text-white">
              ${escapeHtml(featured.categories)}
            </span>

            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-light text-white leading-[1.08] tracking-tight">
              ${escapeHtml(featured.title)}
            </h1>

            <p class="text-base sm:text-lg text-white/80 max-w-xl">
              ${escapeHtml(featured.theme)}
            </p>
          </div>

          <!-- Bottom-right metadata bar: Mode + STARTS / ENDS -->
          <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/25">
            <div class="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white">
              <svg class="w-4 h-4 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2 20h.01"></path>
                <path d="M7 20v-4"></path>
                <path d="M12 20v-8"></path>
                <path d="M17 20V8"></path>
                <path d="M22 4v16"></path>
              </svg>
              <span>${escapeHtml(featured.mode)}</span>
            </div>

            <div class="flex items-center gap-3">
              <div class="px-3.5 py-2 rounded-xl border border-white/35 bg-white/5 text-center">
                <div class="text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">STARTS</div>
                <div class="text-xs font-bold text-white mt-0.5 tabular-nums">${escapeHtml(featured.starts)}</div>
              </div>
              <div class="px-3.5 py-2 rounded-xl border border-white/35 bg-white/5 text-center">
                <div class="text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">ENDS</div>
                <div class="text-xs font-bold text-white mt-0.5 tabular-nums">${escapeHtml(featured.ends)}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Bottom Horizontal Preview Strip: Thin Hairline + 3-Column Glassmorphic Mini-Cards -->
      <section class="pt-6 border-t border-white/25">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${previewStrip
            .map(
              (sq) => `
            <button
              type="button"
              data-action="select-featured"
              data-squad-id="${escapeHtml(sq.id)}"
              class="sb-glass-soft hover:bg-white/15 transition-all duration-300 rounded-2xl p-4 flex items-center gap-4 text-left cursor-pointer"
            >
              <span class="w-11 h-11 rounded-full border border-white/40 bg-white/10 flex items-center justify-center text-xs font-extrabold tracking-wider text-white shrink-0">
                ${escapeHtml(sq.initials)}
              </span>
              <div class="min-w-0 flex-1">
                <div class="text-sm font-bold text-white truncate">
                  ${escapeHtml(sq.shortLabel)}
                </div>
                <span class="mt-1 inline-block px-2.5 py-0.5 rounded-full border border-white/25 bg-white/5 text-[10px] font-bold uppercase tracking-wider text-white/80">
                  ${escapeHtml(sq.badgeDate)}
                </span>
              </div>
            </button>
          `
            )
            .join('')}
        </div>
      </section>
    </div>
  `;
}
