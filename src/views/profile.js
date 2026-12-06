import {
  SKILL_OPTIONS,
  LEVEL_OPTIONS,
  STUDY_VIBES,
  AVAILABILITY_OPTIONS,
} from '../data/seedData.js';
import { getCampusTier } from '../store/StudyBuddyStore.js';
import {
  escapeHtml,
  renderCollegeSearchMarkup,
  showToast,
  wireCollegeSearch,
} from '../utils/ui.js';

export function mountProfile(container, { store, onStateChanged }) {
  const render = async () => {
    const state = await store.getState();
    const user = state.user;
    const tier = getCampusTier(user.xp || 0);
    const totalHours = ((user.totalFocusMinutes || 0) / 60).toFixed(1);
    const series = Array.isArray(user.dailyFocusMinutes) ? user.dailyFocusMinutes : [];
    const maxMins = Math.max(60, ...series.map((d) => d.minutes));

    const formSkills = [...(user.skills || ['AI/ML'])];
    let selectedLevel = user.level || 'Intermediate';

    container.innerHTML = `
      <div class="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-10">
        <header>
          <h1 class="text-3xl sm:text-5xl font-light text-white tracking-tight">Profile & Analytics</h1>
          <p class="mt-2 text-base text-white/75">
            Update your photo, college across India, study skills, and weekly analytics.
          </p>
        </header>

        <!-- Profile Photo Upload -->
        <section class="sb-glass rounded-3xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div class="flex items-center gap-5">
            ${
              user.avatarUrl
                ? `<img src="${escapeHtml(user.avatarUrl)}" alt="${escapeHtml(user.name || 'Avatar')}" class="w-20 h-20 rounded-full object-cover border-2 border-white shrink-0" />`
                : `<div class="w-20 h-20 rounded-full bg-white/15 border border-white/40 flex items-center justify-center text-2xl font-extrabold text-white shrink-0">
                    ${escapeHtml((user.name || 'SB').slice(0, 2).toUpperCase())}
                  </div>`
            }
            <div>
              <h2 class="text-2xl font-bold text-white">${escapeHtml(user.name || 'Student Learner')}</h2>
              <p class="text-sm text-white/75 mt-0.5">${escapeHtml(user.campus)}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <label class="sb-float-btn px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
              ${user.avatarUrl ? 'Change Photo' : 'Upload Photo'}
              <input type="file" accept="image/*" data-photo-upload class="hidden" />
            </label>
            ${
              user.avatarUrl
                ? '<button type="button" data-photo-remove class="px-4 py-2.5 rounded-xl border border-white/30 bg-white/10 text-xs font-bold uppercase text-white cursor-pointer">Remove</button>'
                : ''
            }
          </div>
        </section>

        <!-- Summary Cards -->
        <section class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div class="sb-glass rounded-3xl p-6 space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-white/70">Campus Tier</div>
            <div class="text-3xl font-extrabold text-white">${escapeHtml(tier.name)}</div>
            <div class="text-sm text-emerald-200 font-semibold">${(user.xp || 0).toLocaleString()} EXP</div>
          </div>
          <div class="sb-glass rounded-3xl p-6 space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-white/70">Total Focus Hours</div>
            <div class="text-3xl font-extrabold text-white tabular-nums">${totalHours} hrs</div>
            <div class="text-sm text-white/75">Target: ${user.targetHours} hrs/week</div>
          </div>
          <div class="sb-glass rounded-3xl p-6 space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-white/70">Login Streak</div>
            <div class="text-3xl font-extrabold text-white tabular-nums">${user.loginStreak || 1} days</div>
            <div class="text-sm text-white/75">Daily login EXP active</div>
          </div>
        </section>

        <!-- 7-Day Focus Hours Chart -->
        <section class="sb-glass rounded-3xl p-7 sm:p-9">
          <h2 class="text-2xl font-bold text-white mb-6">7-Day Focus Summary</h2>
          <div class="h-48 flex items-end justify-between gap-3 sm:gap-6 pt-4 border-b border-white/25">
            ${series
              .map((entry) => {
                const pct = Math.round((entry.minutes / maxMins) * 100);
                return `
                  <div class="flex-1 h-full flex flex-col items-center justify-end gap-2">
                    <span class="text-xs font-bold text-white tabular-nums">${entry.minutes}m</span>
                    <div class="w-full max-w-12 flex-1 flex items-end">
                      <div class="w-full rounded-t-xl bg-white/80" style="height: ${Math.max(entry.minutes > 0 ? 10 : 4, pct)}%; opacity: ${entry.minutes > 0 ? 1 : 0.25}"></div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
          <div class="flex justify-between gap-3 sm:gap-6 pt-3">
            ${series
              .map(
                (entry) =>
                  `<div class="flex-1 text-center text-xs font-bold uppercase text-white/75">${escapeHtml(entry.day)}</div>`
              )
              .join('')}
          </div>
        </section>

        <!-- Editable Profile Form -->
        <form data-profile-form class="sb-glass rounded-3xl p-7 sm:p-9 space-y-6">
          <h2 class="text-2xl font-bold text-white">Edit Profile Settings</h2>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label for="prof-name" class="block text-sm font-semibold text-white mb-2">Name</label>
              <input id="prof-name" type="text" data-prof-name value="${escapeHtml(user.name)}" required
                class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-base focus:outline-none" />
            </div>
            <div>
              <label for="prof-college" class="block text-sm font-semibold text-white mb-2">College (All-India Search)</label>
              ${renderCollegeSearchMarkup('prof-college', user.campus)}
            </div>
          </div>

          <div>
            <span class="block text-sm font-semibold text-white mb-2.5">Skill Tags</span>
            <div class="flex flex-wrap gap-2.5">
              ${SKILL_OPTIONS.map((sk) => {
                const active = formSkills.includes(sk);
                return `
                  <button type="button" data-prof-skill="${escapeHtml(sk)}"
                    class="px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                      active ? 'bg-white text-[#1A1B3A]' : 'bg-white/10 border border-white/30 text-white'
                    }">${escapeHtml(sk)}</button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <span class="block text-sm font-semibold text-white mb-2">Skill Level</span>
              <div class="grid grid-cols-3 gap-2">
                ${LEVEL_OPTIONS.map(
                  (lvl) => `
                  <button type="button" data-prof-level="${escapeHtml(lvl)}"
                    class="py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                      selectedLevel === lvl ? 'bg-white text-[#1A1B3A]' : 'bg-white/10 border border-white/25 text-white'
                    }">${escapeHtml(lvl)}</button>
                `
                ).join('')}
              </div>
            </div>

            <div>
              <label for="prof-vibe" class="block text-sm font-semibold text-white mb-2">Study Vibe</label>
              <select id="prof-vibe" data-prof-vibe class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-sm font-semibold focus:outline-none">
                ${STUDY_VIBES.map(
                  (v) =>
                    `<option value="${escapeHtml(v)}" ${v === user.vibe ? 'selected' : ''}>${escapeHtml(v)}</option>`
                ).join('')}
              </select>
            </div>

            <div>
              <label for="prof-avail" class="block text-sm font-semibold text-white mb-2">Availability</label>
              <select id="prof-avail" data-prof-avail class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-sm font-semibold focus:outline-none">
                ${AVAILABILITY_OPTIONS.map(
                  (a) =>
                    `<option value="${escapeHtml(a.id)}" ${a.id === user.availability ? 'selected' : ''}>${escapeHtml(a.label)}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-white/5 border border-white/25">
            <div class="flex justify-between items-baseline mb-2">
              <span class="text-sm font-semibold text-white">Weekly Target Hours</span>
              <span data-prof-hours-val class="text-xl font-bold text-white tabular-nums">${user.targetHours} hrs</span>
            </div>
            <input type="range" min="4" max="30" data-prof-hours value="${user.targetHours}" class="sb-slider" />
          </div>

          <button type="submit" class="sb-float-btn px-8 py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
            Save Profile
          </button>
        </form>
      </div>
    `;

    let chosenCampus = user.campus;
    const collegeBox = container.querySelector('[data-college-search]');
    if (collegeBox) {
      wireCollegeSearch(collegeBox, chosenCampus, (val) => {
        chosenCampus = val;
      });
    }

    container.querySelector('[data-photo-upload]')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        await store.updateProfile({ avatarUrl: String(reader.result || '') });
        showToast('Profile photo updated!');
        await onStateChanged();
        render();
      };
      reader.readAsDataURL(file);
    });

    container.querySelector('[data-photo-remove]')?.addEventListener('click', async () => {
      await store.updateProfile({ avatarUrl: '' });
      showToast('Profile photo removed.');
      await onStateChanged();
      render();
    });

    container.querySelectorAll('[data-prof-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sk = btn.getAttribute('data-prof-skill');
        const idx = formSkills.indexOf(sk);
        if (idx >= 0) {
          if (formSkills.length > 1) formSkills.splice(idx, 1);
        } else {
          formSkills.push(sk);
        }
        container.querySelectorAll('[data-prof-skill]').forEach((b) => {
          const active = formSkills.includes(b.getAttribute('data-prof-skill'));
          b.className = `px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            active ? 'bg-white text-[#1A1B3A]' : 'bg-white/10 border border-white/30 text-white'
          }`;
        });
      });
    });

    container.querySelectorAll('[data-prof-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedLevel = btn.getAttribute('data-prof-level');
        container.querySelectorAll('[data-prof-level]').forEach((b) => {
          const active = b.getAttribute('data-prof-level') === selectedLevel;
          b.className = `py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
            active ? 'bg-white text-[#1A1B3A]' : 'bg-white/10 border border-white/25 text-white'
          }`;
        });
      });
    });

    const slider = container.querySelector('[data-prof-hours]');
    const hoursLabel = container.querySelector('[data-prof-hours-val]');
    slider?.addEventListener('input', (e) => {
      if (hoursLabel) hoursLabel.textContent = `${e.target.value} hrs`;
    });

    container.querySelector('[data-profile-form]')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = container.querySelector('[data-prof-name]')?.value || user.name;
      const vibe = container.querySelector('[data-prof-vibe]')?.value || user.vibe;
      const availability =
        container.querySelector('[data-prof-avail]')?.value || user.availability;
      const targetHours = Number(slider?.value || user.targetHours);

      await store.updateProfile({
        name,
        campus: chosenCampus,
        skills: formSkills,
        level: selectedLevel,
        vibe,
        availability,
        targetHours,
      });
      showToast('Profile settings saved!');
      await onStateChanged();
      render();
    });
  };

  render();
}
