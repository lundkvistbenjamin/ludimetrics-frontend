
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

type Game = {
  appId: number
  rank: number
  name: string
  players: number
  peak: number
  recordedAt: string
}

type ApiGame = {
  app_id: number
  game_name: string
  rank: number
  player_count: number
  peak_player_count: number
  recorded_at: string
}

type ApiResponse = {
  status: 'OK' | 'PARTIAL' | 'ERROR'
  message?: string
  total_active_players?: number
  games?: ApiGame[]
}

type SortKey = 'rank' | 'name' | 'players' | 'peak'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000')
  .replace(/\/+$/, '')

const games = ref<Game[]>([])
const totalActivePlayers = ref(0)
const apiStatus = ref<'loading' | 'connected' | 'partial' | 'error'>('loading')
const errorMessage = ref('')
const lastUpdated = ref('')

const search = ref('')
const sortKey = ref<SortKey>('rank')
const descending = ref(false)
const refreshing = ref(false)

const filteredGames = computed(() => {
  const query = search.value.trim().toLowerCase()

  return [...games.value]
    .filter(game =>
      game.name.toLowerCase().includes(query) ||
      String(game.appId).includes(query),
    )
    .sort((a, b) => {
      const av = sortKey.value === 'name' ? a.name : a[sortKey.value]
      const bv = sortKey.value === 'name' ? b.name : b[sortKey.value]

      const result = typeof av === 'string' && typeof bv === 'string'
        ? av.localeCompare(bv)
        : Number(av) - Number(bv)

      return descending.value ? -result : result
    })
})

function sortBy(key: SortKey) {
  if (sortKey.value === key) {
    descending.value = !descending.value
  } else {
    sortKey.value = key
    descending.value = key === 'players' || key === 'peak'
  }
}

const format = (value: number) =>
  new Intl.NumberFormat('en-US').format(value)

const formattedUpdate = computed(() => {
  if (!lastUpdated.value) return 'Not available'

  const date = new Date(lastUpdated.value)

  if (Number.isNaN(date.getTime())) return 'Unknown'

  return date.toLocaleString()
})

const dataAge = computed(() => {
  if (!lastUpdated.value) return 'Not available'

  const timestamp = new Date(lastUpdated.value).getTime()

  if (Number.isNaN(timestamp)) return 'Unknown'

  const difference = Date.now() - timestamp

  if (difference < 0) return 'Just collected'

  const totalMinutes = Math.floor(difference / 60000)
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60

  if (days > 0) return `${days}d ${hours}h ago`
  if (hours > 0) return `${hours}h ${minutes}m ago`

  return `${minutes}m ago`
})

const isSnapshotStale = computed(() => {
  if (!lastUpdated.value) return false

  const timestamp = new Date(lastUpdated.value).getTime()

  if (Number.isNaN(timestamp)) return false

  return Date.now() - timestamp > 6 * 60 * 60 * 1000
})

async function fetchGames() {
  refreshing.value = true
  errorMessage.value = ''

  if (games.value.length === 0) {
    apiStatus.value = 'loading'
  }

  try {
    const response = await fetch(`${apiBaseUrl}/api/player-stats`)

    const payload = await response.json() as ApiResponse

    if (!response.ok || payload.status === 'ERROR') {
      throw new Error(payload.message || `API request failed (${response.status})`)
    }

    if (!Array.isArray(payload.games)) {
      throw new Error('The API returned an invalid games response.')
    }

    games.value = payload.games.map(game => ({
      appId: game.app_id,
      rank: game.rank,
      name: game.game_name,
      players: game.player_count,
      peak: game.peak_player_count,
      recordedAt: game.recorded_at,
    }))

    totalActivePlayers.value = payload.total_active_players ?? 0
    lastUpdated.value = games.value[0]?.recordedAt ?? ''
    apiStatus.value = payload.status === 'PARTIAL' ? 'partial' : 'connected'
  } catch (error) {
    apiStatus.value = 'error'
    errorMessage.value = error instanceof Error
      ? error.message
      : 'An unexpected error occurred while contacting the API.'
  } finally {
    refreshing.value = false
  }
}

onMounted(fetchGames)
</script>

<template>
  <div class="terminal">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Ludimetrics home">
        <span class="brand-mark">L_</span> ludimetrics
      </a>
      <div class="top-meta">
        <span class="signal"></span> STEAM DATA MONITOR
        <span class="top-divider">/</span>
        <span>6H SNAPSHOTS</span>
      </div>
    </header>

    <main class="content">
      <div class="command-line">
        <span>~/ludimetrics</span><span class="slash">/</span>
        <span>steam</span><span class="cursor">_</span>
      </div>

      <section class="intro">
        <div>
          <p class="eyebrow">DATASET 001 <span>·</span> STEAM PLAYER SNAPSHOTS</p>
          <h1>Steam <em>charts.</em></h1>
          <p class="subtitle">The games, the numbers, the bigger picture.</p>
        </div>

        <div class="status">
          <span class="signal"></span>
          {{ apiStatus === 'connected' ? 'SNAPSHOT DATA' :
             apiStatus === 'partial' ? 'PARTIAL DATA' :
             apiStatus === 'loading' ? 'CONNECTING' : 'API ERROR' }}
        </div>
      </section>

      <section class="telemetry">
        <article class="telemetry-item">
          <span class="metric-label">01 / ENTRIES</span>
          <strong>{{ filteredGames.length }}<small> / {{ games.length }}</small></strong>
          <span class="metric-note">Filtered game records</span>
        </article>

        <article class="telemetry-item">
          <span class="metric-label">02 / LATEST PLAYER COUNT</span>
          <strong class="cyan">{{ format(totalActivePlayers) }}</strong>
          <span class="metric-note">Combined players in latest snapshot</span>
        </article>

        <article class="telemetry-item">
          <span class="metric-label">03 / LAST COLLECTION</span>
          <strong class="pink">{{ dataAge }}</strong>
          <span class="metric-note">{{ formattedUpdate }}</span>
        </article>
      </section>

      <section class="leaderboard" id="leaderboard">
        <div class="table-header">
          <div>
            <span class="section-index">TABLE_01</span>
            <h2>Player count snapshot</h2>
          </div>
          <span class="rows">{{ filteredGames.length }} ROWS</span>
        </div>

        <div class="toolbar">
          <label class="search">
            <span class="search-prefix">&gt;_</span>
            <input
              v-model="search"
              type="search"
              placeholder="filter games or app_id..."
              aria-label="Search games"
            />
          </label>

          <label class="sort-control">
            <span>SORT:</span>
            <select
              :value="sortKey"
              @change="sortBy(($event.target as HTMLSelectElement).value as SortKey)"
            >
              <option value="rank">Rank</option>
              <option value="name">Game name</option>
              <option value="players">Player count</option>
              <option value="peak">Steam peak</option>
            </select>
          </label>

          <button
            class="refresh-button"
            :disabled="refreshing"
            @click="fetchGames"
          >
            {{ refreshing ? 'REFRESHING...' : '↻ REFRESH DATA' }}
          </button>
        </div>

        <p v-if="apiStatus === 'loading'" class="api-message">
          Connecting to the historical player snapshot API...
        </p>

        <p v-if="apiStatus === 'error'" class="api-message api-error">
          API connection failed: {{ errorMessage }}
          <button @click="fetchGames">Retry</button>
        </p>

        <p v-if="apiStatus === 'partial'" class="api-message">
          The API returned partial data. Some collection errors occurred.
        </p>

        <p v-if="isSnapshotStale" class="api-message">
          The latest snapshot is more than six hours old. Waiting for the next collection.
        </p>

        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th class="rank">#</th>
                <th>GAME / APP ID</th>
                <th class="numeric">
                  <button @click="sortBy('players')">PLAYER COUNT ↕</button>
                </th>
                <th class="numeric">
                  <button @click="sortBy('peak')">STEAM PEAK ↕</button>
                </th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="game in filteredGames" :key="game.appId">
                <td class="rank">{{ String(game.rank).padStart(2, '0') }}</td>
                <td>
                  <div class="game-title">{{ game.name }}</div>
                  <div class="appid">app_id={{ game.appId }}</div>
                </td>
                <td class="numeric players">{{ format(game.players) }}</td>
                <td class="numeric peak">{{ format(game.peak) }}</td>
              </tr>

              <tr v-if="apiStatus !== 'loading' && games.length === 0">
                <td colspan="4" class="empty">No game records are currently available.</td>
              </tr>

              <tr v-else-if="apiStatus !== 'loading' && filteredGames.length === 0">
                <td colspan="4" class="empty">
                  No matching records. Adjust your filter and retry.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="table-footer">
          <span><i></i> DATASET STATUS: {{ apiStatus.toUpperCase() }}</span>
          <span>Source: Supabase historical snapshots · Every 6 hours</span>
        </footer>
      </section>

      <footer class="page-footer">
        <span>LM // LUDIMETRICS</span>
        <span>PLAYER DATA, WITHOUT THE NOISE.</span>
      </footer>
    </main>
  </div>
</template>
