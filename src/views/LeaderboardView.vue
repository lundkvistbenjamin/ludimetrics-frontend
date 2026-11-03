
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

import { fetchGames, mapApiGame } from '../api/api'
import type { Game } from '../types/types'

type SortKey = 'rank' | 'gameName' | 'playerCount' | 'peakPlayerCount'

const games = ref<Game[]>([])
const loading = ref(true)
const error = ref('')
const apiStatus = ref<'OK' | 'PARTIAL'>('OK')
const search = ref('')
const sortKey = ref<SortKey>('rank')
const sortDirection = ref<'asc' | 'desc'>('asc')
const lastUpdated = ref('')

const format = (value: number) =>
  new Intl.NumberFormat().format(value)

const totalPlayers = computed(() =>
  games.value.reduce((total, game) => total + game.playerCount, 0),
)

const filteredGames = computed(() => {
  const term = search.value.trim().toLowerCase()

  const result = games.value.filter((game) =>
    game.gameName.toLowerCase().includes(term) ||
    String(game.appId).includes(term),
  )

  return result.sort((a, b) => {
    const first = a[sortKey.value]
    const second = b[sortKey.value]

    const comparison = typeof first === 'string'
      ? first.localeCompare(String(second))
      : Number(first) - Number(second)

    return sortDirection.value === 'asc'
      ? comparison
      : -comparison
  })
})

async function loadGames() {
  loading.value = true
  error.value = ''

  try {
    const data = await fetchGames()

    if (data.status === 'ERROR') {
      throw new Error(data.message || 'The API returned an error.')
    }

    games.value = data.games.map(mapApiGame)
    apiStatus.value = data.status
    lastUpdated.value = games.value[0]?.recordedAt || ''
  } catch (err) {
    error.value = err instanceof Error
      ? err.message
      : 'Unable to load leaderboard.'
  } finally {
    loading.value = false
  }
}

function changeSort(key: SortKey) {
  if (sortKey.value === key) {
    sortDirection.value =
      sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDirection.value = 'asc'
  }
}

onMounted(loadGames)
</script>

<template>
  <div class="page-heading">
    <div>
      <span class="eyebrow">STEAM TELEMETRY</span>
      <h1>Global leaderboard</h1>
      <p class="page-description">
        Track the most-played games using stored player-count snapshots.
      </p>
    </div>

    <button
      class="refresh-button"
      :disabled="loading"
      @click="loadGames"
    >
      {{ loading ? 'Loading...' : 'Refresh data' }}
    </button>
  </div>

  <div v-if="error" class="api-message error-message">
    {{ error }}
  </div>

  <div v-if="apiStatus === 'PARTIAL'" class="api-message">
    Some data may be missing from this snapshot.
  </div>

  <section class="telemetry-grid">
    <div class="panel telemetry-card">
      <span class="eyebrow">ACTIVE PLAYERS</span>
      <strong>{{ format(totalPlayers) }}</strong>
      <span class="metric-caption">Across listed games</span>
    </div>

    <div class="panel telemetry-card">
      <span class="eyebrow">TRACKED GAMES</span>
      <strong>{{ format(games.length) }}</strong>
      <span class="metric-caption">In latest snapshot</span>
    </div>

    <div class="panel telemetry-card">
      <span class="eyebrow">LAST SNAPSHOT</span>
      <strong class="snapshot-value">
        {{ lastUpdated ? new Date(lastUpdated).toLocaleString() : '—' }}
      </strong>
      <span class="metric-caption">Collection timestamp</span>
    </div>
  </section>

  <section class="panel leaderboard-panel">
    <div class="section-heading">
      <div>
        <span class="eyebrow">RANKINGS</span>
        <h2>Top games</h2>
      </div>

      <span class="history-count">
        {{ filteredGames.length }} results
      </span>
    </div>

    <div class="toolbar">
      <input
        v-model="search"
        type="search"
        placeholder="Search games or App ID..."
        class="search-input"
      />
    </div>

    <div v-if="loading && games.length === 0" class="history-empty">
      Loading leaderboard...
    </div>

    <div v-else-if="!error && filteredGames.length === 0" class="history-empty">
      No games match your search.
    </div>

    <div v-else class="table-scroll">
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th @click="changeSort('rank')">RANK</th>
            <th @click="changeSort('gameName')">GAME</th>
            <th @click="changeSort('playerCount')">PLAYERS</th>
            <th @click="changeSort('peakPlayerCount')">PEAK</th>
            <th>DETAILS</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="game in filteredGames" :key="game.appId">
            <td class="rank-cell">#{{ game.rank }}</td>
            <td>
              <strong>{{ game.gameName }}</strong>
              <span class="app-id">APP ID {{ game.appId }}</span>
            </td>
            <td class="number-cell">{{ format(game.playerCount) }}</td>
            <td class="number-cell">{{ format(game.peakPlayerCount) }}</td>
            <td>
              <RouterLink
                :to="`/game/${game.appId}`"
                class="detail-link"
              >
                View game →
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
