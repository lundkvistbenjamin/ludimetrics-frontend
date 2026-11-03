
import { createRouter, createWebHistory } from 'vue-router';

import LeaderboardView from './views/LeaderboardView.vue';
import GameDetailView from './views/GameDetailView.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            name: 'leaderboard',
            component: LeaderboardView,
        },
        {
            path: '/game/:appId',
            name: 'game-detail',
            component: GameDetailView,
            props: true,
        },
    ],
    scrollBehavior() {
        return { top: 0 };
    },
});

export default router;
