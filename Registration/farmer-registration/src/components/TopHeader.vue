<template>
  <header class="top-header">
    <div class="backdrop-header backdrop-theme"></div>
    <div class="header-content">
      <!-- Left: CALFFA Logo and Home -->
      <div class="logo-section">
        <router-link to="/dashboard" class="home-link">
          <span class="home-icon">🏠</span>
          <span>Home</span>
        </router-link>
        <div class="logo-container">
          <div class="logo-icon">🌾</div>
          <div class="logo-text-container">
            <div class="calffa-logo">CALFFA</div>
            <span class="logo-text">Smart Farming Solutions</span>
          </div>
        </div>
      </div>

      <!-- Center: System Status & Timestamp -->
      <div class="system-info">
        <div class="status-indicator" :class="{ active: systemStatus }">
          <span class="status-dot"></span>
          <span class="status-text">{{ systemStatus ? 'System Active' : 'System Inactive' }}</span>
        </div>
        <div class="timestamp">
          <span class="time-icon">🕐</span>
          <span class="time-text">{{ currentTime }}</span>
        </div> 
      </div>

      <!-- Right: User Controls -->
      <div class="user-controls">
        <!-- Notifications -->
        <div class="notification-container">
          <button class="icon-btn notification-btn" @click="toggleNotifications">
            <span class="icon">🔔</span>
            <span v-if="notificationCount > 0" class="badge">{{ notificationCount }}</span>
          </button>
          
          <!-- Notifications Dropdown -->
          <div v-if="showNotifications" class="notifications-dropdown" ref="notificationsRef">
            <div class="notifications-header">
              <h3>Notifications</h3>
              <button class="clear-all-btn" @click="clearAllNotifications">Clear All</button>
            </div>
            <div class="notifications-list">
              <div 
                v-for="notification in notifications" 
                :key="notification.id"
                class="notification-item"
                :class="notification.severity"
              >
                <div class="notification-icon">{{ notification.icon }}</div>
                <div class="notification-content">
                  <div class="notification-title">{{ notification.title }}</div>
                  <div class="notification-message">{{ notification.message }}</div>
                  <div class="notification-time">{{ notification.time }}</div>
                </div>
              </div>
              <div v-if="notifications.length === 0" class="no-notifications">
                <span>No new notifications</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Settings -->
        <button class="icon-btn" @click="goToSettings" title="Settings">
          <span class="icon">⚙️</span>
        </button>

        <!-- Logout -->
        <button class="icon-btn logout-btn" @click="handleLogout" title="Logout">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            class="logout-icon"
          >
            <path
              d="M9 21H5C4.44772 21 4 20.5523 4 20V4C4 3.44772 4.44772 3 5 3H9"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M16 17L21 12L16 7"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M21 12H9"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>

        <!-- User Profile -->
        <div class="user-profile">
          <img :src="userAvatar" class="profile-avatar" alt="User Avatar" />
          <div class="profile-info">
            <div class="profile-name">{{ userName }}</div>
            <div class="profile-id">ID: {{ userId }}</div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const systemStatus = ref(true)
const currentTime = ref('')
const notificationCount = ref(3)
const showNotifications = ref(false)
const notificationsRef = ref(null)

const userName = computed(() => authStore.currentUser?.full_name || 'Juan Dela Cruz')
const userId = computed(() => authStore.currentUser?.reference_number || 'CALFFA-00123')

const userAvatar = computed(() => {
  return (
    "https://ui-avatars.com/api/?name=" +
    encodeURIComponent(userName.value) +
    "&background=4CAF50&color=fff&size=128"
  )
})

// Mock notifications
const notifications = ref([
  {
    id: 1,
    title: 'Harvest Ready',
    message: 'Your rice crop is ready for harvest',
    time: '2 hours ago',
    severity: 'success',
    icon: '🌾'
  },
  {
    id: 2,
    title: 'Low Stock Alert',
    message: 'Organic fertilizer is running low',
    time: '5 hours ago',
    severity: 'warning',
    icon: '⚠️'
  },
  {
    id: 3,
    title: 'Weather Update',
    message: 'Rain expected in your area tomorrow',
    time: '1 day ago',
    severity: 'info',
    icon: '🌦️'
  }
])

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  })
}

const refreshData = () => {
  // Trigger refresh animation
  const btn = document.querySelector('.refresh-btn')
  if (btn) {
    btn.classList.add('refreshing')
    setTimeout(() => {
      btn.classList.remove('refreshing')
      updateTime()
    }, 1000)
  }
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
}

const clearAllNotifications = () => {
  notifications.value = []
  notificationCount.value = 0
}

const handleClickOutside = (event) => {
  if (
    notificationsRef.value &&
    !notificationsRef.value.contains(event.target) &&
    !event.target.closest('.notification-btn')
  ) {
    showNotifications.value = false
  }
}

const goToSettings = () => {
  router.push('/settings')
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  updateTime()
  const timeInterval = setInterval(updateTime, 1000)
  
  document.addEventListener('click', handleClickOutside)
  
  onUnmounted(() => {
    clearInterval(timeInterval)
    document.removeEventListener('click', handleClickOutside)
  })
})
</script>

<style scoped>
.top-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  /* Ensure header stays fixed and doesn't move */
  will-change: transform;
  backface-visibility: hidden;
  transform: translateZ(0);
  position: fixed !important;
}

.header-content {
  max-width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: relative;
  z-index: 1;
}

.top-header .backdrop-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.2;
  mix-blend-mode: overlay;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.home-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #166534, #15803d);
  color: white;
  text-decoration: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
}

.home-link:hover {
  background: linear-gradient(135deg, #15803d, #16a34a);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(22, 101, 52, 0.2);
}

.home-icon {
  font-size: 16px;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  font-size: 28px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  border-radius: 10px;
}

.logo-text-container {
  display: flex;
  flex-direction: column;
}

.calffa-logo {
  font-size: 20px;
  font-weight: 800;
  color: #166534;
  letter-spacing: 0.5px;
  line-height: 1.2;
  font-family: 'Poppins', sans-serif;
}

.logo-text {
  font-size: 11px;
  color: #6b7280;
  font-weight: 500;
  line-height: 1.2;
}

/* System Info */
.system-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 24px;
  border-left: 1px solid #e5e7eb;
  border-right: 1px solid #e5e7eb;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  background: #fee2e2;
  color: #dc2626;
}

.status-indicator.active {
  background: #d1fae5;
  color: #059669;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.timestamp {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.time-icon {
  font-size: 14px;
}

.refresh-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: #f3f4f6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.refresh-btn:hover {
  background: #e5e7eb;
  transform: rotate(90deg);
}

.refresh-btn.refreshing {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.refresh-icon {
  font-size: 16px;
}

/* Notifications */
.notification-container {
  position: relative;
}

.notifications-dropdown {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 360px;
  max-height: 480px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  overflow: hidden;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.notifications-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.notifications-header h3 {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.clear-all-btn {
  padding: 4px 12px;
  background: transparent;
  border: none;
  color: #166534;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.2s;
}

.clear-all-btn:hover {
  background: #e5e7eb;
}

.notifications-list {
  max-height: 400px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
  transition: background 0.2s;
  cursor: pointer;
}

.notification-item:hover {
  background: #f9fafb;
}

.notification-item.success {
  border-left: 3px solid #10b981;
}

.notification-item.warning {
  border-left: 3px solid #f59e0b;
}

.notification-item.info {
  border-left: 3px solid #3b82f6;
}

.notification-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.notification-message {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 6px;
  line-height: 1.4;
}

.notification-time {
  font-size: 11px;
  color: #9ca3af;
}

.no-notifications {
  padding: 40px 20px;
  text-align: center;
  color: #6b7280;
  font-size: 14px;
}

.user-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.role-dropdown {
  position: relative;
}

.role-select {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  font-size: 14px;
  color: #374151;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s;
}

.role-select:hover {
  border-color: #9ca3af;
}

.role-select:focus {
  border-color: #166534;
  box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.1);
}

.icon-btn {
  position: relative;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.icon-btn:hover {
  background: #f3f4f6;
}

.icon-btn .icon {
  font-size: 20px;
}

.logout-icon {
  transition: transform 0.2s ease;
}

.logout-btn:hover .logout-icon {
  transform: translateX(2px);
}

.notification-btn {
  position: relative;
}

.badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
  line-height: 1.4;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  border-radius: 8px;
  transition: background-color 0.2s;
  cursor: pointer;
}

.user-profile:hover {
  background: #f3f4f6;
}

.profile-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
}

.profile-info {
  display: flex;
  flex-direction: column;
}

.profile-name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  line-height: 1.2;
}

.profile-id {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.2;
}

/* Responsive */
@media (max-width: 1024px) {
  .system-info {
    display: none;
  }
}

@media (max-width: 768px) {
  .logo-text {
    display: none;
  }

  .logo-container {
    gap: 8px;
  }

  .logo-icon {
    width: 32px;
    height: 32px;
    font-size: 20px;
  }

  .calffa-logo {
    font-size: 16px;
  }

  .notifications-dropdown {
    width: 320px;
    right: -20px;
  }

  .profile-info {
    display: none;
  }
}
</style>

