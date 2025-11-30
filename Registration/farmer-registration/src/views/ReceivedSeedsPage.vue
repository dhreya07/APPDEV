<template>
  <div class="received-seeds-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <span class="title-icon">🌱</span>
          Received Seeds
        </h1>
        <p class="page-subtitle">View and manage seeds distributed to you by the admin</p>
      </div>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-box">
        <div class="stat-icon">📦</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalReceived }}</div>
          <div class="stat-label">Total Received</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">⏳</div>
        <div class="stat-info">
          <div class="stat-value">{{ pendingReceipt }}</div>
          <div class="stat-label">Pending Receipt</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">🌾</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalSeedsReceived }}kg</div>
          <div class="stat-label">Total Seeds</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ completedReceipts }}</div>
          <div class="stat-label">Completed</div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by seed type or distribution ID..."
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

    <!-- Distribution List -->
    <div class="distribution-list-container">
      <div
        v-for="distribution in filteredDistributions"
        :key="distribution.id"
        class="distribution-card"
        :class="distribution.status"
      >
        <div class="card-header">
          <div class="distribution-info">
            <div class="distribution-id">
              <span class="id-label">Distribution ID:</span>
              <span class="id-value">{{ distribution.id }}</span>
            </div>
            <div class="distribution-date">
              Distributed: {{ formatDate(distribution.date) }}
            </div>
          </div>
          <span class="status-badge" :class="distribution.received ? 'received' : 'pending'">
            {{ distribution.received ? '✓ Received' : '⏳ Pending' }}
          </span>
        </div>

        <div class="card-body">
          <div class="seed-details">
            <div class="seed-item" v-for="seed in distribution.seeds" :key="seed.id">
              <span class="seed-icon">{{ seed.icon }}</span>
              <div class="seed-info">
                <div class="seed-name">{{ seed.name }}</div>
                <div class="seed-quantity">{{ seed.quantity }}kg</div>
              </div>
            </div>
          </div>

          <div class="distribution-meta">
            <div class="meta-item">
              <span class="meta-label">Total Quantity:</span>
              <span class="meta-value">{{ distribution.totalQuantity }}kg</span>
            </div>
            <div class="meta-item" v-if="distribution.received && distribution.receivedDate">
              <span class="meta-label">Received Date:</span>
              <span class="meta-value">{{ formatDate(distribution.receivedDate) }}</span>
            </div>
          </div>
        </div>

        <div class="card-actions" v-if="!distribution.received">
          <button
            class="action-btn receive"
            @click="markAsReceived(distribution.id)"
          >
            ✓ Mark as Received
          </button>
          <button class="action-btn view" @click="viewDistribution(distribution.id)">
            👁️ View Details
          </button>
        </div>
        <div class="card-actions" v-else>
          <div class="received-message">
            <span class="check-icon">✅</span>
            <span>You received this distribution on {{ formatDate(distribution.receivedDate) }}</span>
          </div>
        </div>
      </div>

      <div v-if="filteredDistributions.length === 0" class="empty-state">
        <div class="empty-icon">🌱</div>
        <p class="empty-text">No seed distributions found</p>
        <p class="empty-subtext">Seeds distributed by admin will appear here</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useSeedDistributionStore } from '../stores/seedDistributionStore'

const authStore = useAuthStore()
const seedStore = useSeedDistributionStore()

const searchQuery = ref('')
const selectedFilter = ref('all')

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Received', value: 'received' }
]

// Get current user's distributions
const myDistributions = computed(() => {
  const currentUser = authStore.currentUser
  if (!currentUser) return []
  
  // Get all possible identifiers for the current user
  const farmerId = currentUser.id
  const referenceNumber = currentUser.reference_number || currentUser.referenceNumber
  const fullName = currentUser.full_name || currentUser.name
  
  // Match distributions by multiple criteria to ensure we catch all relevant distributions
  return seedStore.distributions.filter(d => {
    // Match by ID (most reliable)
    if (d.farmerId && farmerId && d.farmerId === farmerId) {
      return true
    }
    
    // Match by reference number (backup method)
    if (d.farmerReferenceNumber && referenceNumber && 
        d.farmerReferenceNumber.toLowerCase() === referenceNumber.toLowerCase()) {
      return true
    }
    
    // Match by name (fallback method - case insensitive)
    if (d.farmerName && fullName && 
        d.farmerName.toLowerCase().trim() === fullName.toLowerCase().trim()) {
      return true
    }
    
    return false
  })
})

const filteredDistributions = computed(() => {
  let filtered = myDistributions.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(d =>
      d.id.toLowerCase().includes(query) ||
      d.seeds.some(s => s.name.toLowerCase().includes(query))
    )
  }

  // Filter by status
  if (selectedFilter.value === 'pending') {
    filtered = filtered.filter(d => !d.received)
  } else if (selectedFilter.value === 'received') {
    filtered = filtered.filter(d => d.received)
  }

  return filtered
})

const totalReceived = computed(() => {
  return myDistributions.value.filter(d => d.received).length
})

const pendingReceipt = computed(() => {
  return myDistributions.value.filter(d => !d.received).length
})

const totalSeedsReceived = computed(() => {
  return myDistributions.value
    .filter(d => d.received)
    .reduce((sum, d) => sum + d.totalQuantity, 0)
})

const completedReceipts = computed(() => {
  return myDistributions.value.filter(d => d.received && d.status === 'completed').length
})

// Methods
const formatDate = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const markAsReceived = (distributionId) => {
  const currentUser = authStore.currentUser
  if (!currentUser) {
    alert('Please login to mark seeds as received.')
    return
  }
  
  // Find the distribution to verify it belongs to this farmer
  const distribution = myDistributions.value.find(d => d.id === distributionId)
  if (!distribution) {
    alert('Distribution not found or you do not have permission to mark this as received.')
    return
  }
  
  if (confirm(`Confirm that you have received these seeds?\n\nDistribution ID: ${distribution.id}\nTotal Quantity: ${distribution.totalQuantity}kg`)) {
    const farmerId = currentUser.id
    seedStore.markAsReceived(distributionId, farmerId)
    alert('✅ Seeds marked as received successfully! Thank you for confirming.')
  }
}

const viewDistribution = (id) => {
  const distribution = myDistributions.value.find(d => d.id === id)
  if (distribution) {
    const seedList = distribution.seeds.map(s => `- ${s.name}: ${s.quantity}kg`).join('\n')
    alert(`Distribution Details:\n\nID: ${distribution.id}\nDate: ${formatDate(distribution.date)}\nStatus: ${distribution.received ? 'Received' : 'Pending'}\n\nSeeds:\n${seedList}\n\nTotal: ${distribution.totalQuantity}kg`)
  }
}

onMounted(() => {
  // In a real app, would fetch distributions from API
  // seedStore.fetchDistributions()
  
  // Debug: Log current user and distributions for troubleshooting
  const currentUser = authStore.currentUser
  if (currentUser) {
    console.log('Current User:', {
      id: currentUser.id,
      name: currentUser.full_name || currentUser.name,
      referenceNumber: currentUser.reference_number || currentUser.referenceNumber
    })
    console.log('All Distributions:', seedStore.distributions)
    console.log('My Distributions:', myDistributions.value)
  }
})
</script>

<style scoped>
.received-seeds-container {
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

/* Stats Overview */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-box {
  background: white;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.stat-box:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  font-size: 40px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border-radius: 12px;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  line-height: 1.2;
  font-family: 'Poppins', sans-serif;
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
  margin-top: 4px;
  font-weight: 500;
}

/* Filters */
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

.search-input::placeholder {
  color: #9ca3af;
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

.filter-btn:hover {
  background: #e5e7eb;
}

.filter-btn.active {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

/* Distribution Cards */
.distribution-list-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.distribution-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.distribution-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.distribution-card.pending {
  border-left: 4px solid #f59e0b;
}

.distribution-card.in-progress {
  border-left: 4px solid #3b82f6;
}

.distribution-card.completed {
  border-left: 4px solid #10b981;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f3f4f6;
}

.distribution-info {
  flex: 1;
}

.distribution-id {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.id-label {
  color: #6b7280;
  font-weight: 500;
}

.id-value {
  color: #111827;
  font-family: 'Courier New', monospace;
}

.distribution-date {
  font-size: 14px;
  color: #6b7280;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.received {
  background: #d1fae5;
  color: #059669;
}

.card-body {
  margin-bottom: 20px;
}

.seed-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.seed-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 10px;
}

.seed-icon {
  font-size: 24px;
}

.seed-info {
  flex: 1;
}

.seed-name {
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.seed-quantity {
  font-size: 14px;
  color: #6b7280;
}

.distribution-meta {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  gap: 8px;
}

.meta-label {
  font-size: 14px;
  color: #6b7280;
}

.meta-value {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.card-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.action-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
}

.action-btn.receive {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.action-btn.receive:hover {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-1px);
}

.action-btn.view {
  background: #f3f4f6;
  color: #6b7280;
}

.action-btn.view:hover {
  background: #e5e7eb;
}

.received-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #d1fae5;
  border-radius: 8px;
  color: #059669;
  font-weight: 500;
}

.check-icon {
  font-size: 20px;
}

/* Empty State */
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
  margin-bottom: 8px;
  font-weight: 600;
}

.empty-subtext {
  font-size: 14px;
  color: #9ca3af;
}

/* Responsive */
@media (max-width: 768px) {
  .received-seeds-container {
    padding: 16px;
  }

  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

