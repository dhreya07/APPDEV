<template>
  <div class="min-h-screen bg-gradient-to-br from-green-50 to-lime-50 p-4 lg:p-6 font-sans">
    
    <!-- Dashboard Header -->
    <DashboardHeader :user="authStore.currentUser" />

    <div class="max-w-7xl mx-auto">
      <!-- Page Title -->
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 class="text-3xl font-bold text-green-800 flex items-center gap-3">
          <span class="text-4xl">📋</span>
          Records & History
        </h1>

        <!-- Filter Section -->
        <div class="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <input 
            type="text"
            v-model="searchQuery"
            placeholder="Search records..."
            class="border border-green-400 rounded-xl px-4 py-2 text-green-900 focus:ring-2 focus:ring-green-500 shadow-sm"
          />

          <input 
            type="date"
            v-model="filterDate"
            class="border border-green-400 rounded-xl px-4 py-2 text-green-900 focus:ring-2 focus:ring-green-500 shadow-sm"
          />
        </div>
      </div>

      <!-- Records Table -->
      <div class="overflow-x-auto bg-white rounded-xl shadow-md p-4 border border-green-200">
        <table class="min-w-full divide-y divide-green-200">
          <thead class="bg-green-100">
            <tr>
              <th class="px-4 py-2 text-left text-green-800 font-semibold">Date</th>
              <th class="px-4 py-2 text-left text-green-800 font-semibold">Type</th>
              <th class="px-4 py-2 text-left text-green-800 font-semibold">Amount</th>
              <th class="px-4 py-2 text-left text-green-800 font-semibold">Status</th>
              <th class="px-4 py-2 text-left text-green-800 font-semibold">Remarks</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-green-100">
            <tr v-for="record in filteredRecords" :key="record.id" class="hover:bg-green-50 transition">
              <td class="px-4 py-2">{{ record.date }}</td>
              <td class="px-4 py-2">{{ record.type }}</td>
              <td class="px-4 py-2">₱{{ formatCurrency(record.amount) }}</td>
              <td class="px-4 py-2">
                <span 
                  :class="statusBadge(record.status)"
                  class="px-3 py-1 rounded-full text-sm font-semibold"
                >
                  {{ record.status }}
                </span>
              </td>
              <td class="px-4 py-2">{{ record.remarks }}</td>
            </tr>
          </tbody>
        </table>

        <!-- No records message -->
        <div v-if="filteredRecords.length === 0" class="text-center text-green-600 py-6">
          No records found.
        </div>
      </div>

      <!-- Totals -->
      <div class="mt-6 bg-white/70 backdrop-blur-sm rounded-xl shadow-md p-4 border border-green-200 flex justify-end gap-6 text-green-800 font-semibold">
        <div>Total Paid: ₱{{ formatCurrency(totalPaid) }}</div>
        <div>Total Pending: ₱{{ formatCurrency(totalPending) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardHeader from '../components/DashboardHeader.vue'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

// Sample records (replace with API/store data)
const records = ref([
  { id: 1, date: '2025-11-01', type: 'Loan', amount: 5000, status: 'Paid', remarks: 'Rice loan' },
  { id: 2, date: '2025-11-05', type: 'Payment', amount: 2000, status: 'Pending', remarks: 'Fertilizer purchase' },
  { id: 3, date: '2025-11-10', type: 'Loan', amount: 8000, status: 'Overdue', remarks: 'Corn loan' },
  { id: 4, date: '2025-11-12', type: 'Payment', amount: 1500, status: 'Paid', remarks: 'Seed purchase' },
])

const searchQuery = ref('')
const filterDate = ref('')

// Computed filtered records
const filteredRecords = computed(() => {
  return records.value.filter(record => {
    const matchesQuery = record.type.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                         record.remarks.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesDate = !filterDate.value || record.date === filterDate.value
    return matchesQuery && matchesDate
  })
})

// Status badge classes
const statusBadge = (status) => {
  switch(status.toLowerCase()) {
    case 'paid': return 'bg-green-200 text-green-800'
    case 'pending': return 'bg-yellow-200 text-yellow-800'
    case 'overdue': return 'bg-red-200 text-red-800'
    default: return 'bg-gray-200 text-gray-800'
  }
}

// Totals
const totalPaid = computed(() => records.value.filter(r => r.status.toLowerCase() === 'paid').reduce((sum,r) => sum + r.amount, 0))
const totalPending = computed(() => records.value.filter(r => r.status.toLowerCase() === 'pending').reduce((sum,r) => sum + r.amount, 0))

const formatCurrency = (value) => new Intl.NumberFormat('en-PH').format(value)

// Redirect if not logged in
onMounted(() => {
  if (!authStore.currentUser) {
    router.push('/login')
  }
})
</script>

<style scoped>
/* Scrollbar for table */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: #e5e5e5;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb {
  background: #a3d49f;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #7cbf73;
}
</style>
