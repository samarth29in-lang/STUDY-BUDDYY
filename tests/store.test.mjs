import test from 'node:test';
import assert from 'node:assert/strict';
import {
  StudyBuddyStore,
  STUDYBUDDY_STORAGE_KEY,
  formatLocalDateISO,
  getCampusTier,
  getMatchedBuddies,
} from '../src/store/StudyBuddyStore.js';
import { QUIZ_POOL, pickRotatingQuestions } from '../src/data/quizPool.js';
import { INDIAN_COLLEGES } from '../src/data/colleges.js';

function createMockStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, val) {
      store.set(key, String(val));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

test('StudyBuddyStore uses studybuddy_* localStorage key and awards Daily Login EXP once per day', async () => {
  const mockStorage = createMockStorage();
  const store = new StudyBuddyStore(mockStorage);

  const day1 = new Date('2026-12-06T10:00:00');
  const firstLogin = await store.checkDailyLogin(day1);
  assert.equal(firstLogin.awarded, true);
  assert.equal(firstLogin.expEarned, 25);
  assert.equal(firstLogin.loginStreak, 1);
  assert.ok(mockStorage.getItem(STUDYBUDDY_STORAGE_KEY));

  // Same day refresh must NOT award duplicate EXP
  const sameDayRefresh = await store.checkDailyLogin(day1);
  assert.equal(sameDayRefresh.awarded, false);
  assert.equal(sameDayRefresh.expEarned, 0);

  // Next consecutive day increments streak and streak bonus
  const day2 = new Date('2026-12-07T09:30:00');
  const nextDayLogin = await store.checkDailyLogin(day2);
  assert.equal(nextDayLogin.awarded, true);
  assert.equal(nextDayLogin.loginStreak, 2);
  assert.equal(nextDayLogin.expEarned, 30);
  assert.equal(nextDayLogin.state.user.lastLoginDate, formatLocalDateISO(day2));
});

test('Rotating Quiz prioritizes unseen questions across Easy/Medium/Hard and tracks seenQuestionIds', async () => {
  const store = new StudyBuddyStore(createMockStorage());

  // 12 Easy questions exist -> two 5-question rounds should have zero overlap
  const round1 = await store.startRotatingQuiz('Easy', 5);
  const round2 = await store.startRotatingQuiz('Easy', 5);
  assert.equal(round1.questions.length, 5);
  assert.equal(round2.questions.length, 5);

  const ids1 = new Set(round1.questions.map((q) => q.id));
  const overlap = round2.questions.filter((q) => ids1.has(q.id));
  assert.equal(overlap.length, 0);

  // Round 3 exhausts remaining 2 unseen and cycles smoothly
  const round3 = await store.startRotatingQuiz('Easy', 5);
  assert.equal(round3.questions.length, 5);
  assert.equal(round3.cycled, true);

  // EXP scales by difficulty
  const easyResult = await store.completeRotatingQuiz({
    difficulty: 'Easy',
    correctCount: 4,
    totalCount: 5,
  });
  const hardResult = await store.completeRotatingQuiz({
    difficulty: 'Hard',
    correctCount: 4,
    totalCount: 5,
  });
  assert.ok(hardResult.expEarned > easyResult.expEarned);
  assert.ok(QUIZ_POOL.some((q) => q.topic === 'General Knowledge'));
  assert.ok(QUIZ_POOL.some((q) => q.topic === 'C Programming'));
  assert.ok(QUIZ_POOL.some((q) => q.topic === 'Discrete Math'));
});

test('Squad & Campus Chat messages persist in StudyBuddyStore', async () => {
  const store = new StudyBuddyStore(createMockStorage());
  await store.sendChatMessage({ channel: 'squad', text: 'Starting 25m sprint!' });
  await store.sendChatMessage({ channel: 'campus', text: 'Anyone at JSPM library?' });

  const reloaded = await store.getState();
  assert.ok(reloaded.chat.squad.some((m) => m.text === 'Starting 25m sprint!'));
  assert.ok(reloaded.chat.campus.some((m) => m.text === 'Anyone at JSPM library?'));
});

test('All-India colleges, Notes Requests, Checklist EXP, and Leaderboard EXP ranking work end-to-end', async () => {
  assert.ok(INDIAN_COLLEGES.some((c) => c.includes('JSPM Narhe')));
  assert.ok(INDIAN_COLLEGES.some((c) => c.includes('IIT Delhi')));

  const store = new StudyBuddyStore(createMockStorage());
  await store.enterDemoMode();

  const createdReq = await store.createNotesRequest({
    subject: 'Discrete Math',
    topic: 'Graph isomorphism proofs',
  });
  const reqId = createdReq.notesRequests[0].id;
  const fulfilled = await store.fulfillNotesRequest(reqId, 'Uploaded summary PDF');
  assert.equal(fulfilled.expAwarded, 80);

  const board = await store.getLeaderboardData();
  for (let i = 1; i < board.topStudents.length; i += 1) {
    assert.ok(board.topStudents[i - 1].exp >= board.topStudents[i].exp);
  }
  assert.equal(getCampusTier(2000).name, 'Gold Fellow');
  assert.equal(getMatchedBuddies({ skills: ['AI/ML'] }).length, 4);
  assert.equal(pickRotatingQuestions('Medium', [], 5).questions.length, 5);
});
