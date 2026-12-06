import './index.css';
import { studyBuddyStore } from './store/StudyBuddyStore.js';
import { FEATURED_SQUADS } from './data/seedData.js';
import { renderNavbar, wireGlobalSearch } from './components/navbar.js';
import { renderSpotlightHero } from './views/spotlightHero.js';
import { mountOnboarding } from './views/onboarding.js';
import { mountDashboard } from './views/dashboard.js';
import { mountStudySquads } from './views/studySquads.js';
import { mountChat } from './views/chat.js';
import { mountNotesCampusMap } from './views/notesCampusMap.js';
import { mountLeaderboard } from './views/leaderboard.js';
import { mountProfile } from './views/profile.js';
import { burstConfetti, showToast } from './utils/ui.js';

const appRoot = document.getElementById('app');

let currentRoute = 'spotlight'; // 'spotlight' | 'onboarding' | 'dashboard' | 'dashboard:quizzes' | 'squads' | 'chat' | 'notes' | 'leaderboard' | 'profile'
let featuredIndex = 0;
let activeCleanup = null;

function renderFloatingDock() {
  return `
    <div class="fixed bottom-6 right-6 z-40 sb-float-btn rounded-full sb-glass px-2.5 py-2 flex items-center gap-1.5 shadow-2xl">
      <button type="button" data-dock-timer title="Pomodoro Timer"
        class="px-3.5 py-2 rounded-full hover:bg-white/20 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer">
        ⏱ Timer
      </button>
      <div class="h-4 w-px bg-white/30"></div>
      <button type="button" data-dock-cheer title="Quick Cheer Squad"
        class="px-3.5 py-2 rounded-full hover:bg-white/20 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer">
        👏 Cheer
      </button>
      <div class="h-4 w-px bg-white/30"></div>
      <button type="button" data-dock-chat title="Squad Chat"
        class="px-3.5 py-2 rounded-full hover:bg-white/20 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer">
        💬 Chat
      </button>
    </div>
  `;
}

async function navigate(route) {
  currentRoute = route;
  await renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function renderApp() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  const state = await studyBuddyStore.getState();
  const baseRoute = currentRoute.split(':')[0];

  appRoot.innerHTML = `
    ${renderNavbar(state, baseRoute)}
    <main id="sb-view-mount" class="flex-1 flex flex-col pb-20"></main>
    ${renderFloatingDock()}
  `;

  // Wire Navbar & Mobile Drawer
  appRoot.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(btn.getAttribute('data-nav'));
    });
  });

  appRoot.querySelector('[data-action="open-mobile-drawer"]')?.addEventListener('click', () => {
    document.getElementById('sb-mobile-drawer')?.classList.remove('hidden');
  });

  appRoot.querySelectorAll('[data-action="close-mobile-drawer"]').forEach((el) => {
    el.addEventListener('click', () => {
      document.getElementById('sb-mobile-drawer')?.classList.add('hidden');
    });
  });

  appRoot.querySelectorAll('[data-action="start-onboarding"]').forEach((btn) => {
    btn.addEventListener('click', () => navigate('onboarding'));
  });

  wireGlobalSearch(appRoot, state, navigate);

  // Wire Floating Quick-Action Dock
  appRoot.querySelector('[data-dock-timer]')?.addEventListener('click', async () => {
    await navigate('dashboard');
    document.getElementById('sb-pomodoro-card')?.scrollIntoView({ behavior: 'smooth' });
  });

  appRoot.querySelector('[data-dock-cheer]')?.addEventListener('click', async () => {
    const latest = await studyBuddyStore.getState();
    const firstBuddy = latest.buddies.find((b) => b.inSquad) || latest.buddies[0];
    if (firstBuddy) {
      const { cheeredName } = await studyBuddyStore.cheerBuddy(firstBuddy.id);
      showToast(`Quick Cheer sent to ${cheeredName}! 👏`);
      if (baseRoute === 'dashboard') renderApp();
    }
  });

  appRoot.querySelector('[data-dock-chat]')?.addEventListener('click', () => {
    navigate('chat');
  });

  // Mount View
  const mountEl = document.getElementById('sb-view-mount');
  if (!mountEl) return;

  const onStateChanged = async () => {
    const fresh = await studyBuddyStore.getState();
    const expEl = appRoot.querySelector('header .tabular-nums');
    if (expEl) expEl.textContent = `${(fresh.user.xp || 0).toLocaleString()} EXP`;
  };

  if (baseRoute === 'spotlight') {
    mountEl.innerHTML = renderSpotlightHero(featuredIndex);

    mountEl.querySelector('[data-action="cycle-featured"]')?.addEventListener('click', () => {
      featuredIndex = (featuredIndex + 1) % FEATURED_SQUADS.length;
      renderApp();
    });

    mountEl.querySelectorAll('[data-action="select-featured"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-squad-id');
        const idx = FEATURED_SQUADS.findIndex((s) => s.id === id);
        if (idx >= 0) {
          featuredIndex = idx;
          renderApp();
        }
      });
    });

    mountEl.querySelector('[data-action="join-featured-squad"]')?.addEventListener('click', async (e) => {
      const id = e.currentTarget.getAttribute('data-squad-id');
      const sq = FEATURED_SQUADS.find((s) => s.id === id) || FEATURED_SQUADS[0];
      await studyBuddyStore.joinFeaturedSquad(sq);
      burstConfetti();
      showToast(`Joined ${sq.squadName}!`);
      navigate('dashboard');
    });

    mountEl.querySelector('[data-action="start-onboarding"]')?.addEventListener('click', () => {
      navigate('onboarding');
    });

    mountEl.querySelector('[data-action="enter-demo"]')?.addEventListener('click', async () => {
      await studyBuddyStore.enterDemoMode();
      showToast('Demo Workspace loaded!');
      navigate('dashboard');
    });
    return;
  }

  if (baseRoute === 'onboarding') {
    mountOnboarding(
      mountEl,
      state.user,
      () => navigate('spotlight'),
      async (form) => {
        await studyBuddyStore.completeOnboarding(form);
        burstConfetti();
        showToast('Welcome to Study Buddy! Your squad is ready.');
        navigate('dashboard');
      }
    );
    return;
  }

  if (baseRoute === 'dashboard') {
    const initialTab = currentRoute === 'dashboard:quizzes' ? 'quizzes' : 'workspace';
    activeCleanup = mountDashboard(mountEl, {
      store: studyBuddyStore,
      initialTab,
      onNavigate: navigate,
      onStateChanged,
    });
    return;
  }

  if (baseRoute === 'squads') {
    mountStudySquads(mountEl, {
      store: studyBuddyStore,
      onNavigate: navigate,
      onStateChanged,
    });
    return;
  }

  if (baseRoute === 'chat') {
    mountChat(mountEl, {
      store: studyBuddyStore,
      onStateChanged,
    });
    return;
  }

  if (baseRoute === 'notes') {
    mountNotesCampusMap(mountEl, {
      store: studyBuddyStore,
      onStateChanged,
    });
    return;
  }

  if (baseRoute === 'leaderboard') {
    mountLeaderboard(mountEl, { store: studyBuddyStore });
    return;
  }

  if (baseRoute === 'profile') {
    mountProfile(mountEl, {
      store: studyBuddyStore,
      onStateChanged: async () => {
        await renderApp();
      },
    });
  }
}

async function bootstrap() {
  const loginCheck = await studyBuddyStore.checkDailyLogin();
  await renderApp();

  if (loginCheck.awarded) {
    showToast(
      `Daily Login Bonus: +${loginCheck.expEarned} EXP • ${loginCheck.loginStreak}-Day Streak!`
    );
  }
}

bootstrap();
