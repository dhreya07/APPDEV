<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">📰 News</h1>
      <p class="page-subtitle">Stay updated with the latest agricultural news and updates</p>
    </div>

    <div class="news-grid">
      <div
        v-for="article in newsArticles"
        :key="article.id"
        class="news-card"
        @click="viewArticle(article.id)"
      >
        <div class="news-image" :style="{ backgroundImage: `url(${article.image})` }">
          <div class="news-category">{{ article.category }}</div>
        </div>
        <div class="news-content">
          <div class="news-date">{{ formatDate(article.date) }}</div>
          <h3 class="news-title">{{ article.title }}</h3>
          <p class="news-excerpt">{{ article.excerpt }}</p>
          <div class="news-footer">
            <span class="news-author">{{ article.author }}</span>
            <span class="read-more">Read more →</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const newsArticles = ref([
  {
    id: 1,
    title: 'New Rice Varieties Show 20% Higher Yield',
    excerpt: 'Agricultural researchers have developed new rice varieties that demonstrate significantly improved yields and disease resistance.',
    author: 'CALFFA Research Team',
    date: new Date('2024-12-10'),
    category: 'Research',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400'
  },
  {
    id: 2,
    title: 'Government Launches New Farming Subsidy Program',
    excerpt: 'The Department of Agriculture announces new subsidies for small-scale farmers to support sustainable farming practices.',
    author: 'Government News',
    date: new Date('2024-12-08'),
    category: 'Policy',
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400'
  },
  {
    id: 3,
    title: 'Organic Farming Techniques Workshop',
    excerpt: 'Learn sustainable organic farming methods in our upcoming workshop. Registration is now open for all CALFFA members.',
    author: 'CALFFA Events',
    date: new Date('2024-12-07'),
    category: 'Events',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400'
  },
  {
    id: 4,
    title: 'Market Prices Reach New Highs',
    excerpt: 'Rice and corn prices have reached record highs this season, providing excellent opportunities for farmers.',
    author: 'Market Update',
    date: new Date('2024-12-05'),
    category: 'Market',
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400'
  }
])

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const viewArticle = (id) => {
  alert(`Viewing article #${id}`)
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

.news-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.news-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.news-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.news-image {
  width: 100%;
  height: 200px;
  background-size: cover;
  background-position: center;
  position: relative;
}

.news-category {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  background: rgba(22, 101, 52, 0.9);
  color: white;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.news-content {
  padding: 20px;
}

.news-date {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.news-title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
  line-height: 1.4;
}

.news-excerpt {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 16px;
}

.news-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.news-author {
  font-size: 12px;
  color: #6b7280;
}

.read-more {
  font-size: 13px;
  font-weight: 600;
  color: #166534;
}
</style>
