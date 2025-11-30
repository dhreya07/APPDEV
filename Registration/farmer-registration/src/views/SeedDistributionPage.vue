<template>
  <div class="seed-distribution-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <span class="title-icon">🌱</span>
          Seed Distribution
        </h1>
        <p class="page-subtitle">Manage seed distribution to farmers and track allocations</p>
      </div>
      <button class="new-distribution-btn" @click="showNewDistributionModal = true">
        <span>➕</span> New Distribution
      </button>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-box">
        <div class="stat-icon">📦</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalDistributions }}</div>
          <div class="stat-label">Total Distributions</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalRecipients }}</div>
          <div class="stat-label">Recipients</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">🌾</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalSeedsDistributed }}kg</div>
          <div class="stat-label">Seeds Distributed</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">⏳</div>
        <div class="stat-info">
          <div class="stat-value">{{ pendingDistributions }}</div>
          <div class="stat-label">Pending</div>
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
          placeholder="Search by farmer name or seed type..."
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
            <div class="farmer-name">
              <span class="farmer-icon">👤</span>
              <span>{{ distribution.farmerName }}</span>
            </div>
            <div class="distribution-date">
              {{ formatDate(distribution.date) }}
            </div>
          </div>
          <span class="status-badge" :class="distribution.status">
            {{ distribution.status === 'completed' ? 'Completed' : distribution.status === 'pending' ? 'Pending' : 'In Progress' }}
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
            <div class="meta-item">
              <span class="meta-label">Distribution ID:</span>
              <span class="meta-value">{{ distribution.id }}</span>
            </div>
          </div>
        </div>

        <div class="card-actions">
          <button
            v-if="distribution.status === 'pending'"
            class="action-btn approve"
            @click="approveDistribution(distribution.id)"
          >
            ✓ Approve
          </button>
          <button
            v-if="distribution.status === 'pending'"
            class="action-btn reject"
            @click="rejectDistribution(distribution.id)"
          >
            ✕ Reject
          </button>
          <button class="action-btn view" @click="viewDistribution(distribution.id)">
            👁️ View Details
          </button>
        </div>
      </div>

      <div v-if="filteredDistributions.length === 0" class="empty-state">
        <div class="empty-icon">🌱</div>
        <p class="empty-text">No distributions found</p>
        <button class="empty-action-btn" @click="showNewDistributionModal = true">
          Create First Distribution
        </button>
      </div>
    </div>

    <!-- New Distribution Modal -->
    <div v-if="showNewDistributionModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">New Seed Distribution</h2>
          <button class="modal-close" @click="closeModal">✕</button>
        </div>
        <form @submit.prevent="createDistribution" class="modal-form">
          <div class="form-group">
            <label>Select Farmer *</label>
            <select
              v-model="formData.farmerId"
              required
              @change="onFarmerSelect"
              class="farmer-select"
            >
              <option value="">Select a farmer</option>
              <option
                v-for="farmer in availableFarmers"
                :key="farmer.id"
                :value="farmer.id"
              >
                {{ farmer.full_name || farmer.name }} ({{ farmer.reference_number || farmer.referenceNumber }})
              </option>
            </select>
            <div v-if="formData.farmerId" class="selected-farmer-info">
              <span class="info-icon">ℹ️</span>
              <span>Selected: {{ formData.farmerName }} (ID: {{ formData.farmerId }})</span>
            </div>
          </div>
          <div class="form-group">
            <label>Seed Type *</label>
            <select v-model="formData.seedType" required>
              <option value="">Select seed type</option>
              <option value="Rice (IR-64)">Rice (IR-64)</option>
              <option value="Organic Rice">Organic Rice</option>
              <option value="Hybrid Rice">Hybrid Rice</option>
              <option value="Corn Seeds">Corn Seeds</option>
              <option value="Vegetable Seeds">Vegetable Seeds</option>
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Quantity (kg) *</label>
              <input
                v-model.number="formData.quantity"
                type="number"
                required
                min="1"
                placeholder="Enter quantity"
              />
            </div>
            <div class="form-group">
              <label>Distribution Date *</label>
              <input
                v-model="formData.date"
                type="date"
                required
              />
            </div>
          </div>
          <div class="form-group">
            <label>Notes</label>
            <textarea
              v-model="formData.notes"
              rows="3"
              placeholder="Additional notes (optional)"
            ></textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn-cancel" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-save">Create Distribution</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useSeedDistributionStore } from '../stores/seedDistributionStore'
import { useFarmerStore } from '../stores/farmerStore'

const authStore = useAuthStore()
const seedStore = useSeedDistributionStore()
const farmerStore = useFarmerStore()

// Distributions are now managed by the store

const searchQuery = ref('')
const selectedFilter = ref('all')
const showNewDistributionModal = ref(false)

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Completed', value: 'completed' }
]

const formData = ref({
  farmerId: null,
  farmerName: '',
  farmerReferenceNumber: '',
  seedType: '',
  quantity: 0,
  date: new Date().toISOString().split('T')[0],
  notes: ''
})

const availableFarmers = ref([])

// Computed
const totalDistributions = computed(() => seedStore.distributions.length)

const totalRecipients = computed(() => {
  const uniqueFarmers = new Set(seedStore.distributions.map(d => d.farmerName))
  return uniqueFarmers.size
})

const totalSeedsDistributed = computed(() => {
  return seedStore.distributions
    .filter(d => d.status === 'completed')
    .reduce((sum, d) => sum + d.totalQuantity, 0)
})

const pendingDistributions = computed(() => {
  return seedStore.distributions.filter(d => d.status === 'pending').length
})

const filteredDistributions = computed(() => {
  let filtered = seedStore.distributions

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(d =>
      d.farmerName.toLowerCase().includes(query) ||
      d.seeds.some(s => s.name.toLowerCase().includes(query))
    )
  }

  // Filter by status
  if (selectedFilter.value !== 'all') {
    filtered = filtered.filter(d => d.status === selectedFilter.value)
  }

  return filtered
})

// Methods
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const closeModal = () => {
  showNewDistributionModal.value = false
  resetForm()
}

const resetForm = () => {
  formData.value = {
    farmerName: '',
    seedType: '',
    quantity: 0,
    date: new Date().toISOString().split('T')[0],
    notes: ''
  }
}

const createDistribution = () => {
  // Validate required fields
  if (!formData.value.farmerId) {
    alert('Please select a farmer first!')
    return
  }
  
  if (!formData.value.seedType || !formData.value.quantity || formData.value.quantity <= 0) {
    alert('Please fill in all required fields (Seed Type and Quantity)!')
    return
  }

  const distributionData = {
    farmerId: formData.value.farmerId, // Critical: This must match the farmer's user ID
    farmerName: formData.value.farmerName,
    farmerReferenceNumber: formData.value.farmerReferenceNumber,
    seedType: formData.value.seedType,
    quantity: formData.value.quantity,
    date: formData.value.date,
    notes: formData.value.notes
  }

  try {
    const newDistribution = seedStore.createDistribution(distributionData)
    closeModal()
    alert(`Seed distribution created successfully!\n\nDistribution ID: ${newDistribution.id}\nFarmer: ${newDistribution.farmerName}\nQuantity: ${newDistribution.totalQuantity}kg\n\nThe farmer will see this in their "Received Seeds" page.`)
  } catch (error) {
    alert('Error creating distribution: ' + error.message)
    console.error('Distribution creation error:', error)
  }
}

const approveDistribution = (id) => {
  seedStore.approveDistribution(id)
  alert('Distribution approved!')
}

const rejectDistribution = (id) => {
  if (confirm('Are you sure you want to reject this distribution?')) {
    seedStore.rejectDistribution(id)
    alert('Distribution rejected!')
  }
}

const viewDistribution = (id) => {
  const distribution = distributions.value.find(d => d.id === id)
  if (distribution) {
    alert(`Distribution Details:\n\nID: ${distribution.id}\nFarmer: ${distribution.farmerName}\nDate: ${formatDate(distribution.date)}\nStatus: ${distribution.status}\nTotal: ${distribution.totalQuantity}kg`)
  }
}

const onFarmerSelect = () => {
  const selectedFarmer = availableFarmers.value.find(f => f.id === formData.value.farmerId)
  if (selectedFarmer) {
    // Ensure we capture all farmer information correctly
    formData.value.farmerId = selectedFarmer.id // Ensure ID is set
    formData.value.farmerName = selectedFarmer.full_name || selectedFarmer.name
    formData.value.farmerReferenceNumber = selectedFarmer.reference_number || selectedFarmer.referenceNumber || `FARM-${selectedFarmer.id}`
    
    console.log('Farmer selected:', {
      id: formData.value.farmerId,
      name: formData.value.farmerName,
      referenceNumber: formData.value.farmerReferenceNumber
    })
  } else {
    // Reset if no farmer selected
    formData.value.farmerName = ''
    formData.value.farmerReferenceNumber = ''
  }
}

onMounted(async () => {
  // Fetch farmers list for admin to select from
  try {
    await farmerStore.getAllFarmers()
    availableFarmers.value = farmerStore.farmers
  } catch (error) {
    console.error('Failed to load farmers:', error)
    // Fallback mock data
    availableFarmers.value = [
      { id: 1, full_name: 'Juan Dela Cruz', reference_number: 'FARM-001' },
      { id: 2, full_name: 'Maria Santos', reference_number: 'FARM-002' },
      { id: 3, full_name: 'Pedro Reyes', reference_number: 'FARM-003' }
    ]
  }
})
</script>

<style scoped>
.seed-distribution-container {
  min-height: calc(100vh - 70px);
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: #f9fafb;
  font-family: 'Open Sans', sans-serif;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.header-content {
  flex: 1;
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

.new-distribution-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
}

.new-distribution-btn:hover {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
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

.farmer-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.farmer-icon {
  font-size: 20px;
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

.status-badge.in-progress {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.completed {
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

.action-btn.approve {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.action-btn.approve:hover {
  background: linear-gradient(135deg, #059669, #047857);
}

.action-btn.reject {
  background: #fee2e2;
  color: #dc2626;
}

.action-btn.reject:hover {
  background: #fecaca;
}

.action-btn.view {
  background: #f3f4f6;
  color: #6b7280;
}

.action-btn.view:hover {
  background: #e5e7eb;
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
  margin-bottom: 24px;
}

.empty-action-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
}

.empty-action-btn:hover {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-2px);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0;
  font-family: 'Poppins', sans-serif;
}

.modal-close {
  width: 36px;
  height: 36px;
  border: none;
  background: #f3f4f6;
  border-radius: 8px;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close:hover {
  background: #e5e7eb;
}

.modal-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 8px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
  box-sizing: border-box;
  font-family: inherit;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.farmer-select {
  font-size: 14px;
}

.selected-farmer-info {
  margin-top: 8px;
  padding: 8px 12px;
  background: #d1fae5;
  border-radius: 8px;
  font-size: 13px;
  color: #059669;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.info-icon {
  font-size: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.btn-cancel,
.btn-save {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 44px;
}

.btn-cancel {
  background: #f3f4f6;
  color: #6b7280;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-save {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.btn-save:hover {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-1px);
}

/* Responsive */
@media (max-width: 768px) {
  .seed-distribution-container {
    padding: 16px;
  }

  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>

