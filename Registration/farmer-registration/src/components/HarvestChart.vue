<template>
  <div class="chart-card">
    <h3>📊 Harvest Profitability Forecast (2026–2030)</h3>
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { Chart, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const props = defineProps({
  crop: String,
  yieldData: Array, // [{ year: 2026, yield: 480 }, ...]
  threshold: Number
})

const chartCanvas = ref(null)
let chartInstance = null

const renderChart = () => {
  if (chartInstance) chartInstance.destroy()

  const labels = props.yieldData.map(item => item.year)
  const data = props.yieldData.map(item => item.yield)
  const bgColors = props.yieldData.map(item =>
    item.yield >= props.threshold ? '#10b981' : '#ef4444'
  )

  chartInstance = new Chart(chartCanvas.value, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: `${props.crop.replace('_', ' ')} Yield (kg/ha)`,
        data,
        backgroundColor: bgColors
      }]
    },
    options: {
      responsive: true,
      plugins: {
        tooltip: {
          callbacks: {
            label: ctx => {
              const yieldVal = ctx.raw
              const status = yieldVal >= props.threshold ? 'Profitable' : 'Not Profitable'
              return `${yieldVal} kg/ha – ${status}`
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Yield (kg/ha)' }
        }
      }
    }
  })
}

onMounted(renderChart)
watch(() => props.yieldData, renderChart)
</script>

<style scoped>
.chart-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  margin-top: 32px;
}
</style>
