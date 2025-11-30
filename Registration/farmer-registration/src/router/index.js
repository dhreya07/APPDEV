// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import FarmerSignup from '../views/FarmerSignup.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import Login from '../views/Login.vue'
import Welcome from '../views/Welcome.vue'
import FarmerDashboard from '../views/FarmerDashboard.vue'
import CurrentCropPage from '../views/CurrentCropPage.vue'
import OverviewPage from '../views/OverviewPage.vue'
import TasksPage from '../views/TasksPage.vue'
import QuickActionsPage from '../views/QuickActionsPage.vue'
import FarmerTablePage from '../views/FarmerTablePage.vue'
import { useAuthStore } from '../stores/authStore'

import AuthenticatedLayout from '../layouts/AuthenticatedLayout.vue'

const routes = [
  { path: '/', component: FarmerSignup },
  { path: '/login', component: Login, meta: { requiresGuest: true } },

  { 
    path: '/', 
    component: AuthenticatedLayout,
    meta: { requiresAuth: true },
    children: [
      // Dashboard Routes
      { path: 'welcome', component: Welcome },
      { path: 'dashboard', component: FarmerDashboard },
      { path: 'admin', component: AdminDashboard, meta: { requiresAdmin: true } },
      
      // Core Routes
      { path: 'mapping', component: () => import('../views/MappingPage.vue') },
      
      // Operations Routes
      { path: 'inventory', component: () => import('../views/InventoryPage.vue') },
      { path: 'seed-distribution', component: () => import('../views/SeedDistributionPage.vue'), meta: { requiresAdmin: true } },
      { path: 'harvest-prediction', component: () => import('../views/HarvestPredictionPage.vue') },
      
      // Community Routes
      { path: 'received-seeds', component: () => import('../views/ReceivedSeedsPage.vue') },
      { path: 'loan', component: () => import('../views/LoanPage.vue') },
      { path: 'contributions', component: () => import('../views/ContributionsPage.vue') },
      
      // Insights Routes
      { path: 'news', component: () => import('../views/NewsPage.vue') },
      { path: 'announcement', component: () => import('../views/AnnouncementPage.vue') },
      { path: 'best-practices', component: () => import('../views/BestPracticesPage.vue') },
      { path: 'market-link', component: () => import('../views/MarketLinkPage.vue') },
      
      // Admin-Only Routes
      { path: 'farmers-table', component: FarmerTablePage, meta: { requiresAdmin: true } },
      { path: 'system-activity', component: () => import('../views/SystemActivityPage.vue'), meta: { requiresAdmin: true } },
      { path: 'financial-overview', component: () => import('../views/FinancialOverviewPage.vue'), meta: { requiresAdmin: true } },
      { path: 'notification-center', component: () => import('../views/NotificationCenterPage.vue'), meta: { requiresAdmin: true } },
      { path: 'audit-logs', component: () => import('../views/AuditLogs.vue'), meta: { requiresAdmin: true } },
      { path: 'settings', component: () => import('../views/Settings.vue') },
      
      // Additional Routes (for backward compatibility)
      { path: 'records', component: () => import('../views/RecordsPage.vue') },
      { path: 'crops', component: CurrentCropPage },
      { path: 'livestock', component: () => import('../views/LivestockPage.vue') },
      { path: 'current-crop', component: CurrentCropPage },
      { path: 'overview', component: OverviewPage },
      { path: 'tasks', component: TasksPage },
      { path: 'quick-actions', component: QuickActionsPage },
      { path: 'weather', component: () => import('../views/WeatherForecast.vue') },
      { path: 'market-prices', component: () => import('../views/MarketPricesPage.vue') },
      { path: 'analytics', component: () => import('../views/AnalyticsPage.vue') },
      { path: 'order-supplies', component: () => import('../views/OrderSupplies.vue') }
    ]
  }
]

export const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const isLoggedIn = authStore.isLoggedIn()
  const userRole = authStore.currentUser?.role

  // Check if route requires authentication
  // Check both route meta and parent meta for nested routes
  const requiresAuth = to.meta.requiresAuth || (to.matched.some(record => record.meta.requiresAuth))
  if (requiresAuth && !isLoggedIn) {
    next('/login')
    return
  }

  // Check if route requires admin role
  // Check both route meta and parent meta for nested routes
  const requiresAdmin = to.meta.requiresAdmin || (to.matched.some(record => record.meta.requiresAdmin))
  if (requiresAdmin && userRole !== 'admin') {
    alert('Access denied. Admin privileges required.')
    next('/dashboard')
    return
  }

  // Redirect guests away from authenticated routes
  if (to.meta.requiresGuest && isLoggedIn) {
    // Redirect admins to admin dashboard, farmers to welcome
    if (userRole === 'admin') {
      next('/admin')
    } else {
      next('/welcome')
    }
    return
  }

  next()
})
