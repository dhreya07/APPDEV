<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <h2 class="text-2xl font-bold text-gray-800 mb-4">👨‍🌾 Registered Farmers</h2>
    <div v-if="loading" class="text-center py-8 text-gray-500">
      Loading farmers...
    </div>
    <div v-else-if="error" class="text-center py-8 text-red-500">
      Error: {{ error }}
    </div>
    <div v-else-if="farmers.length === 0" class="text-center py-8 text-gray-500">
      No farmers registered yet.
    </div>
    <div v-else class="overflow-x-auto">
      <table class="w-full border-collapse">
        <thead>
          <tr class="bg-green-50">
            <th class="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Reference #</th>
            <th class="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Full Name</th>
            <th class="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Date of Birth</th>
            <th class="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Address</th>
            <th class="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Phone</th>
            <th class="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Registered</th>
            <th class="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="farmer in farmers" :key="farmer.id" class="hover:bg-gray-50 transition-colors">
            <td class="border border-gray-300 px-4 py-3">{{ farmer.reference_number }}</td>
            <td class="border border-gray-300 px-4 py-3 font-medium">{{ farmer.full_name }}</td>
            <td class="border border-gray-300 px-4 py-3">{{ formatDate(farmer.date_of_birth) }}</td>
            <td class="border border-gray-300 px-4 py-3">{{ farmer.address }}</td>
            <td class="border border-gray-300 px-4 py-3">{{ farmer.phone_number }}</td>
            <td class="border border-gray-300 px-4 py-3">{{ formatDate(farmer.registered_on) }}</td>
            <td class="border border-gray-300 px-4 py-3">
              <button @click="viewFarmer(farmer)" class="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition text-sm mr-2">
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useFarmerStore } from '../stores/farmerStore'

const farmerStore = useFarmerStore()
const farmers = ref([])
const loading = ref(false)
const error = ref(null)

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const viewFarmer = (farmer) => {
  alert(`Viewing farmer: ${farmer.full_name}\nReference: ${farmer.reference_number}`)
}

onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    const data = await farmerStore.getAllFarmers()
    farmers.value = data
  } catch (err) {
    error.value = err.message || 'Failed to load farmers'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
}
</style>
