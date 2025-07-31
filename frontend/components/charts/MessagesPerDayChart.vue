<template>
  <div class="relative">
    <canvas ref="chartCanvas"></canvas>
    <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70">
      <loading-spinner message="Loading chart data..."></loading-spinner>
    </div>
  </div>
</template>

<script>
import { Line } from 'vue-chartjs'
import LoadingSpinner from '../LoadingSpinner.vue'

export default {
  components: {
    LoadingSpinner
  },
  props: {
    data: {
      type: Object,
      required: true
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      chart: null
    }
  },
  watch: {
    data: {
      handler() {
        this.renderChart()
      },
      deep: true
    }
  },
  mounted() {
    this.renderChart()
  },
  methods: {
    renderChart() {
      if (!this.data || !this.data.labels || !this.data.values) return
      
      const ctx = this.$refs.chartCanvas.getContext('2d')
      
      // Destroy previous chart if it exists
      if (this.chart) {
        this.chart.destroy()
      }
      
      // Create new chart
      this.chart = new this.$chartJs.Line(ctx, {
        data: {
          labels: this.data.labels,
          datasets: [{
            label: 'Messages Sent',
            data: this.data.values,
            backgroundColor: this.$chartColors.tealLight,
            borderColor: this.$chartColors.teal,
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointBackgroundColor: this.$chartColors.teal,
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: false
            },
            title: {
              display: true,
              text: this.data.title || 'Messages Per Day',
              font: {
                size: 16
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                precision: 0
              }
            }
          }
        }
      })
    }
  }
}
</script>