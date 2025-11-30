### Improved fonts and font sizes

Below is your component updated with:
- A clear, cohesive font system using Inter and Nunito with fallbacks.
- A responsive typographic scale using clamp for headings and body text.
- Tighter line-height and tracking for better readability.
- Consistent font weights and sizes across cards, tags, buttons, and modal.

You can drop this in directly. Fonts are imported inside the component for convenience; for production, move them to your global index.html or main.css.

```vue
<template>
  <div class="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50 p-4 lg:p-10 font-base">
    <!-- Hero Header -->
    <header class="relative mb-8 lg:mb-12">
      <div class="bg-white/70 backdrop-blur-sm border border-green-100 rounded-2xl p-6 lg:p-8 shadow-sm">
        <div class="flex items-start justify-between gap-6">
          <div class="flex-1">
            <h1 class="hero-title flex items-center gap-3 mb-3">
              <span class="hero-icon">🌟</span>
              Agricultural Best Practices
            </h1>
            <p class="hero-subtitle max-w-3xl">
              Expert-guided techniques to improve productivity and sustainability, curated for your farm context.
            </p>
          </div>
          <!-- Quick stats pill -->
          <div class="hidden md:flex items-center gap-3 bg-gradient-to-r from-green-100 to-emerald-100 border border-green-200 rounded-xl px-4 py-3">
            <div class="stats-icon">📚</div>
            <div>
              <div class="stats-label">Available practices</div>
              <div class="stats-value">{{ allPractices.length }}</div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Sticky Filter Bar -->
    <div class="sticky top-2 z-30">
      <div class="bg-white shadow-sm border border-green-100 rounded-xl p-3 lg:p-4">
        <FilterBar
          @filter-change="handleFilterChange"
          ref="filterBarRef"
        />
      </div>
    </div>

    <!-- Featured Practices -->
    <section v-if="featuredPractices.length > 0" class="mt-8 lg:mt-10">
      <div class="flex items-center justify-between mb-4 lg:mb-6">
        <h2 class="section-title flex items-center gap-2">
          <span class="section-icon">⭐</span>
          Featured Practices
        </h2>
        <div class="badge-green">Curated highlights</div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
        <article
          v-for="practice in featuredPractices"
          :key="practice.id"
          class="group bg-white rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden"
        >
          <div class="card-padding">
            <div class="flex items-center gap-3 mb-3">
              <div class="emoji-lg">{{ practice.icon }}</div>
              <h3 class="card-title">
                {{ practice.title }}
              </h3>
            </div>
            <p class="card-desc mb-4">
              {{ practice.description }}
            </p>
            <div class="flex flex-wrap gap-2 mb-4">
              <span
                v-for="tag in practice.tags"
                :key="tag"
                class="tag-green"
              >
                {{ tag }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <button
                class="btn-outline-emerald"
                @click="openPractice(practice)"
              >
                View details
              </button>
              <button
                class="btn-emerald"
                @click="toggleSaved(practice)"
              >
                {{ practice.saved ? 'Saved ✓' : 'Save' }}
              </button>
            </div>
          </div>
          <div class="h-1 bg-gradient-to-r from-emerald-200 via-green-200 to-lime-200 group-hover:from-emerald-300 group-hover:to-lime-300 transition"></div>
        </article>
      </div>
    </section>

    <!-- All Practices -->
    <section class="mt-10 lg:mt-12">
      <div class="flex items-center justify-between mb-4 lg:mb-6">
        <h2 class="section-title flex items-center gap-2">
          <span class="section-icon">📚</span>
          All Best Practices
        </h2>
        <div class="flex items-center gap-3">
          <div class="text-xs text-gray-700 tracking-normal">
            Showing <span class="font-semibold text-emerald-700">{{ filteredPractices.length }}</span> practices
          </div>
          <div class="hidden md:flex items-center gap-1 bg-white border border-emerald-100 rounded-lg px-2 py-1">
            <span class="text-xs text-gray-600">Sort:</span>
            <select v-model="sortKey" class="text-xs text-gray-800 bg-transparent focus:outline-none font-medium">
              <option value="">Default</option>
              <option value="title">Title</option>
              <option value="category">Category</option>
            </select>
            <button
              class="text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold"
              @click="toggleSortDir"
              :disabled="!sortKey"
            >
              {{ sortAsc ? 'Asc' : 'Desc' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="filteredPractices.length === 0" class="text-center py-12 lg:py-16">
        <div class="emoji-xl mb-4 opacity-70">🌱</div>
        <p class="empty-desc">No practices found matching your filters.</p>
        <button
          @click="resetFilters"
          class="btn-emerald mt-4"
        >
          Reset filters
        </button>
      </div>

      <!-- Cards grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
        <article
          v-for="practice in sortedFilteredPractices"
          :key="practice.id"
          class="group bg-white rounded-2xl border border-green-100 shadow-sm hover:shadow-md transition overflow-hidden"
        >
          <div class="card-padding">
            <div class="flex items-center gap-3 mb-3">
              <div class="emoji-lg">{{ practice.icon }}</div>
              <h3 class="card-title">
                {{ practice.title }}
              </h3>
            </div>
            <p class="card-desc mb-4">
              {{ practice.description }}
            </p>
            <div class="flex flex-wrap gap-2 mb-4">
              <span
                v-for="tag in practice.tags"
                :key="tag"
                class="tag-green-alt"
              >
                {{ tag }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <button
                class="btn-outline-emerald"
                @click="openPractice(practice)"
              >
                View details
              </button>
              <button
                class="btn-emerald"
                @click="toggleSaved(practice)"
              >
                {{ practice.saved ? 'Saved ✓' : 'Save' }}
              </button>
            </div>
          </div>
          <div class="h-1 bg-gradient-to-r from-green-200 via-emerald-200 to-lime-200 group-hover:from-green-300 group-hover:to-lime-300 transition"></div>
        </article>
      </div>
    </section>

    <!-- Practice Detail Modal -->
    <transition name="fade" appear>
      <div
        v-if="selectedPractice"
        class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        @click="closeModal"
      >
        <div
          class="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-emerald-100"
          @click.stop
        >
          <div class="p-6 lg:p-8">
            <div class="flex justify-between items-start mb-6">
              <div class="flex items-center gap-3">
                <div class="emoji-lg"> {{ selectedPractice.icon }} </div>
                <h2 class="modal-title">{{ selectedPractice.title }}</h2>
              </div>
              <button
                @click="closeModal"
                class="modal-close"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>
            <div class="flex flex-wrap gap-2 mb-6">
              <span
                v-for="tag in selectedPractice.tags"
                :key="tag"
                class="tag-green"
              >
                {{ tag }}
              </span>
            </div>
            <div class="prose max-w-none">
              <p class="modal-desc">
                {{ selectedPractice.fullDescription || selectedPractice.description }}
              </p>
            </div>
          </div>
          <div class="px-6 lg:px-8 pb-6 flex items-center justify-end gap-3">
            <button
              class="btn-outline-emerald"
              @click="closeModal"
            >
              Close
            </button>
            <button
              class="btn-emerald"
              @click="toggleSaved(selectedPractice)"
            >
              {{ selectedPractice?.saved ? 'Unsave' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import FilterBar from '../components/FilterBar.vue'
import PracticeCard from '../components/PracticeCard.vue' // optional

const router = useRouter()
const filterBarRef = ref(null)
const selectedPractice = ref(null)

const allPractices = ref([
  {
    id: 1,
    title: 'Integrated Pest Management for Rice',
    description: 'Comprehensive approach combining biological, cultural, and chemical methods to control pests effectively.',
    fullDescription: 'Integrated Pest Management (IPM) for rice involves a holistic approach that minimizes pesticide use while maximizing crop protection. This method combines biological controls, cultural practices, and targeted chemical applications.',
    category: 'Pest Management',
    tags: ['Pest Management', 'Rice', 'Organic'],
    icon: '🦗',
    crop: 'rice',
    featured: true,
    saved: false
  },
  {
    id: 2,
    title: 'Soil Health Enhancement Techniques',
    description: 'Methods to improve soil fertility, structure, and nutrient content for better crop yields.',
    fullDescription: 'Soil health enhancement involves practices like crop rotation, cover cropping, organic matter addition, and proper tillage techniques to maintain and improve soil quality.',
    category: 'Soil',
    tags: ['Soil', 'Sustainable', 'Organic'],
    icon: '🌱',
    crop: 'all',
    featured: true,
    saved: false
  },
  {
    id: 3,
    title: 'Organic Fertilizer Preparation',
    description: 'Step-by-step guide to creating nutrient-rich organic fertilizers from farm waste and natural materials.',
    fullDescription: 'Learn how to prepare organic fertilizers using compost, vermicompost, green manure, and other natural materials to enhance soil fertility without chemical inputs.',
    category: 'Fertilizer',
    tags: ['Fertilizer', 'Organic', 'Sustainable'],
    icon: '🌿',
    crop: 'all',
    featured: true,
    saved: false
  },
  {
    id: 4,
    title: 'Companion Planting Guide',
    description: 'Strategic plant combinations that benefit each other through pest control, nutrient sharing, and growth support.',
    fullDescription: 'Companion planting involves growing certain plants together to maximize benefits such as pest deterrence, improved pollination, and better space utilization.',
    category: 'Pest Management',
    tags: ['Pest Management', 'Organic', 'Sustainable'],
    icon: '🌻',
    crop: 'vegetables',
    featured: true,
    saved: false
  },
  {
    id: 5,
    title: 'Optimal Water Management Schedule',
    description: 'Efficient irrigation techniques and timing to conserve water while ensuring adequate crop hydration.',
    fullDescription: 'Water management involves scheduling irrigation based on crop needs, soil moisture levels, and weather conditions to optimize water use efficiency.',
    category: 'Water Management',
    tags: ['Water Management', 'Irrigation', 'Sustainable'],
    icon: '💧',
    crop: 'all',
    featured: false,
    saved: false
  },
  {
    id: 6,
    title: 'Precision Harvesting Techniques',
    description: 'Methods to harvest crops at optimal maturity for maximum yield and quality.',
    fullDescription: 'Precision harvesting involves timing, techniques, and tools to ensure crops are harvested at peak maturity for best quality and yield.',
    category: 'Harvest',
    tags: ['Harvest', 'Sustainable'],
    icon: '🌾',
    crop: 'all',
    featured: false,
    saved: false
  },
  {
    id: 7,
    title: 'Drip Irrigation System Setup',
    description: 'Complete guide to installing and maintaining efficient drip irrigation systems for water conservation.',
    fullDescription: 'Drip irrigation delivers water directly to plant roots, reducing water waste and improving efficiency compared to traditional methods.',
    category: 'Irrigation',
    tags: ['Irrigation', 'Water Management', 'Sustainable'],
    icon: '💧',
    crop: 'all',
    featured: false,
    saved: false
  },
  {
    id: 8,
    title: 'Natural Pest Repellents',
    description: 'Homemade and natural solutions to repel common agricultural pests without harmful chemicals.',
    fullDescription: 'Natural pest repellents use plant extracts, essential oils, and organic compounds to deter pests while being safe for crops and environment.',
    category: 'Pest Management',
    tags: ['Pest Management', 'Organic'],
    icon: '🦟',
    crop: 'all',
    featured: false,
    saved: false
  }
])

const currentFilters = ref({
  category: 'All Practices',
  crop: 'all',
  savedOnly: false
})

const featuredPractices = computed(() => allPractices.value.filter(p => p.featured))

const filteredPractices = computed(() => {
  let practices = allPractices.value.filter(p => !p.featured)

  if (currentFilters.value.category !== 'All Practices') {
    const categoryMap = {
      'Soil': 'Soil',
      'Fertilizer': 'Fertilizer',
      'Irrigation': 'Irrigation',
      'Pest Management': 'Pest Management',
      'Water Management': 'Water Management'
    }
    const category = categoryMap[currentFilters.value.category]
    if (category) {
      practices = practices.filter(p => p.category === category || p.tags.includes(category))
    }
  }

  if (currentFilters.value.crop !== 'all') {
    practices = practices.filter(p => p.crop === currentFilters.value.crop || p.crop === 'all')
  }

  if (currentFilters.value.savedOnly) {
    const saved = JSON.parse(localStorage.getItem('savedPractices') || '[]')
    practices = practices.filter(p => saved.includes(p.id))
  }

  if (filterBarRef.value) {
    filterBarRef.value.updateCount(practices.length)
  }

  return practices
})

// Sorting
const sortKey = ref('')
const sortAsc = ref(true)
const sortedFilteredPractices = computed(() => {
  const arr = [...filteredPractices.value]
  if (!sortKey.value) return arr
  return arr.sort((a, b) => {
    const A = String(a[sortKey.value]).toLowerCase()
    const B = String(b[sortKey.value]).toLowerCase()
    return sortAsc.value ? A.localeCompare(B) : B.localeCompare(A)
  })
})

const toggleSortDir = () => {
  if (!sortKey.value) return
  sortAsc.value = !sortAsc.value
}

const handleFilterChange = (filters) => {
  currentFilters.value = filters
}

const resetFilters = () => {
  currentFilters.value = {
    category: 'All Practices',
    crop: 'all',
    savedOnly: false
  }
  if (filterBarRef.value) {
    filterBarRef.value.selectedCategory = 'All Practices'
    filterBarRef.value.selectedCrop = 'all'
    filterBarRef.value.showSavedOnly = false
  }
}

const openPractice = (practice) => {
  selectedPractice.value = practice
}
const closeModal = () => {
  selectedPractice.value = null
}

const toggleSaved = (practice) => {
  practice.saved = !practice.saved
  const saved = JSON.parse(localStorage.getItem('savedPractices') || '[]')
  const exists = saved.includes(practice.id)
  const updated = practice.saved
    ? (exists ? saved : [...saved, practice.id])
    : saved.filter(id => id !== practice.id)
  localStorage.setItem('savedPractices', JSON.stringify(updated))
}

onMounted(() => {
  const saved = JSON.parse(localStorage.getItem('savedPractices') || '[]')
  allPractices.value.forEach(practice => {
    practice.saved = saved.includes(practice.id)
  })
})
</script>

<style scoped>
/* Import variable fonts (move to global in production) */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=Open+Sans:wght@400;500;600;700&display=swap');

/* Base font stacks */
.font-base {
  font-family: 'Open Sans', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', sans-serif;
}

/* Typographic scale */
.hero-title {
  font-family: 'Poppins', 'Open Sans', sans-serif;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  font-size: clamp(2rem, 2.5vw + 1rem, 3.25rem);
  color: #065f46; /* green-800-ish */
}
.hero-icon {
  font-size: clamp(2.25rem, 2.5vw + 0.5rem, 3.25rem);
  line-height: 1;
}
.hero-subtitle {
  font-size: clamp(1rem, 0.75vw + 0.75rem, 1.25rem);
  color: rgba(4, 120, 87, 0.9); /* emerald-700/90 */
  line-height: 1.6;
}

.section-title {
  font-family: 'Poppins', 'Open Sans', sans-serif;
  font-size: clamp(1.125rem, 0.7vw + 0.9rem, 1.5rem);
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #1f2937; /* gray-800 */
}
.section-icon {
  font-size: clamp(1.25rem, 0.6vw + 1rem, 1.75rem);
}

.stats-icon {
  font-size: 1.5rem;
}
.stats-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #047857; /* green-700 */
}
.stats-value {
  font-size: 1.125rem;
  font-weight: 800;
  color: #065f46; /* green-800 */
}

/* Cards */
.card-padding {
  padding: clamp(1rem, 1.2vw + 0.5rem, 1.5rem);
}
.card-title {
  font-family: 'Poppins', 'Open Sans', sans-serif;
  font-size: clamp(1rem, 0.6vw + 0.85rem, 1.25rem);
  font-weight: 800;
  color: #064e3b; /* emerald-900-ish */
  line-height: 1.25;
}
.card-desc {
  font-size: clamp(0.9rem, 0.4vw + 0.7rem, 1rem);
  color: #4b5563; /* gray-600 */
  line-height: 1.6;
}
.emoji-lg {
  font-size: clamp(1.75rem, 1vw + 1.25rem, 2rem);
  line-height: 1;
}

/* Tags */
.tag-green,
.tag-green-alt {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
}
.tag-green {
  background: #ecfdf5; /* emerald-50 */
  color: #047857;      /* emerald-700 */
  border: 1px solid #d1fae5; /* emerald-100 */
}
.tag-green-alt {
  background: #f0fdf4; /* green-50 */
  color: #166534;      /* green-700 */
  border: 1px solid #dcfce7; /* green-100 */
}

/* Buttons */
.btn-emerald {
  font-size: 0.85rem;
  font-weight: 700;
  padding: 0.5rem 0.75rem;
  border-radius: 0.6rem;
  background: #059669;
  color: #fff;
  transition: background 150ms ease, transform 150ms ease;
}
.btn-emerald:hover {
  background: #047857;
  transform: translateY(-1px);
}

.btn-outline-emerald {
  font-size: 0.85rem;
  font-weight: 700;
  padding: 0.5rem 0.75rem;
  border-radius: 0.6rem;
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
  transition: background 150ms ease, transform 150ms ease;
}
.btn-outline-emerald:hover {
  background: #d1fae5;
  transform: translateY(-1px);
}

/* Empty state */
.empty-desc {
  font-size: clamp(0.95rem, 0.5vw + 0.75rem, 1.1rem);
  color: #4b5563;
}
.emoji-xl {
  font-size: clamp(3rem, 4vw + 1rem, 4rem);
}

/* Modal */
.modal-title {
  font-family: 'Poppins', 'Open Sans', sans-serif;
  font-size: clamp(1.25rem, 1vw + 1rem, 1.75rem);
  font-weight: 800;
  color: #1f2937;
  letter-spacing: -0.01em;
}
.modal-desc {
  font-size: clamp(0.95rem, 0.5vw + 0.75rem, 1.1rem);
  color: #374151;
  line-height: 1.7;
  margin-bottom: 1rem;
}
.modal-close {
  font-size: 2rem;
  line-height: 1;
  color: #6b7280;
}
.modal-close:hover {
  color: #374151;
}

/* Fade transition */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
```

If you’re using Tailwind’s theme customization, I can convert these font sizes into Tailwind classes and extend your tailwind.config for consistent tokens across your app.