// src/stores/seedDistributionStore.js
import { defineStore } from 'pinia'

export const useSeedDistributionStore = defineStore('seedDistribution', {
  state: () => ({
    distributions: [
      {
        id: 'DIST-001',
        farmerId: 1,
        farmerName: 'Juan Dela Cruz',
        farmerReferenceNumber: 'FARM-001',
        date: new Date('2025-01-15'),
        status: 'completed',
        seeds: [
          { id: 1, name: 'Rice (IR-64)', quantity: 50, icon: '🌾' },
          { id: 2, name: 'Organic Rice', quantity: 30, icon: '🌱' }
        ],
        totalQuantity: 80,
        received: true,
        receivedDate: new Date('2025-01-15')
      },
      {
        id: 'DIST-002',
        farmerId: 2,
        farmerName: 'Maria Santos',
        farmerReferenceNumber: 'FARM-002',
        date: new Date('2025-01-16'),
        status: 'pending',
        seeds: [
          { id: 1, name: 'Hybrid Rice', quantity: 40, icon: '🌾' }
        ],
        totalQuantity: 40,
        received: false,
        receivedDate: null
      },
      {
        id: 'DIST-003',
        farmerId: 3,
        farmerName: 'Pedro Reyes',
        farmerReferenceNumber: 'FARM-003',
        date: new Date('2025-01-17'),
        status: 'in-progress',
        seeds: [
          { id: 1, name: 'Corn Seeds', quantity: 25, icon: '🌽' },
          { id: 2, name: 'Vegetable Seeds', quantity: 15, icon: '🥬' }
        ],
        totalQuantity: 40,
        received: false,
        receivedDate: null
      }
    ],
    loading: false,
    error: null
  }),

  getters: {
    // Get distributions for a specific farmer
    getDistributionsByFarmerId: (state) => (farmerId) => {
      return state.distributions.filter(d => d.farmerId === farmerId)
    },

    // Get distributions by farmer reference number
    getDistributionsByReferenceNumber: (state) => (referenceNumber) => {
      return state.distributions.filter(d => d.farmerReferenceNumber === referenceNumber)
    },

    // Get all pending distributions
    getPendingDistributions: (state) => {
      return state.distributions.filter(d => d.status === 'pending')
    },

    // Get all completed distributions
    getCompletedDistributions: (state) => {
      return state.distributions.filter(d => d.status === 'completed')
    },

    // Get received distributions for a farmer
    getReceivedDistributions: (state) => (farmerId) => {
      return state.distributions.filter(d => d.farmerId === farmerId && d.received === true)
    },

    // Get pending distributions for a farmer
    getPendingForFarmer: (state) => (farmerId) => {
      return state.distributions.filter(d => d.farmerId === farmerId && d.received === false)
    }
  },

  actions: {
    // Create a new distribution (admin only)
    createDistribution(distributionData) {
      // Ensure we have all required farmer information
      if (!distributionData.farmerId) {
        console.error('Farmer ID is required to create distribution')
        throw new Error('Farmer ID is required')
      }

      const newDistribution = {
        id: `DIST-${String(this.distributions.length + 1).padStart(3, '0')}`,
        farmerId: distributionData.farmerId, // Required: Must match farmer's user ID
        farmerName: distributionData.farmerName || 'Unknown Farmer',
        farmerReferenceNumber: distributionData.farmerReferenceNumber || `FARM-${distributionData.farmerId}`,
        date: new Date(distributionData.date || new Date()),
        status: 'pending', // Starts as pending, admin can approve
        seeds: distributionData.seeds || [{
          id: 1,
          name: distributionData.seedType,
          quantity: distributionData.quantity,
          icon: this.getSeedIcon(distributionData.seedType)
        }],
        totalQuantity: distributionData.quantity || 0,
        received: false, // Farmer hasn't received yet
        receivedDate: null,
        notes: distributionData.notes || '',
        createdBy: 'admin', // Track who created it
        createdAt: new Date()
      }

      this.distributions.push(newDistribution)
      
      // Log for debugging
      console.log('New distribution created:', {
        id: newDistribution.id,
        farmerId: newDistribution.farmerId,
        farmerName: newDistribution.farmerName,
        farmerReferenceNumber: newDistribution.farmerReferenceNumber,
        quantity: newDistribution.totalQuantity
      })
      
      // In a real app, this would make an API call
      // await fetch('/api/seed-distributions', { 
      //   method: 'POST', 
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(newDistribution) 
      // })
      
      return newDistribution
    },

    // Approve distribution (admin only)
    approveDistribution(distributionId) {
      const distribution = this.distributions.find(d => d.id === distributionId)
      if (distribution) {
        distribution.status = 'in-progress'
        // In a real app, would make API call
      }
    },

    // Reject distribution (admin only)
    rejectDistribution(distributionId) {
      this.distributions = this.distributions.filter(d => d.id !== distributionId)
      // In a real app, would make API call
    },

    // Mark distribution as received (farmer action)
    markAsReceived(distributionId, farmerId) {
      const distribution = this.distributions.find(d => d.id === distributionId && d.farmerId === farmerId)
      if (distribution) {
        distribution.received = true
        distribution.receivedDate = new Date()
        distribution.status = 'completed'
        // In a real app, would make API call
      }
    },

    // Get seed icon based on type
    getSeedIcon(seedType) {
      if (seedType.includes('Rice')) return '🌾'
      if (seedType.includes('Corn')) return '🌽'
      if (seedType.includes('Vegetable')) return '🥬'
      return '🌱'
    },

    // Fetch distributions from API (for future use)
    async fetchDistributions() {
      this.loading = true
      this.error = null
      try {
        // const response = await fetch('/api/seed-distributions')
        // const data = await response.json()
        // this.distributions = data
        this.loading = false
      } catch (error) {
        this.error = error.message
        this.loading = false
      }
    }
  }
})

