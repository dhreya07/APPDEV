<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">📢 Announcements</h1>
      <p class="page-subtitle">Important announcements and notifications from CALFFA</p>
    </div>

    <div class="announcements-grid">
      <div
        v-for="announcement in announcements"
        :key="announcement.id"
        class="announcement-card"
        :class="announcement.priority"
      >
        <div class="announcement-header">
          <div class="announcement-icon">{{ announcement.icon }}</div>
          <div class="announcement-meta">
            <div class="announcement-title">{{ announcement.title }}</div>
            <div class="announcement-date">{{ formatDate(announcement.date) }}</div>
          </div>
        </div>
        <div class="announcement-content">
          <p>{{ announcement.content }}</p>
        </div>
        <div v-if="announcement.actions" class="announcement-actions">
          <button
            v-for="action in announcement.actions"
            :key="action.label"
            class="action-button"
            :class="action.type"
            @click="handleAction(announcement.id, action.action)"
          >
            {{ action.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const announcements = ref([
  {
    id: 1,
    title: 'Monthly Meeting Scheduled',
    content: 'The monthly CALFFA meeting will be held on December 15, 2024 at 2:00 PM. All members are encouraged to attend.',
    date: new Date('2024-12-10'),
    icon: '📅',
    priority: 'normal'
  },
  {
    id: 2,
    title: 'Seed Distribution Program',
    content: 'Free seed distribution for rice and corn will be available starting next week. Please register at the CALFFA office.',
    date: new Date('2024-12-08'),
    icon: '🌾',
    priority: 'important',
    actions: [
      { label: 'Register Now', action: 'register', type: 'primary' }
    ]
  },
  {
    id: 3,
    title: 'Weather Advisory',
    content: 'Heavy rainfall expected in the next 3 days. Please secure your crops and equipment.',
    date: new Date('2024-12-09'),
    icon: '🌧️',
    priority: 'urgent'
  },
  {
    id: 4,
    title: 'New Loan Program Available',
    content: 'CALFFA is now offering low-interest agricultural loans. Visit the office for more information.',
    date: new Date('2024-12-05'),
    icon: '💰',
    priority: 'normal',
    actions: [
      { label: 'Learn More', action: 'learn-more', type: 'secondary' }
    ]
  }
])

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const handleAction = (id, action) => {
  if (action === 'register') {
    alert('Redirecting to registration...')
  } else if (action === 'learn-more') {
    alert('Redirecting to loan information...')
  }
}
</script>

<style scoped>
.page-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 16px;
  color: #6b7280;
}

.announcements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.announcement-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  transition: transform 0.2s, box-shadow 0.2s;
}

.announcement-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.announcement-card.important {
  border-left: 4px solid #f59e0b;
}

.announcement-card.urgent {
  border-left: 4px solid #ef4444;
}

.announcement-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.announcement-icon {
  font-size: 32px;
  flex-shrink: 0;
}

.announcement-meta {
  flex: 1;
}

.announcement-title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.announcement-date {
  font-size: 13px;
  color: #6b7280;
}

.announcement-content {
  margin-bottom: 16px;
}

.announcement-content p {
  font-size: 14px;
  color: #374151;
  line-height: 1.6;
  margin: 0;
}

.announcement-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.action-button {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.action-button.primary {
  background: #166534;
  color: white;
}

.action-button.primary:hover {
  background: #15803d;
}

.action-button.secondary {
  background: #f3f4f6;
  color: #374151;
}

.action-button.secondary:hover {
  background: #e5e7eb;
}
</style>
