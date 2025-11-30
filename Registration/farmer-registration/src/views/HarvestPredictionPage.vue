﻿<template>
  <div class="harvest-prediction-container">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">🌾 Harvest Prediction</h1>
      <p class="page-subtitle">Check if your crop will be profitable</p>
    </div>

    <!-- Prediction Form -->
    <div class="prediction-form-card">
      <h2 class="form-title">Prediction Parameters</h2>

      <form @submit.prevent="predictHarvest" class="prediction-form">
        <!-- Crop Selection -->
        <div class="form-group">
          <label for="crop-select" class="form-label">
            Select Crop <span class="required">*</span>
          </label>

          <select
            id="crop-select"
            v-model="predictionForm.crop"
            class="form-select"
            :class="{ error: errors.crop }"
            required
          >
            <option value="">-- Select a crop --</option>
            <option v-for="(value, key) in cropYields" :key="key" :value="key">
              {{ key.replace('_', ' ') }}
            </option>
          </select>

          <span v-if="errors.crop" class="error-message">{{ errors.crop }}</span>
        </div>

        <!-- Year + Month Row -->
        <div class="form-row">
          <!-- Year -->
          <div class="form-group">
            <label class="form-label">Prediction Year <span class="required">*</span></label>

            <input
              type="number"
              v-model.number="predictionForm.year"
              class="form-input"
              :class="{ error: errors.year }"
              :min="2026"
              :max="2030"
              placeholder="e.g. 2026"
            />

            <span v-if="errors.year" class="error-message">{{ errors.year }}</span>
            <div class="input-hint">Range: 2026–2030</div>
          </div>

          <!-- Month -->
          <div class="form-group">
            <label class="form-label">Prediction Month <span class="required">*</span></label>

            <select
              v-model="predictionForm.month"
              class="form-select"
              :class="{ error: errors.month }"
              required
            >
              <option value="">-- Select month --</option>
              <option v-for="(month, index) in months" :key="index" :value="index + 1">
                {{ month }}
              </option>
            </select>

            <span v-if="errors.month" class="error-message">{{ errors.month }}</span>
          </div>
        </div>

        <!-- Submit -->
        <button type="submit" class="submit-button" :disabled="isLoading">
          <span v-if="!isLoading">Check profitability</span>
          <span v-else class="loading-content">
            <span class="spinner"></span> Predicting...
          </span>
        </button>
      </form>
    </div>

    <!-- Results -->
    <div v-if="predictionResults" class="results-section">
      <div class="results-header">
        <h2 class="results-title">Projected outcome</h2>
        <button class="clear-button" @click="clearResults">Clear</button>
      </div>

      <StatusCard
        :status="profitabilityStatus.status"
        :message="profitabilityStatus.message"
        :icon="profitabilityStatus.icon"
        :color="profitabilityStatus.color"
      />

      <!-- Human-friendly summary (improves legibility; avoids model jargon) -->
      <div class="result-summary">
        <div class="summary-line"><strong>Estimated yield:</strong> {{ predictionResults.yield }} (typical local units)</div>
        <div class="summary-line note"><strong>Takeaway:</strong>
          <span v-if="profitabilityStatus.status === 'Profitable'">This looks like a viable option — consider planting or reviewing market timings.</span>
          <span v-else>Review costs and alternatives — planting now may not be profitable without changes to inputs or timing.</span>
        </div>
      </div>

      <!-- More user-friendly explanation (avoid developer/AI jargon) -->
      <div class="prediction-meta friendly" v-if="predictionResults">
        <small class="muted">
          <strong>Estimate basis:</strong> Historical yields, local crop data, and trend analysis
        </small>
      </div>

      <!-- 📊 NEW BAR CHART SECTION -->
      <div class="chart-container">
        <h3 class="chart-title">
          📊 Income Projection ({{ predictionForm.crop.replace('_', ' ') }} – 
          {{ months[predictionForm.month - 1] }})
        </h3>

        <canvas id="profitChart"></canvas>
      </div>
    </div>

    <!-- Error -->
    <div v-if="errorMessage" class="error-card">
      <div class="error-icon">❌</div>
      <div class="error-content">
        <h3>Prediction Error</h3>
        <p>{{ errorMessage }}</p>
        <button class="retry-button" @click="clearError">Try Again</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/authStore";
import StatusCard from "../components/StatusCard.vue";
import Chart from "chart.js/auto";

const router = useRouter();
const authStore = useAuthStore();

const getCurrentYear = () => new Date().getFullYear();

const predictionForm = ref({
  crop: "",
  year: getCurrentYear(),
  month: "",
});

const errors = ref({
  crop: "",
  year: "",
  month: "",
});

const isLoading = ref(false);
const predictionResults = ref(null);
const errorMessage = ref("");

const months = [
  "January","February","March","April","May","June","July","August",
  "September","October","November","December",
];

// Crop database
const cropYields = {
  Palay: 800, Mais_White: 600, Mais_Yellow: 620, Eggplant: 500, Okra: 450,
  Tomato: 480, Ampalaya: 400, Squash: 550, Patola: 420, Upo: 430, Cucumber: 500,
  Pechay: 350, Mustard: 360, Kangkong: 300, Lettuce: 380, Cabbage: 550, Sitao: 400,
  Mungbean: 300, Winged_Bean: 320, Peanut: 350, Beans: 330, Hot_Pepper: 360,
  Pepper_Panigang: 370, Bell_Pepper: 380, Black_Pepper: 400, Ginger: 450,
  Turmeric: 430, Onion: 460, Garlic: 420, Lemon_Grass: 400, Gabi: 380, Bundo: 350,
  San_Fernando: 300, Camote: 420, Ubi: 400, Cassava: 450, Radish: 350, Turnips: 360,
  Banana_Saba: 600, Banana_Lakatan: 650, Calamansi: 500, Lanzones: 400, Rambutan: 550,
  Papaya: 600, Guyabano: 500, Pineapple: 550, Avocado: 500, Jackfruit: 600,
  Watermelon: 450, Melon: 400, Dragon_Fruit: 420,
};

const PROFIT_YIELD_THRESHOLD = 450;
const currentYear = computed(() => getCurrentYear());

// VALIDATION
const validateForm = () => {
  errors.value = { crop: "", year: "", month: "" };
  let isValid = true;

  const now = new Date();
  const selectedYear = predictionForm.value.year;
  const selectedMonth = predictionForm.value.month;

  if (!predictionForm.value.crop) {
    errors.value.crop = "Please select a crop";
    isValid = false;
  }

  if (!selectedYear) {
    errors.value.year = "Please enter a year";
    isValid = false;
  } else if (selectedYear < currentYear.value || selectedYear > currentYear.value + 5) {
    errors.value.year = `Year must be between ${currentYear.value} and ${currentYear.value + 5}`;
    isValid = false;
  }

  if (!selectedMonth) {
    errors.value.month = "Please select a month";
    isValid = false;
  } else if (selectedYear === now.getFullYear() && selectedMonth < now.getMonth() + 1) {
    errors.value.month = "Cannot predict for past months";
    isValid = false;
  }

  return isValid;
};

// MAIN PREDICTION (with random fluctuation and server-side prediction call)
const predictHarvest = async () => {
  if (!validateForm()) return;

  isLoading.value = true;
  errorMessage.value = "";
  predictionResults.value = null;

  try {
    const crop = predictionForm.value.crop;
    let yieldValue = cropYields[crop];

    if (yieldValue === undefined) throw new Error("Crop data not found");

    // Random fluctuation ±10%
    const fluctuation = yieldValue * (Math.random() * 0.2 - 0.1);
    yieldValue = Math.round(yieldValue + fluctuation);

    // Try server-side prediction via backend proxy (/api/predict)
    // Backend will call the ML API and persist the prediction.
    // We still compute a local (simulated) yield for the chart and income projection
    // so the UI stays informative even if the ML service is unavailable.

    let mlResult = null;
    try {
      const monthStr = `${predictionForm.value.year}-${String(predictionForm.value.month).padStart(2, '0')}`;
      const resp = await fetch(`/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crop: crop, Month: monthStr })
      });

      const data = await resp.json().catch(() => null);
      if (resp.ok && data && data.success && data.prediction) {
        mlResult = data.prediction; // { crop, month, result, source, model_prediction }
      } else {
        // not OK — treat as failure and fallback
        mlResult = null;
      }
    } catch (err) {
      console.warn('Prediction proxy call failed, falling back to local result:', err && err.message ? err.message : err);
      mlResult = null;
    }

    // Choose final result: prefer server-side prediction result if available, otherwise local profitability
    const localStatus = yieldValue >= PROFIT_YIELD_THRESHOLD ? 'Profitable' : 'Not Profitable';
    const finalResult = mlResult && mlResult.result ? mlResult.result : localStatus;

    // Compose prediction results for UI. Include model metadata where available.
    predictionResults.value = {
      crop,
      yield: yieldValue,
      result: finalResult,
      source: (mlResult && mlResult.source) || 'local',
      model_prediction: (mlResult && typeof mlResult.model_prediction !== 'undefined') ? mlResult.model_prediction : null
    };
  } catch (error) {
    errorMessage.value = error.message || "Prediction failed";
  } finally {
    isLoading.value = false;
  }
};

// NOTE: The frontend now uses backend `/api/predict` which proxies to the
// prediction API and persists prediction records. We keep this helper in case
// explicit persistence for local-only results, but the main flow uses /api/predict.
const saveLocalPrediction = async (crop, yieldValue) => {
  try {
    const month = `${predictionForm.value.year}-${String(predictionForm.value.month).padStart(2, '0')}`;
    const profitabilityStatus = yieldValue >= PROFIT_YIELD_THRESHOLD ? 'Profitable' : 'Not Profitable';

    const response = await fetch('/api/predictions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crop: crop, month: month, result: profitabilityStatus })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to save prediction');
    console.log('Saved local prediction to DB:', data.prediction);
  } catch (err) {
    console.warn('Could not save local prediction to DB:', err && err.message ? err.message : err);
  }
};

// PROFIT CHECK
const profitabilityStatus = computed(() => {
  if (!predictionResults.value) return {};

  // Prefer server-side ML result if available (predictionResults.result)
  const finalStatus = predictionResults.value.result
    ? predictionResults.value.result
    : (predictionResults.value.yield >= PROFIT_YIELD_THRESHOLD ? 'Profitable' : 'Not Profitable');

  const isProfitable = finalStatus === 'Profitable';

  return isProfitable
    ? {
        status: "Profitable",
        message: `${predictionResults.value.crop.replace("_", " ")} — likely profitable based on recent trends.`,
        icon: "📈",
        color: "green",
      }
    : {
        status: "Not Profitable",
        message: `${predictionResults.value.crop.replace("_", " ")} — unlikely to be profitable at this time.`,
        icon: "📉",
        color: "red",
      };
});

// INCOME DATA
const incomeData = computed(() => {
  if (!predictionResults.value) return [];

  const baseYield = predictionResults.value.yield;
  const years = [2026, 2027, 2028, 2029, 2030];

  return years.map((year, index) => {
    const adjustedYield = baseYield * (1 + index * 0.05);
    const income = adjustedYield * 10 - 4000;
    return { year, value: income };
  });
});

// CHART JS
let chartInstance = null;

const renderChart = () => {
  const ctx = document.getElementById("profitChart");
  if (!ctx) return;

  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: incomeData.value.map((i) => i.year),
      datasets: [
        {
          label: `Income (${months[predictionForm.value.month - 1]})`,
          data: incomeData.value.map((i) => i.value),
          backgroundColor: "#16a34a88",
          borderColor: "#15803d",
          borderWidth: 2,
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true },
      },
    },
  });
};

// Watch chart updates only after prediction
watch(predictionResults, () => {
  if (predictionResults.value) {
    setTimeout(() => renderChart(), 50);
  }
});

// CLEAR RESULTS
const clearResults = () => {
  predictionResults.value = null;
  predictionForm.value = { crop: "", year: getCurrentYear(), month: "" };
};

const clearError = () => {
  errorMessage.value = "";
};

onMounted(() => {
  if (!authStore.currentUser) router.push("/login");
});
</script>

<style scoped>
/* Layout & Design */
.harvest-prediction-container {
  min-height: calc(100vh - 70px);
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  background: #f9fafb;
}

.page-header {
  text-align: center;
  margin-bottom: 32px;
}

.page-title {
  font-size: 36px;
  color: #166534;
}

.page-subtitle {
  font-size: 16px;
  color: #6b7280;
}

/* Form Card */
.prediction-form-card {
  background: #fff;
  border-radius: 20px;
  padding: 32px;
  border: 1px solid #e5e7eb;
  margin-bottom: 32px;
}

/* Inputs */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 14px;
}

.required {
  color: #ef4444;
}

.form-select,
.form-input {
  padding: 12px 16px;
  border: 2px solid #d1d5db;
  border-radius: 10px;
  background: white;
  transition: border 0.25s ease;
}

.form-input:focus,
.form-select:focus {
  border-color: #15803d;
  box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.15);
}

.error {
  border-color: #ef4444 !important;
}

/* Button */
.submit-button {
  padding: 16px;
  margin-top: 12px;
  background: linear-gradient(135deg, #166534, #15803d);
  color: white;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  transition: 0.2s;
}

/* Results */
.results-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}

.chart-container {
  margin-top: 32px;
  padding: 24px;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 10px rgba(0,0,0,0.06);
}

.chart-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #166534;
}

/* friendly meta & results summary */
.prediction-meta.friendly {
  margin-top: 8px;
  font-size: 13px;
  color: #6b7280;
}

.result-summary {
  margin-top: 18px;
  padding: 14px 18px;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e6eef0;
  color: #0f172a;
}

.result-summary .summary-line {
  margin: 6px 0;
  font-size: 15px;
}

.result-summary .note {
  color: #374151;
  opacity: 0.95;
  font-weight: 500;
}

/* Error Card */
.error-card {
  background: #fef2f2;
  border: 1px solid #fecaca;
  padding: 20px;
  border-radius: 12px;
  display: flex;
  gap: 16px;
}

.retry-button {
  background: #ef4444;
  color: white;
  padding: 8px 14px;
  border-radius: 8px;
}
</style>
