<template>
  <div class="min-h-screen bg-gray-50 p-4 lg:p-6">
    <DashboardHeader :user="authStore.currentUser" />

    <div class="max-w-7xl mx-auto">
      <!-- Page Header -->
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">⚙️ Settings</h1>
        <p class="text-gray-600">Update your profile, farm details, and notification preferences</p>
      </div>

      <div class="grid md:grid-cols-2 gap-6">
        <!-- Profile Settings -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">👤 Profile Information</h3>
          <form @submit.prevent="saveProfile" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold mb-1 text-gray-700">Full Name</label>
              <input
                type="text"
                v-model="profile.full_name"
                class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-semibold mb-1 text-gray-700">Reference Number</label>
              <input
                type="text"
                v-model="profile.reference_number"
                disabled
                class="w-full px-4 py-2 border rounded-lg bg-gray-100"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold mb-1 text-gray-700">Address</label>
              <input
                type="text"
                v-model="profile.address"
                class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <button
              type="submit"
              class="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
              :disabled="saving"
            >
              <span v-if="saving">Saving...</span>
              <span v-else>Save Changes</span>
            </button>
            <p v-if="message" class="text-sm mt-2" :class="messageType">{{ message }}</p>
          </form>
        </div>

        <!-- Notification Settings -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">🔔 Notifications</h3>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium text-gray-800">Email Notifications</div>
                <div class="text-sm text-gray-600">Receive updates via email</div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" class="sr-only peer" v-model="notifications.email" />
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium text-gray-800">SMS Notifications</div>
                <div class="text-sm text-gray-600">Receive important alerts via SMS</div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" class="sr-only peer" v-model="notifications.sms" />
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium text-gray-800">Weather Alerts</div>
                <div class="text-sm text-gray-600">Get notified about weather changes</div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" class="sr-only peer" v-model="notifications.weather" />
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DashboardHeader from '../components/DashboardHeader.vue'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

// Profile state
const profile = ref({
  full_name: authStore.currentUser?.full_name || '',
  reference_number: authStore.currentUser?.reference_number || '',
  address: authStore.currentUser?.address || ''
})

const saving = ref(false)
const message = ref('')
const messageType = ref('')

// Notifications state
const notifications = ref({
  email: true,
  sms: false,
  weather: true
})

const saveProfile = async () => {
  saving.value = true
  message.value = ''
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    authStore.currentUser = { ...authStore.currentUser, ...profile.value }
    message.value = 'Profile updated successfully!'
    messageType.value = 'text-green-600'
  } catch (error) {
    message.value = 'Failed to update profile.'
    messageType.value = 'text-red-600'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (!authStore.currentUser) {
    router.push('/login')
  }
})
</script>

<style scoped>
@media (max-width: 768px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
