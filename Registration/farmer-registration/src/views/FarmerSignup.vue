<template>
  <div class="signup-page">
    <!-- Header is handled by App.vue -->
    
    <!-- Main Content -->
    <div class="signup-container">
      <!-- Title with Icon -->
      <div class="signup-header">
        <div class="title-icon">🌾</div>
        <h1 class="signup-title">Farmer Registration</h1>
      </div>

      <!-- Registration Form -->
      <form @submit.prevent="register" class="registration-form">
        <!-- Role Selection -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">
              Account Type <span class="required">*</span>
            </label>
            <select
              v-model="form.role"
              class="form-input"
              required
            >
              <option value="">-- Select account type --</option>
              <option value="farmer">Farmer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <!-- Full Name -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input
              v-model="form.full_name"
              type="text"
              required
              class="form-input"
              placeholder="Enter your full name"
            />
          </div>
        </div>

        <!-- Date of Birth -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Date of Birth</label>
            <div class="date-input-wrapper">
              <input
                v-model="form.date_of_birth"
                type="date"
                required
                class="form-input date-input"
              />
              <span class="date-icon">📅</span>
            </div>
          </div>
        </div>

        <!-- Address -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Address</label>
            <input
              v-model="form.address"
              type="text"
              required
              class="form-input"
              placeholder="Enter your address"
            />
          </div>
        </div>

        <!-- Phone Number -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input
              v-model="form.phone_number"
              type="tel"
              required
              class="form-input"
              placeholder="Enter your phone number"
            />
          </div>
        </div>

        <!-- Reference Number -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Reference Number</label>
            <input
              v-model="form.reference_number"
              type="text"
              required
              class="form-input"
              placeholder="Enter reference number"
            />
          </div>
        </div>

        <!-- Password -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Password</label>
            <input
              v-model="form.password"
              type="password"
              required
              class="form-input"
              placeholder="Enter your password"
            />
          </div>
        </div>

        <!-- Confirm Password -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Confirm Password</label>
            <input
              v-model="form.confirmPassword"
              type="password"
              required
              class="form-input"
              placeholder="Confirm your password"
            />
          </div>
        </div>

        <!-- Submit Button -->
        <div class="form-actions">
          <button
            type="submit"
            :disabled="loading"
            class="submit-button"
          >
            {{ loading ? 'Registering...' : 'Register as ' + (form.role === 'admin' ? 'Admin' : 'Farmer') }}
          </button>
        </div>
      </form>

      <!-- Login Link -->
      <div class="login-prompt">
        <p class="login-text">Already have an account?</p>
        <router-link to="/login" class="login-link">Login here</router-link>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <!-- Success Message -->
      <div v-if="success" class="success-message">
        Registration successful! Please login with your credentials.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const form = ref({
  role: '',
  full_name: '',
  date_of_birth: '',
  address: '',
  phone_number: '',
  reference_number: '',
  password: '',
  confirmPassword: ''
})

const loading = ref(false)
const error = ref('')
const success = ref(false)

const register = async () => {
  // Validate passwords match
  if (form.value.password !== form.value.confirmPassword) {
    error.value = 'Passwords do not match'
    return
  }

  // Validate role is selected
  if (!form.value.role) {
    error.value = 'Please select an account type'
    return
  }

  loading.value = true
  error.value = ''
  success.value = false

  try {
    const response = await fetch('/api/farmers/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        full_name: form.value.full_name,
        date_of_birth: form.value.date_of_birth,
        address: form.value.address,
        phone_number: form.value.phone_number,
        reference_number: form.value.reference_number,
        password: form.value.password,
        role: form.value.role
      })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Registration failed' }))
      throw new Error(errorData.message || 'Registration failed')
    }

    const data = await response.json()

    success.value = true
    form.value = {
      role: '',
      full_name: '',
      date_of_birth: '',
      address: '',
      phone_number: '',
      reference_number: '',
      password: '',
      confirmPassword: ''
    }

    // Show success message for 3 seconds before redirecting
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  } catch (err) {
    error.value = err.message || 'An error occurred during registration'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.signup-page {
  min-height: calc(100vh - 128px);
  background: #f5f5dc;
  background-image: 
    repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,.03) 2px, rgba(0,0,0,.03) 4px);
  padding: 40px 20px;
}

.signup-container {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.signup-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e5e7eb;
}

.title-icon {
  font-size: 32px;
}

.signup-title {
  font-size: 28px;
  font-weight: 700;
  color: #166534;
  margin: 0;
}

.registration-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 600;
  color: #166534;
  margin-bottom: 4px;
}

.required {
  color: #ef4444;
}

.form-input {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
  background: white;
  color: #111827;
}

.form-input:focus {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.1);
}

.date-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.date-input {
  flex: 1;
  padding-right: 40px;
}

.date-icon {
  position: absolute;
  right: 12px;
  font-size: 18px;
  pointer-events: none;
  color: #6b7280;
}

.form-actions {
  display: flex;
  justify-content: center;
  margin-top: 8px;
}

.submit-button {
  padding: 12px 32px;
  background: white;
  color: #166534;
  border: 2px solid #166534;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 200px;
}

.submit-button:hover:not(:disabled) {
  background: #166534;
  color: white;
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-prompt {
  text-align: center;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.login-text {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.login-link {
  color: #9333ea;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.login-link:hover {
  color: #7c3aed;
  text-decoration: underline;
}

.error-message {
  margin-top: 20px;
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  color: #991b1b;
  font-size: 14px;
}

.success-message {
  margin-top: 20px;
  padding: 12px 16px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
  color: #166534;
  font-size: 14px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .signup-container {
    padding: 24px;
  }

  .form-row {
    flex-direction: column;
    gap: 20px;
  }

  .signup-title {
    font-size: 24px;
  }
}
</style>
