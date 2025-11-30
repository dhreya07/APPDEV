<template>
  <div 
    @click="openPractice"
    class="bg-white rounded-xl shadow-md border border-green-200 p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group"
  >
    <!-- Header with Tags -->
    <div class="flex items-start justify-between mb-3">
      <div class="flex flex-wrap gap-2">
        <span 
          v-for="tag in practice.tags" 
          :key="tag"
          class="px-3 py-1 text-xs font-semibold rounded-full"
          :class="getTagColor(tag)"
        >
          {{ tag }}
        </span>
      </div>
      <button
        @click.stop="toggleSaved"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        :title="isSaved ? 'Remove from saved' : 'Save practice'"
      >
        <span :class="isSaved ? 'text-yellow-500' : 'text-gray-400'" class="text-xl">
          {{ isSaved ? '⭐' : '☆' }}
        </span>
      </button>
    </div>

    <!-- Title -->
    <h3 class="text-lg font-bold text-gray-800 mb-2 group-hover:text-green-700 transition-colors">
      {{ practice.title }}
    </h3>

    <!-- Description -->
    <p class="text-sm text-gray-600 mb-4 line-clamp-2">
      {{ practice.description }}
    </p>

    <!-- Footer with Icon and Arrow -->
    <div class="flex items-center justify-between pt-4 border-t border-gray-100">
      <div class="flex items-center gap-2 text-sm text-gray-500">
        <span class="text-xl">{{ practice.icon }}</span>
        <span>{{ practice.category }}</span>
      </div>
      <span class="text-green-600 font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
        Read More
        <span>→</span>
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  practice: {
    type: Object,
    required: true
  }
})

const router = useRouter()
const isSaved = ref(props.practice.saved || false)

onMounted(() => {
  // Load saved state from localStorage
  const saved = JSON.parse(localStorage.getItem('savedPractices') || '[]')
  isSaved.value = saved.includes(props.practice.id)
})

const getTagColor = (tag) => {
  const colors = {
    'Soil': 'bg-amber-100 text-amber-700',
    'Fertilizer': 'bg-green-100 text-green-700',
    'Irrigation': 'bg-blue-100 text-blue-700',
    'Pest Management': 'bg-red-100 text-red-700',
    'Water Management': 'bg-cyan-100 text-cyan-700',
    'Organic': 'bg-lime-100 text-lime-700',
    'Sustainable': 'bg-emerald-100 text-emerald-700'
  }
  return colors[tag] || 'bg-gray-100 text-gray-700'
}

const openPractice = () => {
  // Navigate to detailed view or open modal
  router.push(`/best-practices/${props.practice.id}`)
  // Or emit event to open modal: emit('open', props.practice)
}

const toggleSaved = () => {
  isSaved.value = !isSaved.value
  // Save to localStorage or API
  const saved = JSON.parse(localStorage.getItem('savedPractices') || '[]')
  if (isSaved.value) {
    if (!saved.includes(props.practice.id)) {
      saved.push(props.practice.id)
    }
  } else {
    const index = saved.indexOf(props.practice.id)
    if (index > -1) {
      saved.splice(index, 1)
    }
  }
  localStorage.setItem('savedPractices', JSON.stringify(saved))
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>

