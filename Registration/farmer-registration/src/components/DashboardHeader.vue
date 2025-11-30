<template>
  <div class="dashboard-banner">
    <!-- Fixed Sidebar Toggle Button -->
    <button
      @click="toggleSidebar"
      class="sidebar-toggle-btn"
      :class="{ 'sidebar-open': isSidebarOpen }"
      aria-label="Toggle sidebar"
    >
      <span class="hamburger-icon">☰</span>
    </button>

    <div class="banner-content">
      <div class="banner-left">
        <h1 class="banner-title">My Farm Dashboard</h1>
        <p class="banner-subtitle">Welcome back! Here's your farm overview for today.</p>
      </div>
      <div class="banner-right">
        <div class="farm-info">
          <span class="farm-label">Farm:</span>
          <span class="farm-name">{{ farmName }} ({{ cropType }})</span>
          <span class="farm-size">• {{ farmSize }} hectares</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useFarmerStore } from '../stores/farmerStore'

const router = useRouter()
const authStore = useAuthStore()
const farmerStore = useFarmerStore()

// Sidebar toggle state
const isSidebarOpen = ref(false)

// Computed values
const userName = computed(() => authStore.currentUser?.full_name || 'Farmer')
const farmName = computed(() => authStore.currentUser?.address || 'Rice Field')
const cropType = computed(() => farmerStore.currentCrop?.cropType || 'IR-64')
const farmSize = computed(() => {
  const area = farmerStore.currentCrop?.area_hectares || 2.5
  return area.toFixed(1)
})

// Toggle sidebar function
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
  const sidebar = document.querySelector('.sidebar')
  if (sidebar) {
    sidebar.classList.toggle('mobile-open', isSidebarOpen.value)
  }
}

</script>

<style scoped>
.dashboard-banner {
  background: linear-gradient(135deg, #166534 0%, #15803d 100%);
  color: white;
  padding: 24px 32px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  position: relative;
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.banner-left {
  flex: 1;
  min-width: 300px;
}

.banner-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  color: white;
}

.banner-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
}

.banner-right {
  display: flex;
  align-items: center;
}

.farm-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.15);
  padding: 8px 16px;
  border-radius: 8px;
  backdrop-filter: blur(10px);
}

.farm-label {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
}

.farm-name {
  color: white;
  font-weight: 600;
}

.farm-size {
  color: rgba(255, 255, 255, 0.9);
}

/* Fixed Sidebar Toggle Button */
.sidebar-toggle-btn {
  position: fixed;
  top: 85px;
  left: 20px;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #166534, #15803d);
  border: 2px solid white;
  border-radius: 12px;
  color: white;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}

.sidebar-toggle-btn:hover {
  background: linear-gradient(135deg, #15803d, #22c55e);
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.sidebar-toggle-btn:active {
  transform: scale(0.95);
}

.sidebar-toggle-btn .hamburger-icon {
  display: block;
  transition: transform 0.3s ease;
}

.sidebar-toggle-btn.sidebar-open .hamburger-icon {
  transform: rotate(90deg);
}

/* Hide toggle button on large screens where sidebar is always visible */
@media (min-width: 1025px) {
  .sidebar-toggle-btn {
    display: none;
  }
}

@media (max-width: 768px) {
  .banner-title {
    font-size: 24px;
  }

  .banner-subtitle {
    font-size: 14px;
  }

  .farm-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
