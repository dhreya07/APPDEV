<template>
  <nav class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="backdrop-sidebar backdrop-theme"></div>
    <!-- CALFFA LOGO HEADER -->
    <div class="sidebar-header">
      <div class="calffa-logo-container">
        <div class="rice-logo">🌾</div>
        <div class="calffa-text" v-if="!isCollapsed">
          <div class="calffa-brand">CALFFA</div>
          <div class="calffa-tagline">Smart Farming Solutions</div>
        </div>
      </div>
      <button 
        class="collapse-btn" 
        @click="toggleCollapse" 
        :title="isCollapsed ? 'Expand' : 'Collapse'"
        :aria-label="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      >
        <span class="collapse-icon" :class="{ rotated: isCollapsed }">☰</span>
      </button>
    </div>

    <!-- Navigation Sections with Grouped Items -->
    <div class="nav-sections">
      <!-- FARM MANAGEMENT Section -->
      <div class="nav-section">
        <div class="section-header" v-if="!isCollapsed">
          <span class="section-icon">🌾</span>
          <span class="section-title">FARM MANAGEMENT</span>
        </div>
        <ul class="nav-list">
          <li
            v-for="item in farmManagementItems"
            :key="item.route"
            :class="{ active: isActiveRoute(item.route) }"
          >
            <router-link class="nav-link" :to="item.route" :aria-label="item.text">
              <span class="icon">{{ item.icon }}</span>
              <span class="text" v-if="!isCollapsed">{{ item.text }}</span>
              <span class="leaf-accent" v-if="isActiveRoute(item.route) && !isCollapsed">🌿</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- OPERATIONS Section -->
      <div class="nav-section">
        <div class="section-header" v-if="!isCollapsed">
          <span class="section-icon">⚙️</span>
          <span class="section-title">OPERATIONS</span>
        </div>
        <ul class="nav-list">
          <li
            v-for="item in operationsItems"
            :key="item.route"
            :class="{ active: isActiveRoute(item.route) }"
          >
            <router-link class="nav-link" :to="item.route" :aria-label="item.text">
              <span class="icon">{{ item.icon }}</span>
              <span class="text" v-if="!isCollapsed">{{ item.text }}</span>
              <span 
                v-if="item.badge && !isCollapsed" 
                class="nav-badge"
              >
                {{ item.badge }}
              </span>
              <span class="leaf-accent" v-if="isActiveRoute(item.route) && !isCollapsed">🌿</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Community Section -->
      <div class="nav-section">
        <div class="section-header" v-if="!isCollapsed">
          <span class="section-icon">👥</span>
          <span class="section-title">Community</span>
        </div>
        <ul class="nav-list">
          <li
            v-for="item in communityItems"
            :key="item.route"
            :class="{ active: isActiveRoute(item.route) }"
          >
            <router-link class="nav-link" :to="item.route" :aria-label="item.text">
              <span class="icon">{{ item.icon }}</span>
              <span class="text" v-if="!isCollapsed">{{ item.text }}</span>
              <span 
                v-if="item.badge && !isCollapsed" 
                class="nav-badge"
              >
                {{ item.badge }}
              </span>
              <span class="leaf-accent" v-if="isActiveRoute(item.route) && !isCollapsed">🌿</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Insights Section -->
      <div class="nav-section">
        <div class="section-header" v-if="!isCollapsed">
          <span class="section-icon">📊</span>
          <span class="section-title">Insights</span>
        </div>
        <ul class="nav-list">
          <li
            v-for="item in insightsItems"
            :key="item.route"
            :class="{ active: isActiveRoute(item.route) }"
          >
            <router-link class="nav-link" :to="item.route" :aria-label="item.text">
              <span class="icon">{{ item.icon }}</span>
              <span class="text" v-if="!isCollapsed">{{ item.text }}</span>
              <span class="leaf-accent" v-if="isActiveRoute(item.route) && !isCollapsed">🌿</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Admin Section (if admin) -->
      <div class="nav-section" v-if="isAdmin">
        <div class="section-header" v-if="!isCollapsed">
          <span class="section-icon">👨‍💼</span>
          <span class="section-title">Admin</span>
        </div>
        <ul class="nav-list">
          <li
            v-for="item in adminItems"
            :key="item.route"
            :class="{ active: isActiveRoute(item.route) }"
          >
            <router-link class="nav-link" :to="item.route" :aria-label="item.text">
              <span class="icon">{{ item.icon }}</span>
              <span class="text" v-if="!isCollapsed">{{ item.text }}</span>
              <span class="leaf-accent" v-if="isActiveRoute(item.route) && !isCollapsed">🌿</span>
            </router-link>
          </li>
        </ul>
      </div>
    </div>

    <!-- FOOTER -->
    <div class="sidebar-footer">
      <div class="farmer-mode">{{ isAdmin ? 'Admin Mode' : 'Farmer Mode' }}</div>
      <div class="version-text" v-if="!isCollapsed">v1.0.0</div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "../stores/authStore";

const route = useRoute();
const authStore = useAuthStore();

const currentUser = computed(() => authStore.currentUser);
const isAdmin = computed(() => currentUser.value?.role === 'admin');
const isCollapsed = ref(false);

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    sidebar.classList.toggle('collapsed', isCollapsed.value);
  }
  updateLayoutMargin();
};

const updateLayoutMargin = () => {
  const mainContent = document.querySelector('.main-content-wrapper');
  if (mainContent) {
    if (isCollapsed.value) {
      mainContent.style.marginLeft = '80px';
      mainContent.style.width = 'calc(100% - 80px)';
      mainContent.classList.add('sidebar-collapsed');
    } else {
      mainContent.style.marginLeft = '260px';
      mainContent.style.width = 'calc(100% - 260px)';
      mainContent.classList.remove('sidebar-collapsed');
    }
    // Force reflow to ensure smooth transition
    mainContent.offsetHeight;
  }
};

// Navigation items organized by category
const farmManagementItems = [
  { text: "Dashboard", route: "/dashboard", icon: "📊" },
  { text: "Mapping", route: "/mapping", icon: "📍" },
  { text: "Inventory", route: "/inventory", icon: "📦" },
];

const operationsItems = [
  { text: "Harvest projections", route: "/harvest-prediction", icon: "🌾" },
  { text: "Received Seeds", route: "/received-seeds", icon: "🌱" },
];

const communityItems = [
  { text: "Loans", route: "/loan", icon: "💰", badge: 2 },
  { text: "Contributions", route: "/contributions", icon: "💳", badge: null },
];

const insightsItems = [
  { text: "News", route: "/news", icon: "📰", badge: null },
  { text: "Announcements", route: "/announcement", icon: "📢", badge: 1 },
  { text: "Best Practices", route: "/best-practices", icon: "🌟", badge: null },
  { text: "Market Link", route: "/market-link", icon: "🔗", badge: null },
];

const adminItems = [
  { text: "Admin Dashboard", route: "/admin", icon: "👨‍💼", badge: null },
  { text: "Members", route: "/farmers-table", icon: "👥", badge: null },
  { text: "Seed Distribution", route: "/seed-distribution", icon: "🌱", badge: null },
  { text: "System Activity", route: "/system-activity", icon: "📋", badge: null },
  { text: "Financial Overview", route: "/financial-overview", icon: "💰", badge: null },
  { text: "Notifications", route: "/notification-center", icon: "🔔", badge: null },
  { text: "Audit Logs", route: "/audit-logs", icon: "📜", badge: null },
];

const isActiveRoute = (path) => {
  return route.path === path || route.path.startsWith(path + '/');
};

onMounted(() => {
  updateLayoutMargin();
});
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 70px;
  left: 0;
  width: 260px;
  height: calc(100vh - 70px);
  background: linear-gradient(180deg, #166534 0%, #15803d 50%, #16a34a 100%);
  color: white;
  padding: 0;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.2);
  z-index: 999;
  overflow-y: auto;
  overflow-x: hidden;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  /* Ensure sidebar stays fixed and doesn't resize */
  will-change: width;
  backface-visibility: hidden;
  transform: translateZ(0);
  /* Prevent sidebar from moving during scroll */
  position: fixed !important;
}

.sidebar .backdrop-sidebar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.3;
  mix-blend-mode: multiply;
}

.sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    repeating-linear-gradient(
      45deg,
      transparent,
      transparent 30px,
      rgba(255, 255, 255, 0.03) 30px,
      rgba(255, 255, 255, 0.03) 60px
    );
  pointer-events: none;
  opacity: 0.4;
}

.sidebar.collapsed {
  width: 80px;
  /* Maintain fixed position when collapsed */
  position: fixed !important;
}

/* Mobile: Drawer-style sidebar */
@media (max-width: 1024px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s ease;
    z-index: 1100;
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
  }
  
  .sidebar.mobile-open {
    transform: translateX(0);
  }
  
  .sidebar.collapsed {
    width: 80px;
  }
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  background: rgba(0, 0, 0, 0.15);
  margin-bottom: 8px;
  z-index: 1;
}

.calffa-logo-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rice-logo {
  font-size: 32px;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  flex-shrink: 0;
  animation: sway 3s ease-in-out infinite;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

@keyframes sway {
  0%, 100% { transform: rotate(-2deg); }
  50% { transform: rotate(2deg); }
}

.calffa-brand {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 1px;
  color: white;
  line-height: 1.2;
}

.calffa-tagline {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  line-height: 1.2;
}

.collapse-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.collapse-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.1);
}

.collapse-icon {
  font-size: 18px;
  font-weight: 700;
  transition: transform 0.3s ease;
}

.collapse-icon.rotated {
  transform: rotate(90deg);
}

.sidebar.collapsed .calffa-text {
  display: none;
}

.sidebar.collapsed .calffa-logo-container {
  justify-content: center;
}

/* Navigation Sections */
.nav-sections {
  flex: 1;
  overflow-y: auto;
  padding: 20px 0;
  position: relative;
  z-index: 1;
}

.nav-section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  margin-bottom: 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: rgba(255, 255, 255, 0.7);
}

.section-icon {
  font-size: 14px;
}

.section-title {
  flex: 1;
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0 16px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  color: rgba(255, 255, 255, 0.95);
  text-decoration: none;
  border-radius: 12px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 14px;
  position: relative;
  border-left: 3px solid transparent;
  margin-bottom: 6px;
}

.nav-link:hover {
  background: rgba(34, 197, 94, 0.2);
  color: white;
  transform: translateX(4px);
}

.nav-link:focus {
  outline: 2px solid rgba(255, 255, 255, 0.5);
  outline-offset: 2px;
}

/* Active state with soft green background and leaf accent */
.active .nav-link {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border-left-color: #facc15;
  font-weight: 600;
  box-shadow: inset 0 0 20px rgba(250, 204, 21, 0.1);
}

.leaf-accent {
  margin-left: auto;
  font-size: 16px;
  opacity: 0.9;
  animation: leafSway 2s ease-in-out infinite;
}

@keyframes leafSway {
  0%, 100% { transform: rotate(-3deg) scale(1); }
  50% { transform: rotate(3deg) scale(1.1); }
}

.icon {
  font-size: 20px;
  width: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.nav-link:hover .icon {
  transform: scale(1.15);
}

.text {
  flex: 1;
  white-space: nowrap;
}

.nav-badge {
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 12px;
  min-width: 20px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.sidebar.collapsed .section-header,
.sidebar.collapsed .text,
.sidebar.collapsed .nav-badge,
.sidebar.collapsed .leaf-accent {
  display: none;
}

.sidebar.collapsed .nav-link {
  justify-content: center;
  padding: 12px;
}

.sidebar.collapsed .icon {
  font-size: 24px;
}

.sidebar-footer {
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin-top: auto;
  background: rgba(0, 0, 0, 0.15);
  text-align: center;
  position: relative;
  z-index: 1;
}

.farmer-mode {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.version-text {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
  font-family: 'Courier New', monospace;
}

.sidebar.collapsed .version-text {
  display: none;
}

/* Scrollbar Styling */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Ensure sidebar width never changes during scroll */
.sidebar,
.sidebar.collapsed {
  min-width: 0;
  max-width: none;
  /* Prevent any width changes */
  flex-shrink: 0;
  flex-grow: 0;
}
</style>
