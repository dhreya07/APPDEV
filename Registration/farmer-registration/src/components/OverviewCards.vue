<template>
  <div class="metrics-grid">
    <!-- Crop Health -->
    <div class="metric-card">
      <div class="metric-header">
        <div class="metric-label">Crop Health</div>
        <div class="metric-change positive">+2%</div>
      </div>
      <div class="metric-value">{{ cropHealth }}%</div>
      <div class="metric-status">{{ cropHealthStatus }}</div>
    </div>

    <!-- Days to Harvest -->
    <div class="metric-card">
      <div class="metric-header">
        <div class="metric-label">Days to Harvest</div>
        <div class="metric-change neutral">-3 days</div>
      </div>
      <div class="metric-value">{{ daysToHarvest }}</div>
      <div class="metric-status">{{ harvestStatus }}</div>
    </div>

    <!-- Yield -->
    <div class="metric-card">
      <div class="metric-header">
        <div class="metric-label">Yield (MT/ha)</div>
        <div class="metric-change positive">+0.4</div>
      </div>
      <div class="metric-value">{{ yieldValue }}</div>
      <div class="metric-status">{{ yieldStatus }}</div>
    </div>

    <!-- Savings -->
    <div class="metric-card">
      <div class="metric-header">
        <div class="metric-label">Savings</div>
        <div class="metric-change positive">+P1.2K</div>
      </div>
      <div class="metric-value">{{ savings }}</div>
      <div class="metric-status">{{ savingsStatus }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useFarmerStore } from '../stores/farmerStore'

const farmerStore = useFarmerStore()

const cropHealth = computed(() => farmerStore.overview?.cropHealth || 85)
const cropHealthStatus = computed(() => {
  const health = cropHealth.value
  if (health >= 80) return 'Excellent condition'
  if (health >= 60) return 'Good condition'
  return 'Needs attention'
})

const daysToHarvest = computed(() => farmerStore.overview?.daysToHarvest || 22)
const harvestStatus = computed(() => {
  const days = daysToHarvest.value
  if (days <= 30) return 'On schedule'
  if (days <= 45) return 'Approaching'
  return 'In progress'
})

const yieldValue = computed(() => farmerStore.overview?.yieldEstimate || 5.8)
const yieldStatus = computed(() => {
  const yieldVal = yieldValue.value
  if (yieldVal >= 5.5) return 'Above average'
  if (yieldVal >= 4.5) return 'Average'
  return 'Below average'
})

const savings = computed(() => {
  const amount = farmerStore.overview?.savings || 12400
  if (amount >= 1000) return `P${(amount / 1000).toFixed(1)}K`
  return `P${amount}`
})
const savingsStatus = computed(() => 'Monthly growth')
</script>

<style scoped>
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  transition: transform 0.2s, box-shadow 0.2s;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.metric-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.metric-change {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
}

.metric-change.positive {
  color: #10b981;
  background: #d1fae5;
}

.metric-change.neutral {
  color: #3b82f6;
  background: #dbeafe;
}

.metric-change.negative {
  color: #ef4444;
  background: #fee2e2;
}

.metric-value {
  font-size: 32px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
  line-height: 1;
}

.metric-status {
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
