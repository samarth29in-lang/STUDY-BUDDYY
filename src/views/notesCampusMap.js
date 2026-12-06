import {
  burstConfetti,
  escapeHtml,
  renderCollegeSearchMarkup,
  showToast,
  wireCollegeSearch,
} from '../utils/ui.js';

export function mountNotesCampusMap(container, { store, onStateChanged }) {
  let selectedBuddyId = null;
  let fulfillingId = null;
  let geoStatus = '';

  const render = async () => {
    const state = await store.getState();
    const currentCampus = state.user.campus || 'JSPM Narhe Technical Campus, Pune';

    // College-filtered buddies (prioritize matching college / city peers, always showing nearby campus network)
    const campusLower = currentCampus.toLowerCase();
    const matchingCollege = state.buddies.filter((b) =>
      b.campus.toLowerCase().includes(campusLower.split(',')[0].trim())
    );
    const mapBuddies =
      matchingCollege.length >= 2
        ? matchingCollege
        : state.buddies.slice(0, 6);

    const selectedBuddy =
      mapBuddies.find((b) => b.id === selectedBuddyId) || mapBuddies[0];

    const notesRequests = state.notesRequests || [];
    const liveGeoLabel =
      geoStatus ||
      (state.user.locationDetected ? 'Location Detected' : 'Campus Pin Ready');

    container.innerHTML = `
      <div class="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-10">
        <header>
          <h1 class="text-3xl sm:text-5xl font-light text-white tracking-tight">Campus Map & Notes Req</h1>
          <p class="mt-2 text-base text-white/75">
            Find nearby peers at your college across India and fulfill campus notes requests (<span class="font-bold text-white">req</span>) for EXP.
          </p>
        </header>

        <!-- All-India College Search + Geolocation -->
        <section class="sb-glass rounded-3xl p-6 sm:p-8 space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-end gap-4">
            <div class="flex-1">
              <label for="map-college-input" class="block text-sm font-semibold text-white mb-2">
                Select College (All-India • JSPM, COEP, SPPU, IITs, NITs or Custom)
              </label>
              ${renderCollegeSearchMarkup('map-college-input', currentCampus)}
            </div>

            <button type="button" data-detect-geo
              class="sb-float-btn px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer shrink-0">
              Detect My Campus Location
            </button>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-2">
              ${[
                'JSPM Narhe Technical Campus, Pune',
                'JSPM Hadapsar (Imperial College of Engineering), Pune',
                'JSPM Tathawade (Rajarshi Shahu College of Engineering), Pune',
                'COEP Technological University, Pune',
              ]
                .map(
                  (preset) => `
                <button type="button" data-preset-college="${escapeHtml(preset)}"
                  class="px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                    currentCampus === preset
                      ? 'bg-white text-[#1A1B3A]'
                      : 'bg-white/10 border border-white/25 text-white/85 hover:bg-white/20'
                  }">
                  ${escapeHtml(preset.split(',')[0])}
                </button>`
                )
                .join('')}
            </div>

            <span class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/35 bg-white/10 text-xs font-bold text-white">
              <span class="w-2 h-2 rounded-full ${state.user.locationDetected ? 'bg-emerald-300 animate-pulse' : 'bg-white/70'}"></span>
              <span>${escapeHtml(liveGeoLabel)}</span>
            </span>
          </div>
        </section>

        <!-- Campus Map + Nearby Buddy Card -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-7 sb-glass rounded-3xl p-6 sm:p-8">
            <div class="relative w-full aspect-square max-w-md mx-auto rounded-full bg-[#121933]/50 border border-white/35 overflow-hidden">
              <div class="absolute inset-[16%] rounded-full border border-white/20"></div>
              <div class="absolute inset-[34%] rounded-full border border-white/20"></div>
              <div class="absolute inset-y-0 left-1/2 w-px bg-white/15"></div>
              <div class="absolute inset-x-0 top-1/2 h-px bg-white/15"></div>

              <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
                <div class="w-10 h-10 rounded-full bg-white text-[#1A1B3A] font-extrabold text-xs flex items-center justify-center shadow-lg">
                  YOU
                </div>
                <span class="mt-1 px-2.5 py-0.5 rounded-full bg-[#1A1B3A]/90 border border-white/35 text-[10px] font-bold text-white max-w-40 truncate">
                  ${escapeHtml(currentCampus.split(',')[0])}
                </span>
              </div>

              ${mapBuddies
                .map((b) => {
                  const sel = selectedBuddy?.id === b.id;
                  return `
                    <button type="button" data-map-buddy="${escapeHtml(b.id)}"
                      style="left: ${b.radarX}%; top: ${b.radarY}%"
                      class="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group">
                      <span class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-transform ${
                        sel
                          ? 'scale-125 bg-emerald-300 text-[#1A1B3A] border-2 border-white'
                          : 'bg-white/20 text-white border border-white/50 group-hover:scale-110'
                      }">
                        ${escapeHtml(b.name.split(' ').map((n) => n[0]).join('').slice(0, 2))}
                      </span>
                      <span class="mt-1 block px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap ${
                        sel ? 'bg-white text-[#1A1B3A]' : 'bg-[#1A1B3A]/85 text-white border border-white/25'
                      }">
                        ${escapeHtml(b.name.split(' ')[0])}
                      </span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="lg:col-span-5">
            ${
              selectedBuddy
                ? `
              <div class="sb-glass rounded-3xl p-7 space-y-5">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <span class="text-xs font-semibold text-white/70">${escapeHtml(selectedBuddy.distance)} away</span>
                    <h2 class="text-2xl font-bold text-white mt-1">${escapeHtml(selectedBuddy.name)}</h2>
                  </div>
                  <span class="px-3 py-1 rounded-full bg-white/10 border border-white/30 text-xs font-bold text-white">
                    ${escapeHtml(selectedBuddy.skill)}
                  </span>
                </div>

                <div class="space-y-2.5 text-sm">
                  <div class="flex justify-between gap-4 py-2 border-b border-white/20">
                    <span class="text-white/70">College</span>
                    <span class="font-semibold text-white text-right">${escapeHtml(selectedBuddy.campus)}</span>
                  </div>
                  <div class="flex justify-between py-2 border-b border-white/20">
                    <span class="text-white/70">Study Vibe</span>
                    <span class="font-semibold text-white">${escapeHtml(selectedBuddy.vibe)}</span>
                  </div>
                  <div class="flex justify-between py-2">
                    <span class="text-white/70">Status</span>
                    <span class="font-semibold text-white">${escapeHtml(selectedBuddy.liveStatus)}</span>
                  </div>
                </div>

                <button type="button" data-invite-buddy="${escapeHtml(selectedBuddy.id)}" ${selectedBuddy.inSquad ? 'disabled' : ''}
                  class="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider cursor-pointer ${
                    selectedBuddy.inSquad
                      ? 'bg-white/20 border border-white text-white cursor-default'
                      : 'sb-float-btn text-white'
                  }">
                  ${selectedBuddy.inSquad ? '✓ In Your Squad' : '+ Study Together'}
                </button>
              </div>
            `
                : ''
            }
          </div>
        </section>

        <!-- Notes Requests (req) Section -->
        <section class="space-y-6">
          <div>
            <span class="inline-block px-3 py-1 rounded-full border border-white/35 bg-white/10 text-[11px] font-extrabold uppercase tracking-widest text-white mb-2">
              req • Campus Notes Exchange
            </span>
            <h2 class="text-2xl sm:text-3xl font-light text-white">Notes Requests</h2>
            <p class="text-sm text-white/75 mt-1">Post a subject/topic request or fulfill a peer’s request to earn +80 EXP.</p>
          </div>

          <form data-req-form class="sb-glass rounded-3xl p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div class="md:col-span-4">
              <label for="req-subject" class="block text-xs font-bold uppercase tracking-wider text-white/80 mb-1.5">Subject</label>
              <input id="req-subject" type="text" data-req-subject placeholder="e.g., Computer Networks" required
                class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-sm placeholder:text-white/50 focus:outline-none" />
            </div>
            <div class="md:col-span-5">
              <label for="req-topic" class="block text-xs font-bold uppercase tracking-wider text-white/80 mb-1.5">Topic</label>
              <input id="req-topic" type="text" data-req-topic placeholder="e.g., Subnetting & CIDR numericals" required
                class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-sm placeholder:text-white/50 focus:outline-none" />
            </div>
            <div class="md:col-span-3">
              <button type="submit" class="sb-float-btn w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
                + Post req
              </button>
            </div>
          </form>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${notesRequests
              .map((req) => {
                const done = req.status === 'fulfilled';
                const editing = fulfillingId === req.id;
                return `
                  <article class="sb-glass rounded-3xl p-6 flex flex-col justify-between gap-4">
                    <div class="space-y-3">
                      <div class="flex items-center justify-between gap-2">
                        <span class="px-2.5 py-0.5 rounded-lg bg-white/10 border border-white/25 text-xs font-bold text-white">req • ${escapeHtml(req.createdAt)}</span>
                        <span class="px-3 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/50 text-xs font-bold text-white">+${req.expReward || 80} EXP</span>
                      </div>
                      <h3 class="text-xl font-bold text-white">${escapeHtml(req.subject)}</h3>
                      <p class="text-sm text-white/85">${escapeHtml(req.topic)}</p>
                      <div class="text-xs text-white/65">By ${escapeHtml(req.requestedBy)} • ${escapeHtml(req.college)}</div>
                      ${
                        done && req.fulfilledNote
                          ? `<div class="p-3 rounded-xl bg-white/10 border border-emerald-300/50 text-xs text-white"><strong class="text-emerald-200">Notes Shared:</strong> ${escapeHtml(req.fulfilledNote)}</div>`
                          : ''
                      }
                    </div>

                    ${
                      done
                        ? '<div class="py-2.5 text-center rounded-xl bg-white/15 border border-emerald-300/50 text-xs font-bold uppercase tracking-wider text-emerald-200">✓ Fulfilled</div>'
                        : editing
                          ? `<form data-fulfill-form="${escapeHtml(req.id)}" class="space-y-2.5 pt-2 border-t border-white/20">
                              <input type="text" data-fulfill-note placeholder="Paste summary, link, or attach file..." required
                                class="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/35 text-white text-xs focus:outline-none" />
                              <div class="flex gap-2">
                                <label class="px-3 py-2 rounded-xl bg-white/10 border border-white/30 text-xs font-semibold text-white cursor-pointer">
                                  File
                                  <input type="file" data-fulfill-file class="hidden" />
                                </label>
                                <button type="submit" class="flex-1 py-2 rounded-xl bg-white text-[#1A1B3A] text-xs font-bold uppercase cursor-pointer">Submit (+${req.expReward || 80} EXP)</button>
                              </div>
                            </form>`
                          : `<button type="button" data-open-fulfill="${escapeHtml(req.id)}" class="sb-float-btn w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
                              Fulfill & Earn +${req.expReward || 80} EXP
                            </button>`
                    }
                  </article>
                `;
              })
              .join('')}
          </div>
        </section>
      </div>
    `;

    // Wire College Search
    const collegeBox = container.querySelector('[data-college-search]');
    if (collegeBox) {
      wireCollegeSearch(collegeBox, currentCampus, async (picked) => {
        await store.setCampusLocation({ campus: picked });
        await onStateChanged();
      });
    }

    container.querySelectorAll('[data-preset-college]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await store.setCampusLocation({
          campus: btn.getAttribute('data-preset-college'),
        });
        await onStateChanged();
        render();
      });
    });

    container.querySelector('[data-detect-geo]')?.addEventListener('click', () => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        geoStatus = 'Location Unavailable';
        render();
        return;
      }
      geoStatus = 'Detecting...';
      render();
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords = {
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4)),
          };
          await store.setCampusLocation({ coords, locationDetected: true });
          geoStatus = `Detected • ${coords.lat}, ${coords.lng}`;
          await onStateChanged();
          render();
        },
        async () => {
          await store.setCampusLocation({ locationDetected: false });
          geoStatus = 'Campus Pin Ready';
          await onStateChanged();
          render();
        },
        { timeout: 6000 }
      );
    });

    container.querySelectorAll('[data-map-buddy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedBuddyId = btn.getAttribute('data-map-buddy');
        render();
      });
    });

    container.querySelector('[data-invite-buddy]')?.addEventListener('click', async (e) => {
      const id = e.currentTarget.getAttribute('data-invite-buddy');
      const { buddy } = await store.addBuddyToSquad(id);
      if (buddy) showToast(`Invited ${buddy.name} to your squad!`);
      await onStateChanged();
      render();
    });

    container.querySelector('[data-req-form]')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const subj = container.querySelector('[data-req-subject]')?.value || '';
      const topic = container.querySelector('[data-req-topic]')?.value || '';
      await store.createNotesRequest({ subject: subj, topic });
      showToast(`Notes request posted for ${subj}`);
      await onStateChanged();
      render();
    });

    container.querySelectorAll('[data-open-fulfill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        fulfillingId = btn.getAttribute('data-open-fulfill');
        render();
      });
    });

    container.querySelectorAll('[data-fulfill-file]').forEach((input) => {
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        const noteInput = input.closest('form')?.querySelector('[data-fulfill-note]');
        if (file && noteInput) {
          noteInput.value = `Uploaded file: ${file.name}`;
        }
      });
    });

    container.querySelectorAll('[data-fulfill-form]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = form.getAttribute('data-fulfill-form');
        const note = form.querySelector('[data-fulfill-note]')?.value || '';
        const { expAwarded } = await store.fulfillNotesRequest(id, note);
        fulfillingId = null;
        if (expAwarded > 0) {
          burstConfetti();
          showToast(`Notes fulfilled! +${expAwarded} EXP`);
        }
        await onStateChanged();
        render();
      });
    });
  };

  render();
}
