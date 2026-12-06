import {
  SEED_BUDDIES,
  SEED_PAST_SQUADS,
  SEED_STUDENTS,
  SEED_NOTES_REQUESTS,
  SEED_CHAT,
  BADGE_DEFINITIONS,
  DEFAULT_CHECKLIST,
  DEMO_USER,
} from '../data/seedData.js';
import { DIFFICULTY_EXP, pickRotatingQuestions } from '../data/quizPool.js';

export const STUDYBUDDY_STORAGE_KEY = 'studybuddy_state_v1';

class MemoryStorage {
  constructor() {
    this.map = new Map();
  }
  getItem(key) {
    return this.map.has(key) ? this.map.get(key) : null;
  }
  setItem(key, value) {
    this.map.set(key, String(value));
  }
  removeItem(key) {
    this.map.delete(key);
  }
}

function getDefaultStorage() {
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return new MemoryStorage();
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function formatLocalDateISO(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayISO(todayDate = new Date()) {
  const prev = new Date(todayDate);
  prev.setDate(prev.getDate() - 1);
  return formatLocalDateISO(prev);
}

function buildEmptySevenDaySeries() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((day) => ({ day, minutes: 0 }));
}

function getTodayLabel() {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return names[new Date().getDay()];
}

function formatCurrentTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Computes Campus Tier and progress towards the next tier from total EXP.
 */
export function getCampusTier(xp = 0) {
  const safeXp = Math.max(0, Math.round(Number(xp) || 0));

  if (safeXp >= 2000) {
    return {
      name: 'Gold Fellow',
      xp: safeXp,
      minXp: 2000,
      nextXp: null,
      xpToNext: 0,
      progressPct: 100,
    };
  }

  if (safeXp >= 500) {
    const progressPct = Math.round(((safeXp - 500) / (2000 - 500)) * 100);
    return {
      name: 'Builder',
      xp: safeXp,
      minXp: 500,
      nextXp: 2000,
      xpToNext: 2000 - safeXp,
      progressPct,
    };
  }

  const progressPct = Math.round((safeXp / 500) * 100);
  return {
    name: 'Apprentice',
    xp: safeXp,
    minXp: 0,
    nextXp: 500,
    xpToNext: 500 - safeXp,
    progressPct,
  };
}

/**
 * Returns top 4 matched study buddies sorted by shared skill & free time.
 */
export function getMatchedBuddies(user, buddies = SEED_BUDDIES) {
  const userSkills = Array.isArray(user?.skills) ? user.skills : [];
  const scored = buddies.map((buddy) => {
    let score = 0;
    if (userSkills.includes(buddy.skill)) score += 3;
    if (user?.availability && buddy.availability === user.availability) score += 2;
    if (user?.vibe && buddy.vibe === user.vibe) score += 1;
    return { buddy, score };
  });
  return scored
    .sort((a, b) => b.score - a.score || b.buddy.streak - a.buddy.streak)
    .slice(0, 4)
    .map((entry) => entry.buddy);
}

/**
 * Evaluates which achievement badges are earned based on current Study Buddy state.
 */
export function evaluateBadges(state) {
  const completedCount = (state.checklist || []).filter((item) => item.completed).length;
  const inSquadCount = (state.buddies || []).filter((b) => b.inSquad).length;
  const fulfilledNotes = (state.notesRequests || []).filter(
    (r) => r.status === 'fulfilled'
  ).length;

  const unlockedMap = {
    'badge-first-session': state.sessionsLogged > 0 || state.user.totalFocusMinutes >= 25,
    'badge-pod-pioneer': inSquadCount >= 1,
    'badge-seven-day-streak': (state.user.streak || 0) >= 7 || (state.user.loginStreak || 0) >= 7,
    'badge-notes-helper': fulfilledNotes >= 1 || (state.notesFulfilled || 0) >= 1,
    'badge-checklist-closer': completedCount >= 3,
    'badge-brain-spark': (state.quizzesSolved || 0) >= 1,
  };

  return BADGE_DEFINITIONS.map((badge) => ({
    ...badge,
    earned: Boolean(unlockedMap[badge.id]),
  }));
}

function createInitialState() {
  return {
    onboarded: false,
    squadName: 'Neural Builders',
    squadStreak: 6,
    user: {
      id: 'user-local',
      name: '',
      campus: 'JSPM Narhe Technical Campus, Pune',
      course: '',
      skills: ['AI/ML'],
      level: 'Intermediate',
      vibe: 'Evening Grind',
      weeklyGoal: '',
      targetHours: 12,
      availability: 'Weekdays Evening',
      streak: 1,
      loginStreak: 0,
      lastLoginDate: '',
      xp: 0,
      avatarUrl: '',
      lastCheckIn: null,
      locationDetected: false,
      coords: null,
      totalFocusMinutes: 0,
      dailyFocusMinutes: buildEmptySevenDaySeries(),
    },
    buddies: clone(SEED_BUDDIES),
    pastSquads: clone(SEED_PAST_SQUADS),
    notesRequests: clone(SEED_NOTES_REQUESTS),
    checklist: clone(DEFAULT_CHECKLIST),
    chat: clone(SEED_CHAT),
    seenQuestionIds: [],
    sessionsLogged: 0,
    quizzesSolved: 0,
    notesFulfilled: 0,
    solvedPuzzleIds: [],
    lastUpdated: new Date().toISOString(),
  };
}

function hydrateState(raw) {
  const fresh = createInitialState();
  return {
    ...fresh,
    ...raw,
    user: {
      ...fresh.user,
      ...(raw.user || {}),
      xp: typeof raw.user?.xp === 'number' ? raw.user.xp : 0,
      loginStreak: typeof raw.user?.loginStreak === 'number' ? raw.user.loginStreak : 0,
      lastLoginDate: raw.user?.lastLoginDate || '',
      campus: raw.user?.campus || fresh.user.campus,
      vibe: raw.user?.vibe || fresh.user.vibe,
      avatarUrl: raw.user?.avatarUrl || '',
    },
    buddies:
      Array.isArray(raw.buddies) && raw.buddies.length > 0
        ? raw.buddies
        : fresh.buddies,
    pastSquads: Array.isArray(raw.pastSquads) ? raw.pastSquads : fresh.pastSquads,
    notesRequests: Array.isArray(raw.notesRequests)
      ? raw.notesRequests
      : fresh.notesRequests,
    checklist: Array.isArray(raw.checklist) ? raw.checklist : fresh.checklist,
    chat: raw.chat && Array.isArray(raw.chat.squad) && Array.isArray(raw.chat.campus)
      ? raw.chat
      : fresh.chat,
    seenQuestionIds: Array.isArray(raw.seenQuestionIds) ? raw.seenQuestionIds : [],
    solvedPuzzleIds: Array.isArray(raw.solvedPuzzleIds) ? raw.solvedPuzzleIds : [],
  };
}

/**
 * StudyBuddyStore
 *
 * Vanilla JS async localStorage persistence layer under `studybuddy_state_v1`.
 */
export class StudyBuddyStore {
  constructor(storage = getDefaultStorage()) {
    this.storage = storage;
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _notify(state) {
    for (const listener of this.listeners) {
      listener(state);
    }
  }

  _readRaw() {
    try {
      const raw = this.storage.getItem(STUDYBUDDY_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  _writeRaw(state) {
    const next = {
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    this.storage.setItem(STUDYBUDDY_STORAGE_KEY, JSON.stringify(next));
    this._notify(next);
    return clone(next);
  }

  async getState() {
    const existing = this._readRaw();
    if (existing && existing.user) {
      return clone(hydrateState(existing));
    }
    const fresh = createInitialState();
    return this._writeRaw(fresh);
  }

  /**
   * Checks `lastLoginDate` (YYYY-MM-DD) in localStorage and awards daily login EXP once per day.
   */
  async checkDailyLogin(now = new Date()) {
    const current = await this.getState();
    const today = formatLocalDateISO(now);
    const yesterday = getYesterdayISO(now);

    if (current.user.lastLoginDate === today) {
      return {
        awarded: false,
        expEarned: 0,
        loginStreak: current.user.loginStreak || 1,
        state: current,
      };
    }

    const nextLoginStreak =
      current.user.lastLoginDate === yesterday
        ? (current.user.loginStreak || 1) + 1
        : Math.max(1, current.user.loginStreak ? 1 : 1);

    const baseExp = 25;
    const streakBonus = Math.min(50, (nextLoginStreak - 1) * 5);
    const expEarned = baseExp + streakBonus;

    const nextState = await this._writeRaw({
      ...current,
      user: {
        ...current.user,
        lastLoginDate: today,
        loginStreak: nextLoginStreak,
        xp: (current.user.xp || 0) + expEarned,
      },
    });

    return {
      awarded: true,
      expEarned,
      loginStreak: nextLoginStreak,
      state: nextState,
    };
  }

  async completeOnboarding(profileInput) {
    const current = await this.getState();
    const mergedUser = {
      ...current.user,
      name: profileInput.name.trim(),
      campus: profileInput.campus.trim() || 'JSPM Narhe Technical Campus, Pune',
      course: (profileInput.course || '').trim(),
      skills: profileInput.skills.length > 0 ? [...profileInput.skills] : ['Web Dev'],
      level: profileInput.level || 'Intermediate',
      vibe: profileInput.vibe || 'Evening Grind',
      weeklyGoal: (profileInput.weeklyGoal || '').trim(),
      targetHours: Number(profileInput.targetHours) || 12,
      availability: profileInput.availability || 'Weekdays Evening',
      streak: Math.max(1, current.user.streak || 1),
      locationDetected: Boolean(profileInput.locationDetected ?? current.user.locationDetected),
      coords: profileInput.coords ?? current.user.coords,
    };

    const matchedIds = new Set(
      getMatchedBuddies(mergedUser, current.buddies).map((b) => b.id)
    );
    const buddies = current.buddies.map((b) => ({
      ...b,
      inSquad: matchedIds.has(b.id),
    }));

    return this._writeRaw({
      ...current,
      onboarded: true,
      user: mergedUser,
      buddies,
    });
  }

  async enterDemoMode(squadOverride = null) {
    const current = await this.getState();
    const fresh = createInitialState();
    const demoUser = clone(DEMO_USER);
    demoUser.lastLoginDate = current.user.lastLoginDate || '';
    demoUser.loginStreak = Math.max(demoUser.loginStreak, current.user.loginStreak || 0);

    return this._writeRaw({
      ...fresh,
      onboarded: true,
      squadName: squadOverride?.squadName || fresh.squadName,
      user: {
        ...demoUser,
        campus: squadOverride?.campus || demoUser.campus,
      },
      sessionsLogged: 4,
    });
  }

  async joinFeaturedSquad(squad) {
    const current = await this.getState();
    return this._writeRaw({
      ...current,
      onboarded: true,
      squadName: squad.squadName || squad.title,
      user: {
        ...current.user,
        name: current.user.name || 'Student Learner',
        campus: squad.campus || current.user.campus,
      },
    });
  }

  async updateProfile(patch) {
    const current = await this.getState();
    const updatedUser = {
      ...current.user,
      ...patch,
      targetHours: Number(patch.targetHours ?? current.user.targetHours) || 10,
      skills:
        Array.isArray(patch.skills) && patch.skills.length > 0
          ? [...patch.skills]
          : current.user.skills,
    };

    return this._writeRaw({
      ...current,
      user: updatedUser,
    });
  }

  async setCampusLocation({ campus, coords, locationDetected }) {
    const current = await this.getState();
    return this._writeRaw({
      ...current,
      user: {
        ...current.user,
        campus: campus !== undefined ? campus.trim() : current.user.campus,
        coords: coords ?? current.user.coords,
        locationDetected:
          typeof locationDetected === 'boolean'
            ? locationDetected
            : current.user.locationDetected,
      },
    });
  }

  async toggleSquadBuddy(buddyId) {
    const current = await this.getState();
    let toggledBuddy = null;

    const buddies = current.buddies.map((b) => {
      if (b.id !== buddyId) return b;
      toggledBuddy = { ...b, inSquad: !b.inSquad };
      return toggledBuddy;
    });

    const nextState = await this._writeRaw({
      ...current,
      buddies,
    });

    return { state: nextState, buddy: toggledBuddy };
  }

  async addBuddyToSquad(buddyId) {
    const current = await this.getState();
    let targetBuddy = null;
    const buddies = current.buddies.map((b) => {
      if (b.id !== buddyId) return b;
      targetBuddy = { ...b, inSquad: true };
      return targetBuddy;
    });

    const nextState = await this._writeRaw({
      ...current,
      buddies,
    });

    return { state: nextState, buddy: targetBuddy };
  }

  async addChecklistItem(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return this.getState();

    const current = await this.getState();
    const newItem = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: trimmed,
      completed: false,
      xpAwarded: false,
    };

    return this._writeRaw({
      ...current,
      checklist: [newItem, ...current.checklist],
    });
  }

  async toggleChecklistItem(itemId) {
    const current = await this.getState();
    let xpDelta = 0;

    const checklist = current.checklist.map((item) => {
      if (item.id !== itemId) return item;
      const nextCompleted = !item.completed;
      if (nextCompleted && !item.xpAwarded) {
        xpDelta = 150;
        return { ...item, completed: true, xpAwarded: true };
      }
      if (!nextCompleted && item.xpAwarded) {
        xpDelta = -150;
        return { ...item, completed: false, xpAwarded: false };
      }
      return { ...item, completed: nextCompleted };
    });

    const nextState = await this._writeRaw({
      ...current,
      user: {
        ...current.user,
        xp: Math.max(0, (current.user.xp || 0) + xpDelta),
      },
      checklist,
    });

    return { ...nextState, _xpDelta: xpDelta };
  }

  async deleteChecklistItem(itemId) {
    const current = await this.getState();
    const checklist = current.checklist.filter((item) => item.id !== itemId);

    return this._writeRaw({
      ...current,
      checklist,
    });
  }

  async logFocusSession(minutes) {
    const mins = Math.max(1, Math.round(Number(minutes) || 0));
    const earnedXp = mins * 10;
    const current = await this.getState();
    const today = getTodayLabel();

    const existingSeries =
      Array.isArray(current.user.dailyFocusMinutes) && current.user.dailyFocusMinutes.length === 7
        ? current.user.dailyFocusMinutes
        : buildEmptySevenDaySeries();

    const dailyFocusMinutes = existingSeries.map((entry) =>
      entry.day === today ? { ...entry, minutes: entry.minutes + mins } : entry
    );

    return this._writeRaw({
      ...current,
      user: {
        ...current.user,
        xp: (current.user.xp || 0) + earnedXp,
        totalFocusMinutes: (current.user.totalFocusMinutes || 0) + mins,
        dailyFocusMinutes,
      },
      sessionsLogged: (current.sessionsLogged || 0) + 1,
    });
  }

  async dailyCheckIn(presetLabel) {
    const label = String(presetLabel || '').trim();
    if (!label) return this.getState();

    const current = await this.getState();
    return this._writeRaw({
      ...current,
      user: {
        ...current.user,
        xp: (current.user.xp || 0) + 50,
        lastCheckIn: label,
      },
    });
  }

  async cheerBuddy(buddyId) {
    const current = await this.getState();
    let cheeredName = '';

    const buddies = current.buddies.map((b) => {
      if (b.id !== buddyId) return b;
      cheeredName = b.name.split(' ')[0];
      return { ...b, cheers: (b.cheers || 0) + 1 };
    });

    const nextState = await this._writeRaw({
      ...current,
      buddies,
    });

    return {
      state: nextState,
      cheeredName: cheeredName || 'buddy',
    };
  }

  async createNotesRequest({ subject, topic }) {
    const cleanSubject = String(subject || '').trim();
    const cleanTopic = String(topic || '').trim();
    if (!cleanSubject || !cleanTopic) return this.getState();

    const current = await this.getState();
    const newReq = {
      id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      subject: cleanSubject,
      topic: cleanTopic,
      requestedBy: current.user.name || 'You',
      college: current.user.campus || 'Campus Student',
      expReward: 80,
      status: 'open',
      createdAt: 'Just now',
      fulfilledNote: '',
    };

    return this._writeRaw({
      ...current,
      notesRequests: [newReq, ...current.notesRequests],
    });
  }

  async fulfillNotesRequest(requestId, noteSummary = '') {
    const current = await this.getState();
    let expAwarded = 0;
    let fulfilledTopic = '';

    const notesRequests = current.notesRequests.map((req) => {
      if (req.id !== requestId || req.status === 'fulfilled') return req;
      expAwarded = req.expReward || 80;
      fulfilledTopic = req.topic;
      return {
        ...req,
        status: 'fulfilled',
        fulfilledBy: current.user.name || 'You',
        fulfilledNote:
          String(noteSummary || '').trim() || 'Shared verified study notes.',
      };
    });

    const nextState = await this._writeRaw({
      ...current,
      user: {
        ...current.user,
        xp: (current.user.xp || 0) + expAwarded,
      },
      notesRequests,
      notesFulfilled: (current.notesFulfilled || 0) + (expAwarded > 0 ? 1 : 0),
    });

    return {
      state: nextState,
      expAwarded,
      topic: fulfilledTopic,
    };
  }

  /**
   * Starts a rotating quiz session for the chosen difficulty and persists seenQuestionIds.
   */
  async startRotatingQuiz(difficulty = 'Easy', count = 5) {
    const current = await this.getState();
    const { questions, nextSeenIds, cycled } = pickRotatingQuestions(
      difficulty,
      current.seenQuestionIds || [],
      count
    );

    const nextState = await this._writeRaw({
      ...current,
      seenQuestionIds: nextSeenIds,
    });

    return { questions, cycled, state: nextState };
  }

  /**
   * Awards EXP scaled by difficulty & score upon finishing a rotating quiz.
   */
  async completeRotatingQuiz({ difficulty = 'Easy', correctCount = 0, totalCount = 5 }) {
    const config = DIFFICULTY_EXP[difficulty] || DIFFICULTY_EXP.Easy;
    const base = correctCount * config.perCorrect;
    const bonus = correctCount >= Math.ceil(totalCount * 0.6) ? config.bonus : 0;
    const expEarned = Math.max(10, base + bonus);

    const current = await this.getState();
    const nextState = await this._writeRaw({
      ...current,
      user: {
        ...current.user,
        xp: (current.user.xp || 0) + expEarned,
      },
      quizzesSolved: (current.quizzesSolved || 0) + 1,
    });

    return { expEarned, state: nextState };
  }

  async recordBrainBreakReward({ xp = 0, puzzleId = null }) {
    const current = await this.getState();
    const solvedPuzzleIds =
      puzzleId && !current.solvedPuzzleIds.includes(puzzleId)
        ? [...current.solvedPuzzleIds, puzzleId]
        : current.solvedPuzzleIds;

    return this._writeRaw({
      ...current,
      user: {
        ...current.user,
        xp: (current.user.xp || 0) + Math.max(0, Number(xp) || 0),
      },
      quizzesSolved: (current.quizzesSolved || 0) + 1,
      solvedPuzzleIds,
    });
  }

  /**
   * Sends a message to 'squad' or 'campus' chat channel and persists in localStorage.
   */
  async sendChatMessage({ channel = 'squad', text }) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return this.getState();

    const current = await this.getState();
    const targetChannel = channel === 'campus' ? 'campus' : 'squad';
    const newMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: current.user.name || 'You',
      campus: current.user.campus || 'Campus Lounge',
      text: trimmed,
      time: formatCurrentTime(),
      isSelf: true,
    };

    const nextChat = {
      ...current.chat,
      [targetChannel]: [...(current.chat?.[targetChannel] || []), newMessage],
    };

    return this._writeRaw({
      ...current,
      chat: nextChat,
    });
  }

  async getLeaderboardData() {
    const current = await this.getState();

    const currentStudentEntry = {
      id: current.user.id,
      name: current.user.name || 'You',
      squadName: current.squadName || 'Neural Builders',
      campus: current.user.campus || 'Campus Member',
      exp: Math.max(0, Math.round(Number(current.user.xp) || 0)),
      isCurrentUser: true,
    };

    const topStudents = [
      ...SEED_STUDENTS.map((s) => ({ ...s, isCurrentUser: false })),
      currentStudentEntry,
    ]
      .sort((a, b) => b.exp - a.exp)
      .map((student, idx) => ({
        ...student,
        rank: idx + 1,
      }));

    return {
      topStudents,
      badges: evaluateBadges(current),
    };
  }

  async resetState() {
    this.storage.removeItem(STUDYBUDDY_STORAGE_KEY);
    const fresh = createInitialState();
    return this._writeRaw(fresh);
  }
}

export const studyBuddyStore = new StudyBuddyStore();
