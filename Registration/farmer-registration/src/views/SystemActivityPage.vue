<template>
  <div class="system-activity-container">
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">📋</span>
        System Activity Logs
      </h1>
      <p class="page-subtitle">Monitor all system activities, registrations, alerts, and approvals</p>
    </div>

    <div class="filters-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search activities..."
          class="search-input"
        />
      </div>
      <div class="filter-buttons">
        <button
          v-for="filter in filters"
          :key="filter.value"
          class="filter-btn"
          :class="{ active: selectedFilter === filter.value }"
          @click="selectedFilter = filter.value"
        >
          {{ filter.label }}
        </button>
      </div>
    </div>

    <div class="activity-list-container">
      <div
        v-for="activity in filteredActivities"
        :key="activity.id"
        class="activity-card"
        :class="activity.type"
      >
        <div class="activity-header">
          <div class="activity-icon">{{ activity.icon }}</div>
          <div class="activity-info">
            <div class="activity-title">{{ activity.title }}</div>
            <div class="activity-time">{{ formatDate(activity.timestamp) }}</div>
          </div>
          <span class="activity-badge" :class="activity.urgency">{{ activity.urgency || 'normal' }}</span>
        </div>
        <div class="activity-description">{{ activity.description }}</div>
        <div class="activity-meta">
          <span class="meta-item">User: {{ activity.user }}</span>
          <span class="meta-item">Action: {{ activity.action }}</span>
        </div>
      </div>

      <div v-if="filteredActivities.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <p class="empty-text">No activities found</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const searchQuery = ref('')
const selectedFilter = ref('all')

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Registrations', value: 'registration' },
  { label: 'Approvals', value: 'approval' },
  { label: 'Alerts', value: 'alert' },
  { label: 'System', value: 'system' }
]

const activities = ref([
  {
    id: 1,
    type: 'registration',
    icon: '👤',
    title: 'New Member Registration',
    description: 'Juan Dela Cruz registered as a new farmer',
    user: 'System',
    action: 'Registration',
    urgency: 'normal',
    timestamp: new Date('2025-01-20T10:30:00')
  },
  {
    id: 2,
    type: 'approval',
    icon: '✓',
    title: 'Member Approved',
    description: 'Admin approved Maria Santos membership',
    user: 'Admin',
    action: 'Approval',
    urgency: 'normal',
    timestamp: new Date('2025-01-20T09:15:00')
  },
  {
    id: 3,
    type: 'alert',
    icon: '⚠️',
    title: 'Low Inventory Alert',
    description: 'Rice seeds stock is below reorder level',
    user: 'System',
    action: 'Alert',
    urgency: 'high',
    timestamp: new Date('2025-01-20T08:00:00')
  }
])

const filteredActivities = computed(() => {
  let filtered = activities.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(a =>
      a.title.toLowerCase().includes(query) ||
      a.description.toLowerCase().includes(query)
    )
  }

  if (selectedFilter.value !== 'all') {
    filtered = filtered.filter(a => a.type === selectedFilter.value)
  }

  return filtered.sort((a, b) => b.timestamp - a.timestamp)
})

const formatDate = (date) => {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.system-activity-container {
  min-height: calc(100vh - 70px);
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: #f9fafb;
  font-family: 'Open Sans', sans-serif;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 32px;
  font-weight: 800;
  color: #111827;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: 'Poppins', sans-serif;
}

.title-icon {
  font-size: 36px;
}

.page-subtitle {
  font-size: 16px;
  color: #6b7280;
  margin: 0;
}

.filters-section {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f9fafb;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
}

.search-icon {
  font-size: 20px;
  color: #6b7280;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #111827;
  outline: none;
}

.filter-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 8px 16px;
  background: #f3f4f6;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
}

.filter-btn.active {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.activity-list-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #e5e7eb;
}

.activity-card.registration {
  border-left-color: #3b82f6;
}

.activity-card.approval {
  border-left-color: #10b981;
}

.activity-card.alert {
  border-left-color: #f59e0b;
}

.activity-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.activity-icon {
  font-size: 24px;
}

.activity-info {
  flex: 1;
}

.activity-title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.activity-time {
  font-size: 12px;
  color: #6b7280;
}

.activity-badge {
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.activity-badge.high {
  background: #fee2e2;
  color: #dc2626;
}

.activity-badge.normal {
  background: #e5e7eb;
  color: #6b7280;
}

.activity-description {
  color: #6b7280;
  margin-bottom: 12px;
}

.activity-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #9ca3af;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 18px;
  color: #6b7280;
}
</style>

