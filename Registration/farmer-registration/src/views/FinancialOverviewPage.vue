<template>
  <div class="financial-overview-container">
    <!-- Header -->
    <div class="page-header">
      <div class="page-header-left">
        <h1 class="page-title">
          <span class="title-icon">💰</span>
          Financial Overview
        </h1>
        <p class="page-subtitle">System-wide financial metrics, income, expenses, and savings breakdown</p>
      </div>
      <div class="header-actions">
        <button class="export-btn" @click="exportReport('csv')">📥 Export CSV</button>
        <button class="export-btn" @click="exportReport('pdf')">📄 Export PDF</button>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <div class="stat-label">Total Income</div>
          <div class="stat-value income">{{ formatCurrency(totalIncome) }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💸</div>
        <div class="stat-info">
          <div class="stat-label">Total Expenses</div>
          <div class="stat-value expense">{{ formatCurrency(totalExpenses) }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💵</div>
        <div class="stat-info">
          <div class="stat-label">Net Savings</div>
          <div class="stat-value savings">{{ formatCurrency(netSavings) }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-info">
          <div class="stat-label">Active Loans</div>
          <div class="stat-value">{{ activeLoans }}</div>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div class="charts-section">
      <div class="chart-card">
        <h3 class="chart-title">Financial Breakdown</h3>
        <!-- Perfect-circle wrapper to ensure exact donut shape -->
        <div class="donut-wrap">
          <DonutChart
            :income="totalIncome"
            :expenses="totalExpenses"
            :savings="netSavings"
            :size="chartSize"
          />
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="financial-table-section">
      <div class="table-header">
        <h3 class="section-title">Financial Summary by Category</h3>
        <div class="table-actions">
          <label class="filter-label">Sort by:</label>
          <select v-model="sortKey" class="sort-select">
            <option value="">None</option>
            <option value="category">Category</option>
            <option value="income">Income</option>
            <option value="expenses">Expenses</option>
            <option value="net">Net</option>
          </select>
          <button class="sort-dir-btn" @click="toggleSortDir" :disabled="!sortKey">
            {{ sortAsc ? '⬆️ Asc' : '⬇️ Desc' }}
          </button>
        </div>
      </div>

      <table class="financial-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Income</th>
            <th>Expenses</th>
            <th>Net</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in sortedSummary" :key="item.category">
            <td>{{ item.category }}</td>
            <td class="income">{{ formatCurrency(item.income) }}</td>
            <td class="expense">{{ formatCurrency(item.expenses) }}</td>
            <td :class="item.net >= 0 ? 'positive' : 'negative'">
              {{ formatCurrency(item.net) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import DonutChart from '../components/DonutChart.vue'

const totalIncome = ref(5000000)
const totalExpenses = ref(2000000)
const activeLoans = ref(45)

// Keep chart size fixed to avoid distortion
const chartSize = ref(260)

const netSavings = computed(() => totalIncome.value - totalExpenses.value)

const financialSummary = ref([
  { category: 'Crop Sales', income: 3000000, expenses: 800000, net: 2200000 },
  { category: 'Livestock', income: 1500000, expenses: 600000, net: 900000 },
  { category: 'Services', income: 500000, expenses: 200000, net: 300000 },
  { category: 'Other', income: 0, expenses: 400000, net: -400000 }
])

// Sort controls
const sortKey = ref('')
const sortAsc = ref(true)

const sortedSummary = computed(() => {
  const items = [...financialSummary.value]
  if (!sortKey.value) return items
  return items.sort((a, b) => {
    const A = a[sortKey.value]
    const B = b[sortKey.value]
    // Category sort should be alphabetic
    if (sortKey.value === 'category') {
      return sortAsc.value
        ? String(A).localeCompare(String(B))
        : String(B).localeCompare(String(A))
    }
    // Numeric sort for income/expenses/net
    return sortAsc.value ? A - B : B - A
  })
})

const toggleSortDir = () => {
  if (!sortKey.value) return
  sortAsc.value = !sortAsc.value
}

const formatCurrency = (amount) => {
  const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: amount >= 1000000 ? 1 : 0,
    notation: amount >= 1000000 ? 'compact' : 'standard'
  })
  return formatter.format(amount)
}

// Optional: lock in exact donut circle on mount by ensuring container width = height
onMounted(() => {
  // No logic needed if CSS maintains aspect-ratio; this is just a hook if you want dynamic checks later.
})
</script>

<style scoped>
/* Container and base layout */
.financial-overview-container {
  min-height: calc(100vh - 70px);
  padding: 20px;
  max-width: 1280px;
  margin: 0 auto;
  background: #f9fafb;
  font-family: 'Open Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Header */
.page-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px;
  align-items: end;
  margin-bottom: 20px;
}

.page-header-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.page-title {
  font-size: 28px;
  line-height: 1.2;
  font-weight: 800;
  color: #111827;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: 'Poppins', sans-serif;
}

.title-icon {
  font-size: 30px;
}

.page-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.export-btn {
  padding: 10px 16px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  min-height: 40px;
  box-shadow: 0 2px 6px rgba(16, 185, 129, 0.25);
}

.export-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(16, 185, 129, 0.35);
}

/* Stats grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(220px, 1fr));
  }
}
@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}

.stat-card {
  background: white;
  border-radius: 14px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
}

.stat-icon {
  font-size: 34px;
  width: 56px;
  height: 56px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border-radius: 12px;
  flex: 0 0 56px;
}

.stat-info {
  display: grid;
  grid-template-rows: auto auto;
  gap: 6px;
  flex: 1;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
}

.stat-value {
  font-size: 24px;
  font-weight: 800;
  font-family: 'Poppins', sans-serif;
  letter-spacing: -0.2px;
}

.stat-value.income { color: #10b981; }
.stat-value.expense { color: #ef4444; }
.stat-value.savings { color: #3b82f6; }

/* Charts section */
.charts-section {
  background: white;
  border-radius: 14px;
  padding: 18px;
  margin-bottom: 18px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
}

.chart-title {
  font-size: 18px;
  font-weight: 800;
  margin: 0 0 14px 0;
  color: #111827;
}

/* Ensures exact circle: the wrapper locks aspect ratio and prevents stretching */
.donut-wrap {
  width: 100%;
  max-width: 360px;         /* optional cap */
  margin: 0 auto;
  aspect-ratio: 1 / 1;      /* guarantees 1:1 box */
  display: grid;
  place-items: center;      /* center the chart */
  /* Prevent child from stretching oddly */
}
.donut-wrap > * {
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  /* If DonutChart uses SVG, this keeps perfect circle when parent changes */
}

/* Table section */
.financial-table-section {
  background: white;
  border-radius: 14px;
  padding: 18px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.section-title {
  font-size: 18px;
  font-weight: 800;
  color: #111827;
  margin: 0;
}

.table-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 12px;
  color: #6b7280;
}

.sort-select {
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  font-size: 13px;
  color: #374151;
}

.sort-dir-btn {
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
}
.sort-dir-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.financial-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed; /* keeps columns balanced */
}

.financial-table th,
.financial-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #f3f4f6;
}

.financial-table th {
  background: #f9fafb;
  font-weight: 700;
  font-size: 12.5px;
  color: #6b7280;
  border-bottom: 2px solid #e5e7eb;
}

.financial-table td {
  font-size: 13.5px;
  color: #111827;
}

.financial-table td.income {
  color: #10b981;
  font-weight: 700;
}

.financial-table td.expense {
  color: #ef4444;
  font-weight: 700;
}

.financial-table td.positive {
  color: #10b981;
  font-weight: 700;
}

.financial-table td.negative {
  color: #ef4444;
  font-weight: 700;
}
</style>
