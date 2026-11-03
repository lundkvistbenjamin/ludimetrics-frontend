
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import { fetchGameHistory, fetchGames, mapApiGame } from '../api/api'
import GameHistoryChart from '../components/GameHistoryChart.vue'
import type { Game, HistoryPoint } from '../types/types'

const route = useRoute()

const game = ref<Game | null>(null)
const history = ref<HistoryPoint[]>([])
const loading = ref(true)
const historyLoading = ref(false)
const error = ref('')

const appId = computed(() => Number(route.params.appId))

const format = (value: number) =>
  new Intl.NumberFormat().format(value)

async function loadGame() {
  loading.value = true
  historyLoading.value = false
  error.value = ''
  game.value = null
  history.value = []

  if (!Number.isSafeInteger(appId.value) || appId.value <= 0) {
    error.value = 'Invalid game ID.'
    loading.value = false
    return
  }

  try {
    const data = await fetchGames()

    if (data.status === 'ERROR') {
      throw new Error(data.message || 'Unable to load game data.')
    }

    const games = data.games.map(mapApiGame)

    game.value = games.find((item) => item.appId === appId.value) || null

    if (!game.value) {
      error.value = 'This game is not present in the latest leaderboard snapshot.'
      return
    }

    historyLoading.value = true

    try {
      history.value = await fetchGameHistory(appId.value)
    } catch (err) {
      error.value = err instanceof Error
        ? `Game loaded, but history could not be loaded: ${err.message}`
        : 'Game loaded, but history could not be loaded.'
    } finally {
      historyLoading.value = false
    }
  } catch (err) {
    error.value = err instanceof Error
      ? err.message
      : 'Unable to load game details.'
  } finally {
    loading.value = false
  }
}

onMounted(loadGame)

watch(appId, loadGame)
</script>

<template>
  <div class="detail-navigation">
    <RouterLink to="/" class="back-link">
      ← Back to leaderboard
    </RouterLink>
  </div>

  <div v-if="loading" class="history-empty">
    Loading game details...
  </div>

  <div v-else-if="!game" class="panel history-empty">
    <h2>Game not found</h2>
    <p>{{ error || 'This game could not be found.' }}</p>
    <RouterLink to="/" class="detail-link">
      Return to leaderboard
    </RouterLink>
  </div>

  <template v-else>
    <div class="page-heading">
      <div>
        <span class="eyebrow">GAME DETAILS · APP {{ game.appId }}</span>
        <h1>{{ game.gameName }}</h1>
        <p class="page-description">
          Current statistics and historical player activity.
        </p>
      </div>
    </div>

    <div v-if="error" class="api-message error-message">
      {{ error }}
    </div>

    <section class="telemetry-grid">
      <div class="panel telemetry-card">
        <span class="eyebrow">CURRENT PLAYERS</span>
        <strong>{{ format(game.playerCount) }}</strong>
        <span class="metric-caption">Latest stored snapshot</span>
      </div>

      <div class="panel telemetry-card">
        <span class="eyebrow">LEADERBOARD RANK</span>
        <strong>#{{ game.rank }}</strong>
        <span class="metric-caption">Latest snapshot</span>
      </div>

      <div class="panel telemetry-card">
        <span class="eyebrow">PEAK PLAYERS</span>
        <strong>{{ format(game.peakPlayerCount) }}</strong>
        <span class="metric-caption">Steam peak count</span>
      </div>
    </section>

    <div class="panel game-meta">
      <div>
        <span class="eyebrow">APP ID</span>
        <strong>{{ game.appId }}</strong>
      </div>

      <div>
        <span class="eyebrow">SNAPSHOT RECORDED</span>
        <strong>{{ new Date(game.recordedAt).toLocaleString() }}</strong>
      </div>
    </div>

    <div v-if="historyLoading" class="history-empty">
      Loading historical player data...
    </div>

    <GameHistoryChart
      v-else
      :history="history"
    />
  </template>
</template>
