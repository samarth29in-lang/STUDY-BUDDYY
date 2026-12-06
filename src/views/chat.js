import { CHAT_QUICK_PROMPTS } from '../data/seedData.js';
import { escapeHtml } from '../utils/ui.js';

export function mountChat(container, { store, onStateChanged }) {
  let channel = 'squad'; // 'squad' | 'campus'

  const render = async () => {
    const state = await store.getState();
    const squadBuddies = state.buddies.filter((b) => b.inSquad);
    const messages =
      channel === 'squad'
        ? state.chat?.squad || []
        : (state.chat?.campus || []).filter(
            (m) =>
              !state.user.campus ||
              m.campus === state.user.campus ||
              m.campus?.toLowerCase().includes('jspm') ||
              m.isSelf
          );

    container.innerHTML = `
      <div class="max-w-5xl mx-auto px-5 lg:px-8 py-8 space-y-6">
        <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 class="text-3xl sm:text-5xl font-light text-white tracking-tight">Squad & Campus Chat</h1>
            <p class="mt-1.5 text-sm sm:text-base text-white/75">
              ${
                channel === 'squad'
                  ? `${escapeHtml(state.squadName)} • ${squadBuddies.length + 1} members`
                  : `Campus Lounge • ${escapeHtml(state.user.campus)}`
              }
            </p>
          </div>

          <div class="inline-flex p-1.5 rounded-2xl sb-glass self-start">
            <button type="button" data-chat-tab="squad"
              class="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer ${
                channel === 'squad' ? 'bg-white/25 text-white' : 'text-white/75 hover:text-white'
              }">
              Squad Chat
            </button>
            <button type="button" data-chat-tab="campus"
              class="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer ${
                channel === 'campus' ? 'bg-white/25 text-white' : 'text-white/75 hover:text-white'
              }">
              Campus Lounge
            </button>
          </div>
        </header>

        <section class="sb-glass rounded-3xl p-5 sm:p-7 flex flex-col gap-5">
          <!-- Quick Study & Cheer Chips -->
          <div class="flex flex-wrap gap-2">
            ${CHAT_QUICK_PROMPTS.map(
              (chip) => `
              <button type="button" data-chat-chip="${escapeHtml(chip)}"
                class="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-xs font-semibold text-white cursor-pointer transition-colors">
                ${escapeHtml(chip)}
              </button>
            `
            ).join('')}
          </div>

          <!-- Message Feed -->
          <div id="sb-chat-feed" class="h-96 overflow-y-auto space-y-3.5 pr-1">
            ${
              messages.length === 0
                ? '<div class="h-full flex items-center justify-center text-sm text-white/65">No messages yet in this channel. Say hello!</div>'
                : messages
                    .map(
                      (msg) => `
                    <div class="flex ${msg.isSelf ? 'justify-end' : 'justify-start'}">
                      <div class="max-w-[82%] px-4 py-3 rounded-2xl ${
                        msg.isSelf
                          ? 'bg-white/25 border border-white/45 text-white'
                          : 'bg-white/10 border border-white/25 text-white'
                      }">
                        <div class="flex items-center justify-between gap-4 mb-1">
                          <span class="text-xs font-bold text-emerald-200">${escapeHtml(msg.sender)}</span>
                          <span class="text-[11px] text-white/60 tabular-nums">${escapeHtml(msg.time)}</span>
                        </div>
                        <p class="text-sm leading-relaxed">${escapeHtml(msg.text)}</p>
                      </div>
                    </div>
                  `
                    )
                    .join('')
            }
          </div>

          <!-- Message Composer -->
          <form data-chat-form class="flex gap-3 pt-2 border-t border-white/20">
            <input type="text" data-chat-input placeholder="Message ${channel === 'squad' ? 'your squad' : 'your campus'}..." required
              class="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-sm placeholder:text-white/55 focus:bg-white/15 focus:outline-none" />
            <button type="submit" class="sb-float-btn px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer shrink-0">
              Send →
            </button>
          </form>
        </section>
      </div>
    `;

    const feed = container.querySelector('#sb-chat-feed');
    if (feed) feed.scrollTop = feed.scrollHeight;

    container.querySelectorAll('[data-chat-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        channel = btn.getAttribute('data-chat-tab');
        render();
      });
    });

    const sendText = async (text) => {
      if (!text.trim()) return;
      await store.sendChatMessage({ channel, text });
      await onStateChanged();
      render();
    };

    container.querySelectorAll('[data-chat-chip]').forEach((btn) => {
      btn.addEventListener('click', () => sendText(btn.getAttribute('data-chat-chip')));
    });

    container.querySelector('[data-chat-form]')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = container.querySelector('[data-chat-input]');
      if (!input?.value.trim()) return;
      const val = input.value;
      input.value = '';
      await sendText(val);
    });
  };

  render();
}
