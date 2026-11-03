
<script setup lang="ts">
import { computed } from 'vue'
import type { HistoryPoint } from '../types/types'

const props = defineProps<{
  history: HistoryPoint[]
}>()

const format = (value: number) =>
  new Intl.NumberFormat().format(value)

const chartPoints = computed(() => {
  const validRecords = props.history.filter((record) => {
    return (
      Number.isFinite(record.playerCount) &&
      Number.isFinite(new Date(record.recordedAt).getTime())
    )
  })

  if (validRecords.length === 0) return []

  const timestamps = validRecords.map((record) =>
    new Date(record.recordedAt).getTime(),
  )

  const values = validRecords.map((record) => record.playerCount)

  const minTime = Math.min(...timestamps)
  const maxTime = Math.max(...timestamps)
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)

  const timeRange = maxTime - minTime
  const valueRange = maxValue - minValue

  return validRecords.map((record, index) => {
    const timestamp = timestamps[index] ?? minTime
    const value = values[index] ?? minValue

    return {
      x: timeRange === 0
        ? 400
        : 40 + ((timestamp - minTime) / timeRange) * 720,
      y: valueRange === 0
        ? 110
        : 220 - ((value - minValue) / valueRange) * 180,
      playerCount: record.playerCount,
      recordedAt: record.recordedAt,
    }
  })
})

const chartPath = computed(() =>
  chartPoints.value
    .map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`,
    )
    .join(' '),
)

const firstRecord = computed(() => props.history[0])
const lastRecord = computed(() => props.history[props.history.length - 1])
</script>

<template>
  <section class="panel history-panel">
    <div class="section-heading">
      <div>
        <span class="eyebrow">PLAYER ACTIVITY</span>
        <h2>Player history</h2>
      </div>

      <span class="history-count">
        {{ history.length }} snapshots
      </span>
    </div>

    <div v-if="history.length === 0" class="history-empty">
      No historical data is available for this game yet.
    </div>

    <template v-else>
      <div class="chart-summary">
        <span>
          {{ firstRecord
            ? new Date(firstRecord.recordedAt).toLocaleString()
            : '' }}
        </span>

        <span>
          {{ lastRecord
            ? new Date(lastRecord.recordedAt).toLocaleString()
            : '' }}
        </span>
      </div>

      <div class="chart-scroll">
        <svg
          v-if="chartPoints.length"
          class="history-svg"
          viewBox="0 0 800 260"
          role="img"
          aria-label="Historical player count chart"
        >
          <line
            v-for="y in [40, 85, 130, 175, 220]"
            :key="y"
            x1="40"
            :y1="y"
            x2="760"
            :y2="y"
            class="chart-grid"
          />

          <path
            :d="chartPath"
            class="chart-line"
          />

          <circle
            v-for="(point, index) in chartPoints"
            :key="index"
            :cx="point.x"
            :cy="point.y"
            r="4"
            class="chart-point"
          >
            <title>
              {{ format(point.playerCount) }} players —
              {{ new Date(point.recordedAt).toLocaleString() }}
            </title>
          </circle>
        </svg>

        <p v-else class="history-empty">
          No valid historical points are available.
        </p>
      </div>
    </template>
  </section>
</template>
