
<script setup lang="ts">
import { computed, ref } from 'vue'

type Game = { appId: number; name: string; players: number; peak: number }

const games: Game[] = [
  { appId: 730, name: 'Counter-Strike 2', players: 84210, peak: 1245800 },
  { appId: 570, name: 'Dota 2', players: 48320, peak: 720400 },
  { appId: 1172470, name: 'Apex Legends', players: 32750, peak: 624500 },
  { appId: 578080, name: 'PUBG: BATTLEGROUNDS', players: 29480, peak: 687200 },
  { appId: 1086940, name: "Baldur's Gate 3", players: 18640, peak: 875300 },
  { appId: 271590, name: 'Grand Theft Auto V', players: 16200, peak: 364800 },
  { appId: 359550, name: "Tom Clancy's Rainbow Six Siege", players: 14850, peak: 201600 },
  { appId: 440, name: 'Team Fortress 2', players: 12300, peak: 253900 },
]

type SortKey = 'rank' | 'name' | 'players' | 'peak'
const search = ref('')
const sortKey = ref<SortKey>('rank')
const descending = ref(false)

const filteredGames = computed(() => {
  const query = search.value.trim().toLowerCase()
  return games
    .filter(game => game.name.toLowerCase().includes(query) || String(game.appId).includes(query))
    .sort((a, b) => {
      const av = sortKey.value === 'rank' ? games.indexOf(a)
        : sortKey.value === 'name' ? a.name
        : a[sortKey.value]
      const bv = sortKey.value === 'rank' ? games.indexOf(b)
        : sortKey.value === 'name' ? b.name
        : b[sortKey.value]
      const result = typeof av === 'string' && typeof bv === 'string'
        ? av.localeCompare(bv)
        : Number(av) - Number(bv)
      return descending.value ? -result : result
    })
})

function sortBy(key: SortKey) {
  if (sortKey.value === key) descending.value = !descending.value
  else {
    sortKey.value = key
    descending.value = key === 'players' || key === 'peak'
  }
}

const format = (value: number) => new Intl.NumberFormat('en-US').format(value)
const totalPlayers = games.reduce((sum, game) => sum + game.players, 0)
</script>

<template>
  <div class="terminal">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Ludimetrics home"><span class="brand-mark">L_</span> ludimetrics</a>
      <div class="top-meta"><span class="signal"></span> STEAM DATA MONITOR <span class="top-divider">/</span> <span>PREVIEW BUILD 0.1</span></div>
    </header>

    <main class="content">
      <div class="command-line"><span>~/ludimetrics</span><span class="slash">/</span> <span>steam</span><span class="cursor">_</span></div>

      <section class="intro">
        <div>
          <p class="eyebrow">DATASET 001 <span>·</span> STEAM CONCURRENT USERS</p>
          <h1>Steam <em>charts.</em></h1>
          <p class="subtitle">The games, the numbers, the bigger picture.</p>
        </div>
        <div class="status"><span class="signal"></span> SIMULATED DATA</div>
      </section>

      <section class="telemetry">
        <article class="telemetry-item">
          <span class="metric-label">01 / ENTRIES</span>
          <strong>{{ filteredGames.length }}<small> / {{ games.length }}</small></strong>
          <span class="metric-note">Filtered game records</span>
        </article>
        <article class="telemetry-item">
          <span class="metric-label">02 / PLAYERS</span>
          <strong class="cyan">{{ format(totalPlayers) }}</strong>
          <span class="metric-note">Combined sample count</span>
        </article>
        <article class="telemetry-item">
          <span class="metric-label">03 / SOURCE</span>
          <strong class="pink">STEAM</strong>
          <span class="metric-note">Backend connection pending</span>
        </article>
      </section>

      <section class="leaderboard" id="leaderboard">
        <div class="table-header">
          <div><span class="section-index">TABLE_01</span><h2>Concurrent player index</h2></div>
          <span class="rows">{{ filteredGames.length }} ROWS</span>
        </div>

        <div class="toolbar">
          <label class="search">
            <span class="search-prefix">&gt;_</span>
            <input v-model="search" type="search" placeholder="filter games or app_id..." aria-label="Search games" />
          </label>
          <label class="sort-control"><span>SORT:</span>
            <select :value="sortKey" @change="sortBy(($event.target as HTMLSelectElement).value as SortKey)">
              <option value="rank">Rank</option>
              <option value="name">Game name</option>
              <option value="players">Current players</option>
              <option value="peak">All-time peak</option>
            </select>
          </label>
        </div>

        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th class="rank">#</th><th>GAME / APP ID</th>
                <th class="numeric"><button @click="sortBy('players')">CURRENT PLAYERS ↕</button></th>
                <th class="numeric"><button @click="sortBy('peak')">ALL-TIME PEAK ↕</button></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="game in filteredGames" :key="game.appId">
                <td class="rank">{{ String(games.indexOf(game) + 1).padStart(2, '0') }}</td>
                <td><div class="game-title">{{ game.name }}</div><div class="appid">app_id={{ game.appId }}</div></td>
                <td class="numeric players">{{ format(game.players) }}</td>
                <td class="numeric peak">{{ format(game.peak) }}</td>
              </tr>
              <tr v-if="filteredGames.length === 0"><td colspan="4" class="empty">No matching records. Adjust your filter and retry.</td></tr>
            </tbody>
          </table>
        </div>

        <footer class="table-footer"><span><i></i> DATASET STATUS: SAMPLE</span><span>Values are illustrative, not live</span></footer>
      </section>

      <footer class="page-footer"><span>LM // LUDIMETRICS</span><span>PLAYER DATA, WITHOUT THE NOISE.</span></footer>
    </main>
  </div>
</template>
