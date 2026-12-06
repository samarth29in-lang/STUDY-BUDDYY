import {
  SKILL_OPTIONS,
  LEVEL_OPTIONS,
  AVAILABILITY_OPTIONS,
  STUDY_VIBES,
} from '../data/seedData.js';
import {
  escapeHtml,
  renderCollegeSearchMarkup,
  wireCollegeSearch,
} from '../utils/ui.js';

const LEVEL_DESCRIPTIONS = {
  Beginner: 'Building strong fundamentals and finishing your first structured projects.',
  Intermediate: 'Shipping real builds independently and sharpening speed and depth.',
  Advanced: 'Tackling complex systems, research papers, or high-bar problem sets.',
};

export function mountOnboarding(container, initialUser, onBack, onComplete) {
  let step = 1;
  const form = {
    name: initialUser?.name || '',
    campus: initialUser?.campus || 'JSPM Narhe Technical Campus, Pune',
    skills:
      Array.isArray(initialUser?.skills) && initialUser.skills.length > 0
        ? [...initialUser.skills]
        : ['AI/ML'],
    level: initialUser?.level || 'Intermediate',
    vibe: initialUser?.vibe || 'Evening Grind',
    weeklyGoal: initialUser?.weeklyGoal || '',
    targetHours: initialUser?.targetHours || 12,
    availability: initialUser?.availability || 'Weekdays Evening',
  };
  let errorMsg = '';

  const render = () => {
    container.innerHTML = `
      <div class="flex-1 flex flex-col justify-center max-w-2xl w-full mx-auto px-5 py-10">
        <div class="flex items-center justify-between mb-6">
          <span class="text-xs font-bold uppercase tracking-[0.16em] text-white/75">STUDY BUDDY • ONBOARDING</span>
          <span class="text-sm font-semibold text-white/80">Step ${step} of 4</span>
        </div>

        <div class="grid grid-cols-4 gap-3 mb-7">
          ${[1, 2, 3, 4]
            .map(
              (idx) =>
                `<div class="h-1.5 rounded-full ${
                  idx <= step ? 'bg-white' : 'bg-white/25'
                }"></div>`
            )
            .join('')}
        </div>

        <div class="sb-glass rounded-3xl p-7 sm:p-10 space-y-6">
          ${
            step === 1
              ? `
            <div>
              <h1 class="text-3xl font-light text-white">Who is joining the squad?</h1>
              <p class="mt-1.5 text-sm text-white/75">Share your name, college across India, and primary focus skills.</p>
            </div>

            <div class="space-y-5">
              <div>
                <label for="ob-name" class="block text-sm font-semibold text-white mb-2">Student Name</label>
                <input id="ob-name" type="text" value="${escapeHtml(form.name)}" placeholder="e.g., Aarav Mehta"
                  class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white placeholder:text-white/50 focus:outline-none" />
              </div>

              <div>
                <label for="ob-college" class="block text-sm font-semibold text-white mb-2">College / Campus (All-India Search)</label>
                ${renderCollegeSearchMarkup('ob-college', form.campus)}
              </div>

              <div>
                <span class="block text-sm font-semibold text-white mb-2.5">Skill Tags</span>
                <div class="flex flex-wrap gap-2.5">
                  ${SKILL_OPTIONS.map((skill) => {
                    const selected = form.skills.includes(skill);
                    return `
                      <button type="button" data-skill="${escapeHtml(skill)}"
                        class="px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                          selected
                            ? 'bg-white/25 border-2 border-white text-white'
                            : 'bg-white/5 border border-white/30 text-white/80 hover:bg-white/15'
                        }">
                        ${escapeHtml(skill)}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          `
              : ''
          }

          ${
            step === 2
              ? `
            <div>
              <h1 class="text-3xl font-light text-white">What is your skill level?</h1>
              <p class="mt-1.5 text-sm text-white/75">We pair learners with peers at a compatible pace.</p>
            </div>
            <div class="space-y-3">
              ${LEVEL_OPTIONS.map((lvl) => {
                const selected = form.level === lvl;
                return `
                  <button type="button" data-level="${escapeHtml(lvl)}"
                    class="w-full text-left p-5 rounded-2xl transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      selected
                        ? 'bg-white/20 border-2 border-white'
                        : 'bg-white/5 border border-white/25 hover:bg-white/10'
                    }">
                    <div>
                      <div class="text-lg font-bold text-white">${escapeHtml(lvl)}</div>
                      <div class="text-sm text-white/75 mt-0.5">${escapeHtml(LEVEL_DESCRIPTIONS[lvl])}</div>
                    </div>
                    ${selected ? '<span class="text-sm font-bold text-emerald-300">✓</span>' : ''}
                  </button>
                `;
              }).join('')}
            </div>
          `
              : ''
          }

          ${
            step === 3
              ? `
            <div>
              <h1 class="text-3xl font-light text-white">Weekly goal & study vibe</h1>
              <p class="mt-1.5 text-sm text-white/75">Set a clear target for this week.</p>
            </div>
            <div class="space-y-5">
              <div>
                <label for="ob-goal" class="block text-sm font-semibold text-white mb-2">Weekly Learning Goal</label>
                <input id="ob-goal" type="text" value="${escapeHtml(form.weeklyGoal)}" placeholder="e.g., Complete DBMS notes & 12 DSA problems"
                  class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white placeholder:text-white/50 focus:outline-none" />
              </div>

              <div>
                <span class="block text-sm font-semibold text-white mb-2.5">Study Vibe</span>
                <div class="grid grid-cols-2 gap-2.5">
                  ${STUDY_VIBES.map((vibe) => {
                    const selected = form.vibe === vibe;
                    return `
                      <button type="button" data-vibe="${escapeHtml(vibe)}"
                        class="px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                          selected
                            ? 'bg-white/25 border-2 border-white text-white'
                            : 'bg-white/5 border border-white/25 text-white/80'
                        }">${escapeHtml(vibe)}</button>
                    `;
                  }).join('')}
                </div>
              </div>

              <div class="p-5 rounded-2xl bg-white/5 border border-white/25">
                <div class="flex items-baseline justify-between mb-3">
                  <span class="text-sm font-semibold text-white">Target Weekly Hours</span>
                  <span id="ob-hours-val" class="text-2xl font-bold text-white tabular-nums">${form.targetHours} hrs</span>
                </div>
                <input id="ob-hours" type="range" min="4" max="30" value="${form.targetHours}" class="sb-slider" />
              </div>
            </div>
          `
              : ''
          }

          ${
            step === 4
              ? `
            <div>
              <h1 class="text-3xl font-light text-white">When do you study best?</h1>
              <p class="mt-1.5 text-sm text-white/75">Choose your preferred daily study window.</p>
            </div>
            <div class="space-y-3">
              ${AVAILABILITY_OPTIONS.map((slot) => {
                const selected = form.availability === slot.id;
                return `
                  <button type="button" data-avail="${escapeHtml(slot.id)}"
                    class="w-full text-left p-5 rounded-2xl transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      selected
                        ? 'bg-white/20 border-2 border-white'
                        : 'bg-white/5 border border-white/25 hover:bg-white/10'
                    }">
                    <div>
                      <div class="text-lg font-bold text-white">${escapeHtml(slot.label)}</div>
                      <div class="text-sm text-white/75 mt-0.5">${escapeHtml(slot.window)}</div>
                    </div>
                    ${selected ? '<span class="text-sm font-bold text-emerald-300">✓</span>' : ''}
                  </button>
                `;
              }).join('')}
            </div>
          `
              : ''
          }

          ${errorMsg ? `<p class="text-sm font-semibold text-amber-300">${escapeHtml(errorMsg)}</p>` : ''}

          <div class="flex items-center justify-between pt-4">
            <button type="button" data-ob-back class="px-5 py-2.5 rounded-xl border border-white/30 bg-white/5 hover:bg-white/15 text-sm font-semibold text-white cursor-pointer">
              ← Back
            </button>
            <button type="button" data-ob-next class="sb-float-btn px-7 py-3 rounded-xl bg-white/10 text-sm font-bold uppercase tracking-wider text-white cursor-pointer">
              ${step === 4 ? 'Enter Study Buddy →' : 'Continue →'}
            </button>
          </div>
        </div>
      </div>
    `;

    // Wire events
    const nameInput = container.querySelector('#ob-name');
    nameInput?.addEventListener('input', (e) => {
      form.name = e.target.value;
      errorMsg = '';
    });

    const collegeWrap = container.querySelector('[data-college-search]');
    if (collegeWrap) {
      wireCollegeSearch(collegeWrap, form.campus, (val) => {
        form.campus = val;
        errorMsg = '';
      });
    }

    container.querySelectorAll('[data-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sk = btn.getAttribute('data-skill');
        if (form.skills.includes(sk)) {
          if (form.skills.length > 1) {
            form.skills = form.skills.filter((s) => s !== sk);
          }
        } else {
          form.skills.push(sk);
        }
        render();
      });
    });

    container.querySelectorAll('[data-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        form.level = btn.getAttribute('data-level');
        render();
      });
    });

    const goalInput = container.querySelector('#ob-goal');
    goalInput?.addEventListener('input', (e) => {
      form.weeklyGoal = e.target.value;
      errorMsg = '';
    });

    container.querySelectorAll('[data-vibe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        form.vibe = btn.getAttribute('data-vibe');
        render();
      });
    });

    const hoursSlider = container.querySelector('#ob-hours');
    const hoursVal = container.querySelector('#ob-hours-val');
    hoursSlider?.addEventListener('input', (e) => {
      form.targetHours = Number(e.target.value);
      if (hoursVal) hoursVal.textContent = `${form.targetHours} hrs`;
    });

    container.querySelectorAll('[data-avail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        form.availability = btn.getAttribute('data-avail');
        render();
      });
    });

    container.querySelector('[data-ob-back]')?.addEventListener('click', () => {
      errorMsg = '';
      if (step === 1) onBack();
      else {
        step -= 1;
        render();
      }
    });

    container.querySelector('[data-ob-next]')?.addEventListener('click', async () => {
      errorMsg = '';
      if (step === 1) {
        if (!form.name.trim()) {
          errorMsg = 'Please enter your name.';
          render();
          return;
        }
        if (!form.campus.trim()) {
          errorMsg = 'Please select or enter your college.';
          render();
          return;
        }
      }
      if (step === 3 && !form.weeklyGoal.trim()) {
        errorMsg = 'Please enter a weekly learning goal.';
        render();
        return;
      }
      if (step < 4) {
        step += 1;
        render();
        return;
      }
      await onComplete(form);
    });
  };

  render();
}
