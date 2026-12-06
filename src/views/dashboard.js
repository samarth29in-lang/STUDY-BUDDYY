import {
  CHECK_IN_PRESETS,
  CHESS_PUZZLES,
  GAME_UNLOCKS,
} from '../data/seedData.js';
import { DIFFICULTY_EXP } from '../data/quizPool.js';
import { burstConfetti, escapeHtml, showToast } from '../utils/ui.js';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];
const PIECE_SYMBOLS = {
  w: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  b: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' },
};

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function generatePattern(count) {
  const arr = Array.from({ length: 16 }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export function mountDashboard(container, { store, initialTab = 'workspace', onNavigate, onStateChanged }) {
  let activeTab = initialTab; // 'workspace' | 'quizzes'
  let activeGame = 'quiz'; // 'quiz' | 'chess' | 'logic'

  // Persistent timer state across re-renders
  let presetMinutes = 25;
  let secondsLeft = 25 * 60;
  let timerRunning = false;
  let timerInterval = null;
  const cheerCooldowns = {};

  // Rotating Quiz local session state
  let quizDifficulty = 'Easy';
  let quizQuestions = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizPicked = null;
  let quizPhase = 'idle'; // 'idle' | 'playing' | 'done'
  let quizEarned = 0;

  // Chess Tactics state
  let puzzleIdx = 0;
  let selectedSq = null;
  let chessStatus = 'playing';
  let showHint = false;

  // Memory Grid state
  let patternRound = 1;
  let patternPhase = 'idle';
  let targetTiles = [];
  let pickedTiles = [];
  let patternTimer = null;

  const stopTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerRunning = false;
  };

  const cleanup = () => {
    stopTimer();
    if (patternTimer) clearTimeout(patternTimer);
  };

  const render = async () => {
    const state = await store.getState();
    const squadBuddies = state.buddies.filter((b) => b.inSquad);
    const completedTasks = state.checklist.filter((c) => c.completed).length;
    const elapsedMinutes = Math.floor((presetMinutes * 60 - secondsLeft) / 60);

    const totalSec = presetMinutes * 60;
    const pct = Math.min(100, Math.round(((totalSec - secondsLeft) / totalSec) * 100));
    const radius = 82;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (pct / 100) * circ;

    container.innerHTML = `
      <div class="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-8">
        <!-- Dashboard Header + Workspace / Quizzes Switcher -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/35 bg-white/10 text-xs font-bold uppercase tracking-wider text-white mb-3">
              <span>🔥 ${state.squadStreak}-Day Squad Streak</span>
              <span>•</span>
              <span>${state.user.loginStreak || 1}-Day Login Streak</span>
            </div>
            <h1 class="text-3xl sm:text-5xl font-light text-white tracking-tight">
              ${escapeHtml(state.squadName)}
            </h1>
            <p class="mt-1 text-sm sm:text-base text-white/75">
              ${escapeHtml(state.user.campus)}
            </p>
          </div>

          <div class="inline-flex p-1.5 rounded-2xl sb-glass self-start">
            <button type="button" data-dash-tab="workspace"
              class="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === 'workspace' ? 'bg-white/25 text-white' : 'text-white/75 hover:text-white'
              }">
              Focus Workspace
            </button>
            <button type="button" data-dash-tab="quizzes"
              class="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === 'quizzes' ? 'bg-white/25 text-white' : 'text-white/75 hover:text-white'
              }">
              Quizzes & Mini-Games
            </button>
          </div>
        </div>

        ${
          activeTab === 'workspace'
            ? renderWorkspaceMarkup(state, squadBuddies, completedTasks, elapsedMinutes, pct, radius, circ, offset)
            : renderQuizzesMarkup(state)
        }
      </div>
    `;

    wireEvents(state);
  };

  const renderWorkspaceMarkup = (
    state,
    squadBuddies,
    completedTasks,
    elapsedMinutes,
    pct,
    radius,
    circ,
    offset
  ) => `
    <!-- Daily Check-In + Quick Shortcuts -->
    <section class="sb-glass rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
      <div>
        <div class="text-base font-bold text-white">Daily Check-In (+50 EXP)</div>
        <div class="text-sm text-white/75">Tap your focus goal for today</div>
      </div>

      <div class="flex flex-wrap gap-2.5">
        ${CHECK_IN_PRESETS.map((preset) => {
          const active = state.user.lastCheckIn === preset;
          return `
            <button type="button" data-checkin="${escapeHtml(preset)}"
              class="px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-white/25 border-2 border-white text-white'
                  : 'bg-white/10 border border-white/30 text-white/85 hover:bg-white/15'
              }">
              ${active ? '✓ ' : ''}${escapeHtml(preset)}
            </button>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Active Squad Members Strip with 1-Tap Cheer -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-white">Active Squad Buddies (${squadBuddies.length})</h2>
        <div class="flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
          <button type="button" data-go-route="chat" class="text-white/80 hover:text-white underline underline-offset-4 cursor-pointer">Open Squad Chat</button>
          <button type="button" data-go-route="squads" class="text-white/80 hover:text-white underline underline-offset-4 cursor-pointer">Edit Squad</button>
        </div>
      </div>

      ${
        squadBuddies.length === 0
          ? `<div class="sb-glass rounded-2xl p-6 flex items-center justify-between gap-4">
              <p class="text-sm text-white/80">No buddies in your squad yet. Add peers from Study Squads.</p>
              <button type="button" data-go-route="squads" class="sb-float-btn px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer">Find Buddies</button>
            </div>`
          : `<div class="flex gap-4 overflow-x-auto pb-2 snap-x">
              ${squadBuddies
                .map((b) => {
                  const cooling = Boolean(cheerCooldowns[b.id]);
                  return `
                    <div class="snap-start shrink-0 w-72 sb-glass rounded-2xl p-5 flex flex-col justify-between gap-4">
                      <div class="space-y-2">
                        <div class="flex items-center justify-between text-xs text-white/75 font-semibold">
                          <span>${escapeHtml(b.skill)}</span>
                          <span>${escapeHtml(b.vibe)}</span>
                        </div>
                        <h3 class="text-lg font-bold text-white truncate">${escapeHtml(b.name)}</h3>
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-xs font-semibold text-white">
                          <span class="w-2 h-2 rounded-full ${b.status === 'focusing' ? 'bg-amber-300 animate-pulse' : 'bg-emerald-300'}"></span>
                          <span>${escapeHtml(b.liveStatus)}</span>
                        </div>
                      </div>
                      <button type="button" data-cheer-id="${escapeHtml(b.id)}" ${cooling ? 'disabled' : ''}
                        class="w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-between transition-all ${
                          cooling
                            ? 'bg-white/25 border border-white text-white cursor-default'
                            : 'bg-white/10 hover:bg-white/20 border border-white/35 text-white cursor-pointer'
                        }">
                        <span>${cooling ? 'Cheered ✓' : 'Cheer 👏'}</span>
                        <span class="tabular-nums">${b.cheers || 0}</span>
                      </button>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </section>

    <!-- Weekly Checklist & Pomodoro Focus Timer -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Personal Weekly Checklist -->
      <div class="lg:col-span-7 sb-glass rounded-3xl p-6 sm:p-8 flex flex-col">
        <div class="flex items-baseline justify-between mb-5">
          <div>
            <h2 class="text-2xl font-bold text-white">Weekly Checklist</h2>
            <p class="text-xs text-white/70 mt-0.5">+150 EXP per completed task</p>
          </div>
          <span class="text-sm font-semibold text-white/80 tabular-nums">${completedTasks} of ${state.checklist.length} done</span>
        </div>

        <form data-checklist-form class="flex gap-3 mb-5">
          <input type="text" data-checklist-input placeholder="Add a weekly study task..." required
            class="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white/10 border border-white/35 text-white text-sm placeholder:text-white/55 focus:bg-white/15 focus:outline-none" />
          <button type="submit" class="sb-float-btn px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer shrink-0">
            + Add
          </button>
        </form>

        <ul class="space-y-3 flex-1">
          ${
            state.checklist.length === 0
              ? '<li class="py-8 text-center text-sm text-white/70">No tasks yet. Add your first study goal above.</li>'
              : state.checklist
                  .map(
                    (item) => `
                  <li class="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/10 border border-white/25">
                    <button type="button" data-toggle-task="${escapeHtml(item.id)}" class="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer">
                      <span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                        item.completed ? 'bg-white text-[#1A1B3A] font-extrabold' : 'border border-white/50'
                      }">${item.completed ? '✓' : ''}</span>
                      <span class="text-sm ${item.completed ? 'line-through text-white/55' : 'text-white font-medium'}">${escapeHtml(item.text)}</span>
                    </button>
                    <button type="button" data-delete-task="${escapeHtml(item.id)}" aria-label="Delete task" class="text-white/60 hover:text-white px-2 py-1 text-sm cursor-pointer">✕</button>
                  </li>
                `
                  )
                  .join('')
          }
        </ul>
      </div>

      <!-- Pomodoro Focus Timer -->
      <div id="sb-pomodoro-card" class="lg:col-span-5 sb-glass rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-5">
            <div>
              <h2 class="text-2xl font-bold text-white">Focus Timer</h2>
              <p class="text-xs text-white/70 mt-0.5">+10 EXP per minute</p>
            </div>
            <div class="flex gap-2">
              ${[25, 50]
                .map(
                  (m) => `
                <button type="button" data-preset-mins="${m}"
                  class="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    presetMinutes === m
                      ? 'bg-white text-[#1A1B3A]'
                      : 'bg-white/10 border border-white/30 text-white hover:bg-white/20'
                  }">
                  ${m}m
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="py-4 flex justify-center">
            <div class="relative inline-flex items-center justify-center w-48 h-48">
              <svg width="192" height="192" class="-rotate-90">
                <circle cx="96" cy="96" r="${radius}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="10"></circle>
                <circle cx="96" cy="96" r="${radius}" fill="none" stroke="#FFFFFF" stroke-width="10"
                  stroke-dasharray="${circ}" stroke-dashoffset="${offset}" stroke-linecap="round"></circle>
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span id="sb-timer-display" class="text-4xl font-extrabold text-white tabular-nums">${formatTime(secondsLeft)}</span>
                <span class="text-xs uppercase tracking-widest text-white/70 mt-1">${timerRunning ? 'In Session' : 'Ready'}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-3 mt-3">
          <div class="flex gap-3">
            <button type="button" data-timer-toggle class="sb-float-btn flex-1 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider text-white cursor-pointer">
              ${timerRunning ? 'Pause' : 'Start Focus'}
            </button>
            <button type="button" data-timer-reset class="px-4 py-3.5 rounded-xl border border-white/35 bg-white/10 hover:bg-white/20 text-sm font-bold text-white cursor-pointer">
              Reset
            </button>
          </div>
          ${
            elapsedMinutes >= 1
              ? `<button type="button" data-timer-log class="w-full py-2.5 rounded-xl border border-white/35 bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
                  Log ${elapsedMinutes} min${elapsedMinutes > 1 ? 's' : ''} (+${elapsedMinutes * 10} EXP)
                </button>`
              : ''
          }
        </div>
      </div>
    </section>
  `;

  const renderQuizzesMarkup = (state) => {
    const userExp = state.user.xp || 0;
    const activeGate = GAME_UNLOCKS.find((g) => g.id === activeGame) || GAME_UNLOCKS[0];
    const unlocked = userExp >= activeGate.requiredExp;

    return `
      <!-- EXP-Gated Game Selector -->
      <section class="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${GAME_UNLOCKS.map((game) => {
          const isUnlocked = userExp >= game.requiredExp;
          const isCurrent = activeGame === game.id;
          return `
            <button type="button" data-game-select="${game.id}"
              class="text-left p-5 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                isCurrent ? 'sb-glass border-2 border-white' : 'sb-glass-soft hover:bg-white/10'
              }">
              <div class="flex items-center justify-between gap-2">
                <span class="text-base font-bold text-white">${escapeHtml(game.title)}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  isUnlocked
                    ? 'bg-emerald-400/25 border border-emerald-300/60 text-white'
                    : 'bg-white/10 border border-white/30 text-white/80'
                }">
                  ${isUnlocked ? 'Unlocked' : `🔒 ${game.requiredExp} EXP`}
                </span>
              </div>
              <p class="text-xs text-white/75">
                ${
                  isUnlocked
                    ? escapeHtml(game.description)
                    : `Need ${game.requiredExp - userExp} more EXP to unlock.`
                }
              </p>
            </button>
          `;
        }).join('')}
      </section>

      ${
        !unlocked
          ? `<section class="sb-glass rounded-3xl p-10 text-center max-w-xl mx-auto space-y-4">
              <div class="text-3xl">🔒</div>
              <h2 class="text-2xl font-bold text-white">${escapeHtml(activeGate.title)} Locked</h2>
              <p class="text-sm text-white/80">
                Earn EXP from Focus Sessions, Daily Login, Checklist tasks, or Notes Requests to reach <strong>${activeGate.requiredExp} EXP</strong>.
              </p>
            </section>`
          : activeGame === 'quiz'
            ? renderRotatingQuizMarkup(state)
            : activeGame === 'chess'
              ? renderChessMarkup(state)
              : renderMemoryGridMarkup()
      }
    `;
  };

  const renderRotatingQuizMarkup = (state) => {
    const expCfg = DIFFICULTY_EXP[quizDifficulty] || DIFFICULTY_EXP.Easy;
    const currentQ = quizQuestions[quizIndex];

    return `
      <section class="sb-glass rounded-3xl p-7 sm:p-10 max-w-3xl mx-auto space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-white">Dynamic Rotating Quiz</h2>
            <p class="text-xs text-white/75 mt-1">
              GK, C, Python, Web Dev, Discrete Math & Physics • ${state.seenQuestionIds.length} seen tracked
            </p>
          </div>

          <div class="inline-flex p-1 rounded-xl bg-white/10 border border-white/30 self-start">
            ${['Easy', 'Medium', 'Hard']
              .map(
                (diff) => `
              <button type="button" data-quiz-diff="${diff}"
                class="px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer ${
                  quizDifficulty === diff
                    ? 'bg-white text-[#1A1B3A]'
                    : 'text-white/80 hover:text-white'
                }">${diff}</button>
            `
              )
              .join('')}
          </div>
        </div>

        ${
          quizPhase === 'idle'
            ? `
          <div class="py-6 text-center space-y-5">
            <div class="inline-block px-4 py-1.5 rounded-full border border-white/35 bg-white/10 text-xs font-bold uppercase tracking-wider text-white">
              ${quizDifficulty} Mode • +${expCfg.perCorrect} EXP / Correct (+${expCfg.bonus} Bonus)
            </div>
            <p class="text-base text-white/85 max-w-lg mx-auto">
              Pulls 5 fresh unseen questions shuffled from the ${quizDifficulty} pool without repeating until a full cycle finishes.
            </p>
            <button type="button" data-start-quiz class="sb-float-btn px-8 py-3.5 rounded-2xl text-sm font-bold uppercase tracking-wider text-white cursor-pointer">
              Start 5-Question Round →
            </button>
          </div>
        `
            : quizPhase === 'done'
              ? `
          <div class="py-6 text-center space-y-5">
            <div class="text-5xl font-extrabold text-white tabular-nums">${quizScore} / ${quizQuestions.length}</div>
            <h3 class="text-2xl font-bold text-white">Round Complete!</h3>
            <p class="text-base text-emerald-200 font-semibold">Earned +${quizEarned} EXP (${quizDifficulty} Mode)</p>
            <button type="button" data-start-quiz class="sb-float-btn px-7 py-3 rounded-2xl text-sm font-bold uppercase tracking-wider text-white cursor-pointer">
              Play Next Fresh Set →
            </button>
          </div>
        `
              : `
          <div class="space-y-5">
            <div class="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/75">
              <span>${escapeHtml(currentQ.topic)} • ${quizDifficulty}</span>
              <span>Question ${quizIndex + 1} of ${quizQuestions.length}</span>
            </div>

            <h3 class="text-xl sm:text-2xl font-semibold text-white leading-snug">
              ${escapeHtml(currentQ.question)}
            </h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${currentQ.options
                .map((opt, idx) => {
                  const answered = quizPicked !== null;
                  const isCorrect = idx === currentQ.answerIndex;
                  const isPicked = idx === quizPicked;
                  let cls = 'bg-white/10 border border-white/30 hover:bg-white/20 text-white';
                  if (answered) {
                    if (isCorrect) cls = 'bg-emerald-400/30 border-2 border-emerald-300 text-white';
                    else if (isPicked) cls = 'bg-rose-400/25 border border-rose-300 text-white/80';
                    else cls = 'bg-white/5 border border-white/20 text-white/55';
                  }
                  return `
                    <button type="button" data-quiz-opt="${idx}" ${answered ? 'disabled' : ''}
                      class="p-4 rounded-2xl text-left text-sm font-semibold transition-all cursor-pointer disabled:cursor-default ${cls}">
                      ${escapeHtml(opt)}
                    </button>
                  `;
                })
                .join('')}
            </div>

            ${
              quizPicked !== null
                ? `<div class="flex items-center justify-between pt-2">
                    <span class="text-sm font-bold ${
                      quizPicked === currentQ.answerIndex ? 'text-emerald-300' : 'text-amber-300'
                    }">
                      ${
                        quizPicked === currentQ.answerIndex
                          ? `Correct! (+${expCfg.perCorrect} EXP)`
                          : `Answer: ${escapeHtml(currentQ.options[currentQ.answerIndex])}`
                      }
                    </span>
                    <button type="button" data-quiz-next class="px-6 py-2.5 rounded-xl bg-white text-[#1A1B3A] font-bold text-sm cursor-pointer">
                      ${quizIndex + 1 < quizQuestions.length ? 'Next →' : 'Finish Round'}
                    </button>
                  </div>`
                : ''
            }
          </div>
        `
        }
      </section>
    `;
  };

  const renderChessMarkup = (state) => {
    const puzzle = CHESS_PUZZLES[puzzleIdx];
    const solvedBefore = (state.solvedPuzzleIds || []).includes(puzzle.id);
    const boardPieces = { ...puzzle.pieces };
    if (chessStatus === 'solved') {
      boardPieces[puzzle.to] = boardPieces[puzzle.from];
      delete boardPieces[puzzle.from];
    }

    return `
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-7 sb-glass rounded-3xl p-6 sm:p-8">
          <div class="grid grid-cols-8 aspect-square max-w-md mx-auto rounded-2xl overflow-hidden border border-white/35 select-none">
            ${RANKS.map((rank, rIdx) =>
              FILES.map((file, fIdx) => {
                const sq = `${file}${rank}`;
                const isLight = (rIdx + fIdx) % 2 === 0;
                const piece = boardPieces[sq];
                const isSel = selectedSq === sq;
                const isWin = chessStatus === 'solved' && sq === puzzle.to;

                return `
                  <button type="button" data-chess-sq="${sq}"
                    class="relative aspect-square flex items-center justify-center text-3xl sm:text-4xl cursor-pointer ${
                      isWin
                        ? 'bg-emerald-400/50'
                        : isSel
                          ? 'bg-white/40 ring-2 ring-inset ring-white'
                          : isLight
                            ? 'bg-white/20 hover:bg-white/30'
                            : 'bg-[#1A1B3A]/65 hover:bg-[#1A1B3A]/85'
                    }">
                    ${
                      piece
                        ? `<span class="${
                            piece.side === 'w'
                              ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]'
                              : 'text-amber-300'
                          }">${PIECE_SYMBOLS[piece.side][piece.type]}</span>`
                        : ''
                    }
                  </button>
                `;
              }).join('')
            ).join('')}
          </div>
        </div>

        <div class="lg:col-span-5 sb-glass rounded-3xl p-7 space-y-5">
          <div class="flex items-center justify-between">
            <span class="px-3 py-1 rounded-full border border-white/35 bg-white/10 text-xs font-bold">+${solvedBefore ? 25 : puzzle.xp} EXP</span>
            ${solvedBefore ? '<span class="text-xs font-bold text-emerald-300">✓ Solved</span>' : ''}
          </div>
          <h3 class="text-2xl font-bold text-white">${escapeHtml(puzzle.title)}</h3>
          <p class="text-sm text-white/80">${escapeHtml(puzzle.prompt)}</p>
          <p class="text-xs text-white/65">Tap a White piece, then tap the winning square.</p>
          ${chessStatus === 'wrong' ? '<p class="text-sm font-bold text-amber-300">Not quite — look for the direct checkmate!</p>' : ''}
          ${chessStatus === 'solved' ? '<p class="text-sm font-bold text-emerald-300">Checkmate! Clean tactic solved.</p>' : ''}
          ${showHint ? `<div class="p-3 rounded-xl bg-white/10 border border-white/25 text-xs text-white/85">${escapeHtml(puzzle.hint)}</div>` : ''}
          <div class="flex gap-3 pt-2">
            <button type="button" data-chess-hint class="px-4 py-2.5 rounded-xl border border-white/35 bg-white/10 text-xs font-bold uppercase tracking-wider text-white cursor-pointer">
              ${showHint ? 'Hide Hint' : 'Hint'}
            </button>
            <button type="button" data-chess-next class="flex-1 py-2.5 rounded-xl bg-white text-[#1A1B3A] text-xs font-bold uppercase tracking-wider cursor-pointer">
              Next Puzzle →
            </button>
          </div>
        </div>
      </section>
    `;
  };

  const renderMemoryGridMarkup = () => `
    <section class="max-w-lg mx-auto sb-glass rounded-3xl p-7 sm:p-9 space-y-6 text-center">
      <div>
        <h2 class="text-2xl font-bold text-white">Memory Pattern Grid</h2>
        <p class="text-xs text-white/75 mt-1">Round ${patternRound} of 3 • Clear all 3 rounds for +90 EXP</p>
      </div>

      <div class="grid grid-cols-4 gap-3 max-w-xs mx-auto">
        ${Array.from({ length: 16 }, (_, idx) => {
          const isTarget = targetTiles.includes(idx);
          const isPicked = pickedTiles.includes(idx);
          const lit =
            (patternPhase === 'memorize' && isTarget) ||
            (patternPhase === 'recall' && isPicked) ||
            (patternPhase === 'won' && isTarget) ||
            (patternPhase === 'lost' && isTarget);
          return `
            <button type="button" data-grid-tile="${idx}" ${patternPhase !== 'recall' ? 'disabled' : ''}
              class="aspect-square rounded-xl border transition-all cursor-pointer disabled:cursor-default ${
                lit ? 'bg-white border-white shadow-lg' : 'bg-white/10 border-white/30 hover:bg-white/20'
              }"></button>
          `;
        }).join('')}
      </div>

      <div>
        ${
          patternPhase === 'idle'
            ? '<button type="button" data-start-pattern class="sb-float-btn px-7 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer">Start Memory Challenge</button>'
            : patternPhase === 'memorize'
              ? '<p class="text-sm font-bold text-amber-300">Memorize the glowing tiles...</p>'
              : patternPhase === 'recall'
                ? `<p class="text-sm font-semibold text-white">Select ${targetTiles.length} tiles (${pickedTiles.length}/${targetTiles.length})</p>`
                : patternPhase === 'lost'
                  ? '<button type="button" data-start-pattern class="px-6 py-2.5 rounded-xl bg-white text-[#1A1B3A] text-xs font-bold uppercase cursor-pointer">Missed — Retry Round 1</button>'
                  : '<button type="button" data-start-pattern class="px-6 py-2.5 rounded-xl bg-white text-[#1A1B3A] text-xs font-bold uppercase cursor-pointer">Cleared! Play Again</button>'
        }
      </div>
    </section>
  `;

  const wireEvents = (state) => {
    container.querySelectorAll('[data-dash-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-dash-tab');
        render();
      });
    });

    container.querySelectorAll('[data-go-route]').forEach((btn) => {
      btn.addEventListener('click', () => onNavigate(btn.getAttribute('data-go-route')));
    });

    container.querySelectorAll('[data-checkin]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const preset = btn.getAttribute('data-checkin');
        await store.dailyCheckIn(preset);
        showToast(`Checked in: ${preset}! +50 EXP`);
        await onStateChanged();
        render();
      });
    });

    container.querySelectorAll('[data-cheer-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-cheer-id');
        if (cheerCooldowns[id]) return;
        cheerCooldowns[id] = true;
        const { cheeredName } = await store.cheerBuddy(id);
        showToast(`You cheered ${cheeredName}! 👏`);
        await onStateChanged();
        render();
        setTimeout(() => {
          cheerCooldowns[id] = false;
        }, 3500);
      });
    });

    container.querySelector('[data-checklist-form]')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = container.querySelector('[data-checklist-input]');
      if (!input?.value.trim()) return;
      await store.addChecklistItem(input.value);
      await onStateChanged();
      render();
    });

    container.querySelectorAll('[data-toggle-task]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const res = await store.toggleChecklistItem(btn.getAttribute('data-toggle-task'));
        if (res._xpDelta > 0) {
          burstConfetti();
          showToast(`Task complete! +${res._xpDelta} EXP`);
        }
        await onStateChanged();
        render();
      });
    });

    container.querySelectorAll('[data-delete-task]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await store.deleteChecklistItem(btn.getAttribute('data-delete-task'));
        await onStateChanged();
        render();
      });
    });

    container.querySelectorAll('[data-preset-mins]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopTimer();
        presetMinutes = Number(btn.getAttribute('data-preset-mins'));
        secondsLeft = presetMinutes * 60;
        render();
      });
    });

    container.querySelector('[data-timer-toggle]')?.addEventListener('click', () => {
      if (timerRunning) {
        stopTimer();
        render();
      } else {
        timerRunning = true;
        timerInterval = setInterval(async () => {
          if (secondsLeft <= 1) {
            stopTimer();
            await store.logFocusSession(presetMinutes);
            burstConfetti();
            showToast(`Focus session complete! +${presetMinutes * 10} EXP`);
            secondsLeft = presetMinutes * 60;
            await onStateChanged();
            render();
          } else {
            secondsLeft -= 1;
            const disp = container.querySelector('#sb-timer-display');
            if (disp) disp.textContent = formatTime(secondsLeft);
            else render();
          }
        }, 1000);
        render();
      }
    });

    container.querySelector('[data-timer-reset]')?.addEventListener('click', () => {
      stopTimer();
      secondsLeft = presetMinutes * 60;
      render();
    });

    container.querySelector('[data-timer-log]')?.addEventListener('click', async () => {
      const mins = Math.floor((presetMinutes * 60 - secondsLeft) / 60);
      if (mins < 1) return;
      stopTimer();
      await store.logFocusSession(mins);
      burstConfetti();
      showToast(`Logged ${mins} focus minutes! +${mins * 10} EXP`);
      secondsLeft = presetMinutes * 60;
      await onStateChanged();
      render();
    });

    // Quizzes & Mini-Games wiring
    container.querySelectorAll('[data-game-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGame = btn.getAttribute('data-game-select');
        render();
      });
    });

    container.querySelectorAll('[data-quiz-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizDifficulty = btn.getAttribute('data-quiz-diff');
        quizPhase = 'idle';
        quizQuestions = [];
        quizPicked = null;
        render();
      });
    });

    container.querySelectorAll('[data-start-quiz]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const { questions } = await store.startRotatingQuiz(quizDifficulty, 5);
        quizQuestions = questions;
        quizIndex = 0;
        quizScore = 0;
        quizPicked = null;
        quizPhase = 'playing';
        await onStateChanged();
        render();
      });
    });

    container.querySelectorAll('[data-quiz-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizPicked !== null) return;
        quizPicked = Number(btn.getAttribute('data-quiz-opt'));
        if (quizPicked === quizQuestions[quizIndex].answerIndex) {
          quizScore += 1;
        }
        render();
      });
    });

    container.querySelector('[data-quiz-next]')?.addEventListener('click', async () => {
      if (quizIndex + 1 < quizQuestions.length) {
        quizIndex += 1;
        quizPicked = null;
        render();
      } else {
        const { expEarned } = await store.completeRotatingQuiz({
          difficulty: quizDifficulty,
          correctCount: quizScore,
          totalCount: quizQuestions.length,
        });
        quizEarned = expEarned;
        quizPhase = 'done';
        burstConfetti();
        showToast(`Quiz finished! +${expEarned} EXP`);
        await onStateChanged();
        render();
      }
    });

    // Chess Tactics wiring
    container.querySelectorAll('[data-chess-sq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (chessStatus === 'solved') return;
        const sq = btn.getAttribute('data-chess-sq');
        const puzzle = CHESS_PUZZLES[puzzleIdx];
        const piece = puzzle.pieces[sq];

        if (piece && piece.side === 'w') {
          selectedSq = sq;
          chessStatus = 'playing';
          render();
          return;
        }
        if (!selectedSq) return;

        if (selectedSq === puzzle.from && sq === puzzle.to) {
          chessStatus = 'solved';
          const solvedBefore = (state.solvedPuzzleIds || []).includes(puzzle.id);
          const earned = solvedBefore ? 25 : puzzle.xp;
          await store.recordBrainBreakReward({ xp: earned, puzzleId: puzzle.id });
          burstConfetti();
          showToast(`Checkmate! +${earned} EXP`);
          await onStateChanged();
        } else {
          chessStatus = 'wrong';
          selectedSq = null;
        }
        render();
      });
    });

    container.querySelector('[data-chess-hint]')?.addEventListener('click', () => {
      showHint = !showHint;
      render();
    });

    container.querySelector('[data-chess-next]')?.addEventListener('click', () => {
      puzzleIdx = (puzzleIdx + 1) % CHESS_PUZZLES.length;
      selectedSq = null;
      chessStatus = 'playing';
      showHint = false;
      render();
    });

    // Memory Pattern Grid wiring
    container.querySelectorAll('[data-start-pattern]').forEach((btn) => {
      btn.addEventListener('click', () => {
        patternRound = 1;
        targetTiles = generatePattern(4);
        pickedTiles = [];
        patternPhase = 'memorize';
        render();
        patternTimer = setTimeout(() => {
          patternPhase = 'recall';
          render();
        }, 1800);
      });
    });

    container.querySelectorAll('[data-grid-tile]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (patternPhase !== 'recall') return;
        const idx = Number(btn.getAttribute('data-grid-tile'));
        if (pickedTiles.includes(idx)) return;
        if (!targetTiles.includes(idx)) {
          patternPhase = 'lost';
          render();
          return;
        }
        pickedTiles.push(idx);
        if (pickedTiles.length === targetTiles.length) {
          if (patternRound >= 3) {
            patternPhase = 'won';
            await store.recordBrainBreakReward({ xp: 90 });
            burstConfetti();
            showToast('Memory Pattern Grid Cleared! +90 EXP');
            await onStateChanged();
            render();
          } else {
            patternRound += 1;
            targetTiles = generatePattern(3 + patternRound);
            pickedTiles = [];
            patternPhase = 'memorize';
            render();
            patternTimer = setTimeout(() => {
              patternPhase = 'recall';
              render();
            }, 1800);
          }
        } else {
          render();
        }
      });
    });
  };

  render();
  return cleanup;
}
