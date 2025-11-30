<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">🔗 Market Link</h1>
      <p class="page-subtitle">Connect with buyers and explore market opportunities for your produce</p>
    </div>

    <div class="content-grid">
      <!-- Market Opportunities -->
      <div class="card">
        <h2 class="card-title">Available Opportunities</h2>
        <div class="opportunities-list">
          <div
            v-for="opportunity in opportunities"
            :key="opportunity.id"
            class="opportunity-item"
          >
            <div class="opportunity-header">
              <div class="opportunity-buyer">{{ opportunity.buyer }}</div>
              <div class="opportunity-status" :class="opportunity.status">{{ opportunity.status }}</div>
            </div>
            <div class="opportunity-details">
              <div class="detail-row">
                <span class="detail-label">Product:</span>
                <span class="detail-value">{{ opportunity.product }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Quantity:</span>
                <span class="detail-value">{{ opportunity.quantity }} kg</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Price:</span>
                <span class="detail-value price">P{{ opportunity.price }}/kg</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Deadline:</span>
                <span class="detail-value">{{ formatDate(opportunity.deadline) }}</span>
              </div>
            </div>
            <button class="apply-btn" @click="applyOpportunity(opportunity.id)">
              Apply Now
            </button>
          </div>
        </div>
      </div>

      <!-- My Applications -->
      <div class="card">
        <h2 class="card-title">My Applications</h2>
        <div v-if="myApplications.length === 0" class="empty-state">
          <p>No applications yet</p>
        </div>
        <div v-else class="applications-list">
          <div
            v-for="application in myApplications"
            :key="application.id"
            class="application-item"
          >
            <div class="application-info">
              <div class="application-product">{{ application.product }}</div>
              <div class="application-buyer">{{ application.buyer }}</div>
              <div class="application-date">Applied: {{ formatDate(application.date) }}</div>
            </div>
            <div class="application-status" :class="application.status">
              {{ application.status }}
            </div>
          </div>
        </div>
      </div>

      <!-- Post Your Produce -->
      <div class="card">
        <h2 class="card-title">Post Your Produce</h2>
        <form @submit.prevent="postProduce" class="post-form">
          <div class="form-group">
            <label>Product Type</label>
            <select v-model="produceForm.product" required>
              <option value="">Select product</option>
              <option value="rice">Rice</option>
              <option value="corn">Corn</option>
              <option value="vegetables">Vegetables</option>
              <option value="fruits">Fruits</option>
            </select>
          </div>
          <div class="form-group">
            <label>Quantity (kg)</label>
            <input
              type="number"
              v-model="produceForm.quantity"
              placeholder="Enter quantity"
              required
              min="1"
            />
          </div>
          <div class="form-group">
            <label>Price per kg</label>
            <input
              type="number"
              v-model="produceForm.price"
              placeholder="Enter price"
              required
              min="1"
              step="0.01"
            />
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea
              v-model="produceForm.description"
              placeholder="Describe your produce"
              rows="3"
            ></textarea>
          </div>
          <button type="submit" class="submit-btn">Post Produce</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const produceForm = ref({
  product: '',
  quantity: '',
  price: '',
  description: ''
})

const opportunities = ref([
  {
    id: 1,
    buyer: 'ABC Trading Co.',
    product: 'Rice (IR-64)',
    quantity: 1000,
    price: 25.50,
    deadline: new Date('2024-12-20'),
    status: 'active'
  },
  {
    id: 2,
    buyer: 'Fresh Market Inc.',
    product: 'Corn',
    quantity: 500,
    price: 20.00,
    deadline: new Date('2024-12-18'),
    status: 'active'
  }
])

const myApplications = ref([
  {
    id: 1,
    product: 'Rice (IR-64)',
    buyer: 'ABC Trading Co.',
    date: new Date('2024-12-05'),
    status: 'pending'
  }
])

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const applyOpportunity = (id) => {
  alert(`Applying for opportunity #${id}`)
}

const postProduce = () => {
  alert('Produce posted successfully!')
  produceForm.value = {
    product: '',
    quantity: '',
    price: '',
    description: ''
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

.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.card-title {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 20px;
}

.opportunities-list,
.applications-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.opportunity-item,
.application-item {
  padding: 20px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.opportunity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.opportunity-buyer {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
}

.opportunity-status {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.opportunity-status.active {
  background: #d1fae5;
  color: #059669;
}

.opportunity-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.detail-label {
  color: #6b7280;
}

.detail-value {
  color: #111827;
  font-weight: 500;
}

.detail-value.price {
  color: #166534;
  font-weight: 700;
}

.apply-btn {
  width: 100%;
  padding: 10px;
  background: #166534;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.apply-btn:hover {
  background: #15803d;
}

.application-info {
  flex: 1;
}

.application-product {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.application-buyer {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 4px;
}

.application-date {
  font-size: 12px;
  color: #9ca3af;
}

.application-status {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.application-status.pending {
  background: #fef3c7;
  color: #d97706;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #6b7280;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
  font-family: inherit;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.1);
}

.submit-btn {
  padding: 12px;
  background: #166534;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.submit-btn:hover {
  background: #15803d;
}
</style>
