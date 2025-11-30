<template>
  <div class="inventory-container">
    <!-- Header -->
    <div class="inventory-header">
      <div class="header-content">
        <h1 class="page-title">
          <span class="title-icon">📦</span>
          Inventory Management
        </h1>
        <p class="page-subtitle">Track and manage your farm inventory in real-time</p>
      </div>
      <button class="add-item-btn" @click="showAddModal = true">
        <span>➕</span> Add Item
      </button>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-box">
        <div class="stat-icon">📦</div>
        <div class="stat-info">
          <div class="stat-value">{{ totalItems }}</div>
          <div class="stat-label">Total Items</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">⚠️</div>
        <div class="stat-info">
          <div class="stat-value">{{ lowStockItems }}</div>
          <div class="stat-label">Low Stock</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ inStockItems }}</div>
          <div class="stat-label">In Stock</div>
        </div>
      </div>
      <div class="stat-box">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <div class="stat-value">{{ formatCurrency(totalValue) }}</div>
          <div class="stat-label">Total Value</div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="filters-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search inventory items..."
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

    <!-- Inventory Table -->
    <div class="inventory-table-container">
      <table class="inventory-table">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Category</th>
            <th>Current Stock</th>
            <th>Unit</th>
            <th>Reorder Level</th>
            <th>Status</th>
            <th>Last Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in filteredItems"
            :key="item.id"
            :class="{ 'low-stock': item.status === 'low', 'out-of-stock': item.status === 'out' }"
          >
            <td>
              <div class="item-name-cell">
                <span class="item-icon">{{ item.icon }}</span>
                <span class="item-name">{{ item.name }}</span>
              </div>
            </td>
            <td>
              <span class="category-badge" :class="item.category.toLowerCase()">
                {{ item.category }}
              </span>
            </td>
            <td>
              <div class="stock-cell">
                <span class="stock-value">{{ item.currentStock }}</span>
                <div class="stock-bar">
                  <div
                    class="stock-fill"
                    :class="item.status"
                    :style="{ width: item.percentage + '%' }"
                  ></div>
                </div>
              </div>
            </td>
            <td>{{ item.unit }}</td>
            <td>{{ item.reorderLevel }}</td>
            <td>
              <span class="status-badge" :class="item.status">
                {{ item.status === 'low' ? 'Low Stock' : item.status === 'out' ? 'Out of Stock' : 'In Stock' }}
              </span>
            </td>
            <td>{{ formatDate(item.lastUpdated) }}</td>
            <td>
              <div class="action-buttons">
                <button class="action-btn edit" @click="editItem(item)" title="Edit">
                  ✏️
                </button>
                <button class="action-btn restock" @click="restockItem(item)" title="Restock">
                  📥
                </button>
                <button class="action-btn delete" @click="deleteItem(item.id)" title="Delete">
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="filteredItems.length === 0" class="empty-state">
        <div class="empty-icon">📦</div>
        <p class="empty-text">No inventory items found</p>
        <button class="empty-action-btn" @click="showAddModal = true">
          Add Your First Item
        </button>
      </div>
    </div>

    <!-- Add/Edit Item Modal -->
    <div v-if="showAddModal || showEditModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">
            {{ showEditModal ? 'Edit Item' : 'Add New Item' }}
          </h2>
          <button class="modal-close" @click="closeModal">✕</button>
        </div>
        <form @submit.prevent="saveItem" class="modal-form">
          <div class="form-group">
            <label>Item Name *</label>
            <input
              v-model="formData.name"
              type="text"
              required
              placeholder="e.g., Premium Rice Seeds"
            />
          </div>
          <div class="form-group">
            <label>Category *</label>
            <select v-model="formData.category" required>
              <option value="">Select category</option>
              <option value="Seeds">Seeds</option>
              <option value="Fertilizers">Fertilizers</option>
              <option value="Tools">Tools</option>
              <option value="Equipment">Equipment</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Current Stock *</label>
              <input
                v-model.number="formData.currentStock"
                type="number"
                required
                min="0"
                placeholder="0"
              />
            </div>
            <div class="form-group">
              <label>Unit *</label>
              <select v-model="formData.unit" required>
                <option value="kg">kg</option>
                <option value="bags">bags</option>
                <option value="pieces">pieces</option>
                <option value="liters">liters</option>
                <option value="boxes">boxes</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Reorder Level *</label>
            <input
              v-model.number="formData.reorderLevel"
              type="number"
              required
              min="0"
              placeholder="Minimum stock level"
            />
          </div>
          <div class="form-group">
            <label>Item Icon</label>
            <input
              v-model="formData.icon"
              type="text"
              placeholder="e.g., 🌾"
              maxlength="2"
            />
          </div>
          <div class="form-actions">
            <button type="button" class="btn-cancel" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-save">{{ showEditModal ? 'Update' : 'Add' }} Item</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Restock Modal -->
    <div v-if="showRestockModal" class="modal-overlay" @click="closeRestockModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">Restock Item</h2>
          <button class="modal-close" @click="closeRestockModal">✕</button>
        </div>
        <form @submit.prevent="confirmRestock" class="modal-form">
          <div class="restock-info">
            <div class="restock-item-name">
              <span>{{ selectedItem?.icon }}</span>
              <span>{{ selectedItem?.name }}</span>
            </div>
            <div class="restock-current">
              Current Stock: <strong>{{ selectedItem?.currentStock }} {{ selectedItem?.unit }}</strong>
            </div>
          </div>
          <div class="form-group">
            <label>Quantity to Add *</label>
            <input
              v-model.number="restockQuantity"
              type="number"
              required
              min="1"
              placeholder="Enter quantity"
            />
          </div>
          <div class="form-actions">
            <button type="button" class="btn-cancel" @click="closeRestockModal">Cancel</button>
            <button type="submit" class="btn-save">Confirm Restock</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()

// API base (adjust if your backend runs on another host/port)
const API_BASE = 'http://localhost:5000/api'

// State
const inventoryItems = ref([])
const isLoading = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)
const restockLoading = ref(false)
const errorMessage = ref('')

const searchQuery = ref('')
const selectedFilter = ref('all')
const showAddModal = ref(false)
const showEditModal = ref(false)
const showRestockModal = ref(false)
const selectedItem = ref(null)
const restockQuantity = ref(0)

const filters = [
  { label: 'All', value: 'all' },
  { label: 'In Stock', value: 'in' },
  { label: 'Low Stock', value: 'low' },
  { label: 'Out of Stock', value: 'out' }
]

const formData = ref({
  name: '',
  category: '',
  currentStock: 0,
  unit: 'kg',
  reorderLevel: 0,
  icon: '📦'
})

// Fetch inventory list
async function fetchInventory() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const res = await fetch(`${API_BASE}/inventory`)
    if (!res.ok) throw new Error(`Failed to fetch inventory: ${res.status}`)
    const data = await res.json()
    // backend returns { success: true, items: [...] }
    let rows = []
    if (Array.isArray(data)) rows = data
    else if (Array.isArray(data.items)) rows = data.items
    else if (Array.isArray(data.data)) rows = data.data
    else rows = []

    inventoryItems.value = rows.map(mapRowToItem)
  } catch (err) {
    console.error(err)
    errorMessage.value = err.message || 'Failed to load inventory'
  } finally {
    isLoading.value = false
  }
}

// Create or update item
async function saveItem() {
  isSaving.value = true
  errorMessage.value = ''
  try {
    const payload = {
      name: formData.value.name,
      category: formData.value.category,
      current_stock: Number(formData.value.currentStock),
      unit: formData.value.unit,
      reorder_level: Number(formData.value.reorderLevel),
      icon: formData.value.icon
    }

    let res
    if (selectedItem.value && selectedItem.value.id) {
      res = await fetch(`${API_BASE}/inventory/${selectedItem.value.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } else {
      res = await fetch(`${API_BASE}/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    }

    if (!res.ok) throw new Error(`Save failed: ${res.status}`)
    const saved = await res.json()
    // If backend returned the created/updated item, refresh or update locally
    if (saved && saved.item) {
      await fetchInventory()
    } else {
      // fallback: refresh entire list
      await fetchInventory()
    }
    showAddModal.value = false
    showEditModal.value = false
    selectedItem.value = null
  } catch (err) {
    console.error(err)
    errorMessage.value = err.message || 'Failed to save item'
  } finally {
    isSaving.value = false
  }
}

// Delete item (accepts item object or id) - optimistic UI
async function deleteItem(itemOrId) {
  const item = typeof itemOrId === 'object' ? itemOrId : inventoryItems.value.find(i => i.id === itemOrId)
  if (!item) return
  if (!confirm(`Delete ${item.name}?`)) return
  isDeleting.value = true
  const prev = inventoryItems.value.slice()
  try {
    // optimistic remove
    inventoryItems.value = inventoryItems.value.filter(i => i.id !== item.id)
    const res = await fetch(`${API_BASE}/inventory/${item.id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(`Delete failed: ${res.status}`)
  } catch (err) {
    console.error(err)
    inventoryItems.value = prev
    errorMessage.value = err.message || 'Failed to delete'
  } finally {
    isDeleting.value = false
  }
}

// Restock endpoint
async function confirmRestock() {
  if (!selectedItem.value) return
  restockLoading.value = true
  errorMessage.value = ''
  try {
    const res = await fetch(`${API_BASE}/inventory/${selectedItem.value.id}/restock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: Number(restockQuantity.value) })
    })
    if (!res.ok) throw new Error(`Restock failed: ${res.status}`)
    await fetchInventory()
    showRestockModal.value = false
    selectedItem.value = null
    restockQuantity.value = 0
  } catch (err) {
    console.error(err)
    errorMessage.value = err.message || 'Failed to restock'
  } finally {
    restockLoading.value = false
  }
}

onMounted(() => {
  fetchInventory()
})

// Computed
const totalItems = computed(() => inventoryItems.value.length)

const lowStockItems = computed(() => 
  inventoryItems.value.filter(item => item.status === 'low' || item.status === 'out').length
)

const inStockItems = computed(() => 
  inventoryItems.value.filter(item => item.status === 'in').length
)

const totalValue = computed(() => {
  // Simplified calculation - in real app, would use actual prices
  return inventoryItems.value.reduce((sum, item) => {
    return sum + (item.currentStock * 100) // Assuming 100 per unit
  }, 0)
})

  // Helpers
  function mapRowToItem(row) {
    return {
      id: row.id,
      name: row.name,
      category: row.category,
      currentStock: row.current_stock,
      unit: row.unit,
      reorderLevel: row.reorder_level,
      icon: row.icon || '📦',
      lastUpdated: row.last_updated ? new Date(row.last_updated) : null,
      // compute simple status
      status: row.current_stock <= 0 ? 'out' : (row.current_stock <= row.reorder_level ? 'low' : 'in'),
      percentage: row.reorder_level > 0 ? Math.min(100, Math.round((row.current_stock / (row.reorder_level * 2)) * 100)) : 100
    }
  }
const filteredItems = computed(() => {
  let filtered = inventoryItems.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    )
  }

  // Filter by status
  if (selectedFilter.value !== 'all') {
    filtered = filtered.filter(item => item.status === selectedFilter.value)
  }

  return filtered
})

// Methods
const formatCurrency = (amount) => {
  if (amount >= 1000000) {
    return `P ${(amount / 1000000).toFixed(1)}M`
  }
  if (amount >= 1000) {
    return `P ${(amount / 1000).toFixed(1)}K`
  }
  return `P ${amount.toLocaleString()}`
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const calculateStatus = (currentStock, reorderLevel) => {
  if (currentStock === 0) return 'out'
  if (currentStock <= reorderLevel) return 'low'
  return 'in'
}

const calculatePercentage = (currentStock, reorderLevel) => {
  const maxStock = reorderLevel * 3 // Assume max stock is 3x reorder level
  return Math.min((currentStock / maxStock) * 100, 100)
}

const closeModal = () => {
  showAddModal.value = false
  showEditModal.value = false
  resetForm()
}

const resetForm = () => {
  formData.value = {
    name: '',
    category: '',
    currentStock: 0,
    unit: 'kg',
    reorderLevel: 0,
    icon: '📦'
  }
  selectedItem.value = null
}

// UI helpers used by the template
const editItem = (item) => {
  selectedItem.value = item
  formData.value = {
    name: item.name,
    category: item.category,
    currentStock: item.currentStock,
    unit: item.unit,
    reorderLevel: item.reorderLevel,
    icon: item.icon
  }
  showEditModal.value = true
}

const restockItem = (item) => {
  selectedItem.value = item
  restockQuantity.value = 0
  showRestockModal.value = true
}

const closeRestockModal = () => {
  showRestockModal.value = false
  selectedItem.value = null
  restockQuantity.value = 0
}

// Note: actual restock persistence handled by async `confirmRestock()` defined earlier which calls the API
</script>

<style scoped>
.inventory-container {
  min-height: calc(100vh - 70px);
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: #f9fafb;
  font-family: 'Open Sans', sans-serif;
}

.inventory-header {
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

.add-item-btn {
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

.add-item-btn:hover {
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

/* Table */
.inventory-table-container {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
  overflow-x: auto;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
}

.inventory-table thead {
  background: #f9fafb;
}

.inventory-table th {
  padding: 16px;
  text-align: left;
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid #e5e7eb;
}

.inventory-table td {
  padding: 16px;
  border-bottom: 1px solid #f3f4f6;
}

.inventory-table tbody tr:hover {
  background: #f9fafb;
}

.inventory-table tbody tr.low-stock {
  background: #fef3c7;
}

.inventory-table tbody tr.out-of-stock {
  background: #fee2e2;
}

.item-name-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.item-icon {
  font-size: 24px;
}

.item-name {
  font-weight: 500;
  color: #111827;
}

.category-badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.category-badge.seeds {
  background: #d1fae5;
  color: #059669;
}

.category-badge.fertilizers {
  background: #dbeafe;
  color: #2563eb;
}

.category-badge.tools {
  background: #fed7aa;
  color: #ea580c;
}

.category-badge.equipment {
  background: #e9d5ff;
  color: #7c3aed;
}

.stock-cell {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stock-value {
  font-weight: 600;
  color: #111827;
}

.stock-bar {
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.stock-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.stock-fill.in {
  background: linear-gradient(90deg, #10b981, #059669);
}

.stock-fill.low {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stock-fill.out {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

.status-badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.in {
  background: #d1fae5;
  color: #059669;
}

.status-badge.low {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.out {
  background: #fee2e2;
  color: #dc2626;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: all 0.2s;
}

.action-btn.edit {
  background: #dbeafe;
  color: #2563eb;
}

.action-btn.edit:hover {
  background: #bfdbfe;
}

.action-btn.restock {
  background: #d1fae5;
  color: #059669;
}

.action-btn.restock:hover {
  background: #a7f3d0;
}

.action-btn.delete {
  background: #fee2e2;
  color: #dc2626;
}

.action-btn.delete:hover {
  background: #fecaca;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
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
.form-group select {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.restock-info {
  background: #f9fafb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.restock-item-name {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 8px;
}

.restock-current {
  font-size: 14px;
  color: #6b7280;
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
  .inventory-container {
    padding: 16px;
  }

  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }

  .inventory-table {
    font-size: 12px;
  }

  .inventory-table th,
  .inventory-table td {
    padding: 12px 8px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>

