<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">💰 Loans</h1>
      <p class="page-subtitle">Apply for agricultural loans and manage your loan applications</p>
    </div>

    <div class="content-grid">
      <!-- Loan Application Form -->
      <div class="card">
        <h2 class="card-title">Apply for Loan</h2>
        <form @submit.prevent="submitLoanApplication" class="loan-form">
          <div class="form-group">
            <label>Loan Amount</label>
            <input
              type="number"
              v-model="loanForm.amount"
              placeholder="Enter amount"
              required
              min="1000"
              step="1000"
            />
          </div>
          <div class="form-group">
            <label>Purpose</label>
            <select v-model="loanForm.purpose" required>
              <option value="">Select purpose</option>
              <option value="seeds">Seeds Purchase</option>
              <option value="equipment">Equipment Purchase</option>
              <option value="fertilizer">Fertilizer & Chemicals</option>
              <option value="irrigation">Irrigation System</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group">
            <label>Repayment Period (months)</label>
            <select v-model="loanForm.period" required>
              <option value="6">6 months</option>
              <option value="12">12 months</option>
              <option value="18">18 months</option>
              <option value="24">24 months</option>
            </select>
          </div>
          <button type="submit" class="submit-btn">Submit Application</button>
        </form>
      </div>

      <!-- Active Loans -->
      <div class="card">
        <h2 class="card-title">Active Loans</h2>
        <div v-if="activeLoans.length === 0" class="empty-state">
          <p>No active loans</p>
        </div>
        <div v-else class="loans-list">
          <div
            v-for="loan in activeLoans"
            :key="loan.id"
            class="loan-item"
          >
            <div class="loan-info">
              <div class="loan-amount">P{{ loan.amount.toLocaleString() }}</div>
              <div class="loan-details">{{ loan.purpose }} • {{ loan.period }} months</div>
              <div class="loan-status" :class="loan.status">{{ loan.status }}</div>
            </div>
            <div class="loan-actions">
              <button class="action-btn" @click="viewLoanDetails(loan.id)">View</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Loan History -->
      <div class="card">
        <h2 class="card-title">Loan History</h2>
        <div v-if="loanHistory.length === 0" class="empty-state">
          <p>No loan history</p>
        </div>
        <div v-else class="history-list">
          <div
            v-for="loan in loanHistory"
            :key="loan.id"
            class="history-item"
          >
            <div class="history-info">
              <div class="history-amount">P{{ loan.amount.toLocaleString() }}</div>
              <div class="history-date">{{ formatDate(loan.date) }}</div>
            </div>
            <div class="history-status" :class="loan.status">{{ loan.status }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const loanForm = ref({
  amount: '',
  purpose: '',
  period: '12'
})

const activeLoans = ref([
  {
    id: 1,
    amount: 50000,
    purpose: 'Seeds Purchase',
    period: 12,
    status: 'approved'
  }
])

const loanHistory = ref([
  {
    id: 1,
    amount: 30000,
    date: new Date('2024-01-15'),
    status: 'completed'
  }
])

const submitLoanApplication = () => {
  alert('Loan application submitted successfully!')
  loanForm.value = {
    amount: '',
    purpose: '',
    period: '12'
  }
}

const viewLoanDetails = (id) => {
  alert(`Viewing loan details for loan #${id}`)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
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
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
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

.loan-form {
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
.form-group select {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus {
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

.empty-state {
  text-align: center;
  padding: 40px;
  color: #6b7280;
}

.loans-list,
.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.loan-item,
.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.loan-info,
.history-info {
  flex: 1;
}

.loan-amount,
.history-amount {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}

.loan-details,
.history-date {
  font-size: 13px;
  color: #6b7280;
}

.loan-status,
.history-status {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 4px;
  text-transform: capitalize;
}

.loan-status.approved,
.history-status.completed {
  background: #d1fae5;
  color: #059669;
}

.action-btn {
  padding: 8px 16px;
  background: #166534;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.action-btn:hover {
  background: #15803d;
}
</style>
