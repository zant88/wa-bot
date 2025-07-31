<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
      <button @click="fetchData" class="px-4 py-2 bg-wa-teal text-white rounded-lg hover:bg-wa-dark transition-colors flex items-center space-x-2">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span>Refresh</span>
      </button>
    </div>

    <!-- Stats Overview -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-600 text-sm font-medium">Active Accounts</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.activeAccounts }}</p>
          </div>
          <div class="p-3 rounded-lg bg-green-50">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-600 text-sm font-medium">Messages Today</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.messagesToday }}</p>
          </div>
          <div class="p-3 rounded-lg bg-blue-50">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-600 text-sm font-medium">Pending Messages</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.pendingMessages }}</p>
          </div>
          <div class="p-3 rounded-lg bg-yellow-50">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-600 text-sm font-medium">Failed Messages</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.failedMessages }}</p>
          </div>
          <div class="p-3 rounded-lg bg-red-50">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Messages per Day</h3>
        <div class="h-64">
          <LineChart v-if="charts.messagesPerDay.loaded && charts.messagesPerDay.data" :chart-data="charts.messagesPerDay.data" :options="charts.messagesPerDay.options" />
          <div v-else-if="charts.messagesPerDay.loaded && !charts.messagesPerDay.data" class="h-full flex flex-col items-center justify-center text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p class="text-sm font-medium">No message data available</p>
            <p class="text-xs mt-1">Start sending messages to see analytics</p>
          </div>
          <div v-else class="h-full flex items-center justify-center">
            <div class="flex items-center space-x-2 text-gray-500">
              <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p>Loading chart data...</p>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Message Status Distribution</h3>
        <div class="h-64">
          <DoughnutChart v-if="charts.messageStatus.loaded && charts.messageStatus.data" :chart-data="charts.messageStatus.data" :options="charts.messageStatus.options" />
          <div v-else-if="charts.messageStatus.loaded && !charts.messageStatus.data" class="h-full flex flex-col items-center justify-center text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
            <p class="text-sm font-medium">No status data available</p>
            <p class="text-xs mt-1">Message status will appear here</p>
          </div>
          <div v-else class="h-full flex items-center justify-center">
            <div class="flex items-center space-x-2 text-gray-500">
              <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p>Loading chart data...</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- WhatsApp Accounts Status -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100">
      <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
        <h3 class="text-lg font-semibold text-gray-900">WhatsApp Accounts</h3>
        <button @click="showAccountsTable = !showAccountsTable" class="text-gray-500 hover:text-gray-700 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transform transition-transform" :class="{'rotate-180': showAccountsTable}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
      <div v-show="showAccountsTable" class="transition-all duration-300">
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Messages</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Seen</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr v-for="account in accounts.slice(0, 5)" :key="account.id" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4">
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ account.name }}</div>
                    <div class="text-sm text-gray-500">{{ account.phoneNumber }}</div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span :class="{
                    'bg-green-100 text-green-800': account.status === 'connected',
                    'bg-red-100 text-red-800': account.status === 'disconnected',
                    'bg-yellow-100 text-yellow-800': account.status === 'connecting'
                  }" class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ account.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm text-gray-900">{{ account.messageCount || 0 }}</td>
                <td class="px-6 py-4 text-sm text-gray-500">{{ formatDate(account.lastSeen) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="accounts.length > 5" class="px-6 py-3 bg-gray-50 text-center">
          <nuxt-link to="/whatsapp-accounts" class="text-wa-teal hover:text-wa-dark text-sm font-medium">
            View all {{ accounts.length }} accounts →
          </nuxt-link>
        </div>
      </div>
    </div>

    <!-- Recent Messages -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100">
      <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
        <h3 class="text-lg font-semibold text-gray-900">Recent Messages</h3>
        <div class="flex items-center space-x-3">
          <nuxt-link to="/messages" class="text-wa-teal hover:text-wa-dark text-sm font-medium">
            View all
          </nuxt-link>
          <button @click="showRecentMessages = !showRecentMessages" class="text-gray-500 hover:text-gray-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transform transition-transform" :class="{'rotate-180': showRecentMessages}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>
      <div v-show="showRecentMessages" class="transition-all duration-300">
        <div class="divide-y divide-gray-100">
          <div v-for="message in recentMessages.slice(0, 8)" :key="message.id" class="px-6 py-4 hover:bg-gray-50 transition-colors">
            <div class="flex items-center justify-between">
              <div class="flex-1">
                <div class="flex items-center space-x-3">
                  <div class="text-sm font-medium text-gray-900">{{ message.recipientNumber }}</div>
                  <span :class="{
                    'bg-green-100 text-green-800': message.status === 'sent',
                    'bg-blue-100 text-blue-800': message.status === 'delivered',
                    'bg-gray-100 text-gray-800': message.status === 'read',
                    'bg-yellow-100 text-yellow-800': message.status === 'pending',
                    'bg-red-100 text-red-800': message.status === 'failed'
                  }" class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ message.status }}
                  </span>
                </div>
                <div class="mt-1 text-sm text-gray-500">via {{ message.whatsappAccount?.name || 'Unknown' }}</div>
              </div>
              <div class="text-sm text-gray-500">{{ formatDate(message.createdAt) }}</div>
            </div>
          </div>
          <div v-if="recentMessages.length === 0" class="px-6 py-8 text-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <p class="text-sm">No recent messages</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Line as LineChart, Doughnut as DoughnutChart } from 'vue-chartjs'

export default {
  components: {
    LineChart,
    DoughnutChart
  },
  data() {
    return {
      showAccountsTable: true,
      showRecentMessages: true,
      stats: {
        activeAccounts: 0,
        messagesToday: 0,
        pendingMessages: 0,
        failedMessages: 0
      },
      accounts: [],
      recentMessages: [],
      charts: {
        messagesPerDay: {
          loaded: false,
          data: null,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false
              },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#fff',
                bodyColor: '#fff',
                cornerRadius: 8,
                displayColors: false
              }
            },
            scales: {
              x: {
                grid: {
                  display: false
                },
                ticks: {
                  color: '#6B7280',
                  font: {
                    size: 12
                  }
                }
              },
              y: {
                grid: {
                  color: '#F3F4F6',
                  borderDash: [2, 2]
                },
                ticks: {
                  color: '#6B7280',
                  font: {
                    size: 12
                  },
                  beginAtZero: true
                }
              }
            },
            elements: {
              point: {
                radius: 4,
                hoverRadius: 6,
                backgroundColor: '#128C7E',
                borderColor: '#fff',
                borderWidth: 2
              },
              line: {
                tension: 0.4
              }
            }
          }
        },
        messageStatus: {
          loaded: false,
          data: null,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  padding: 20,
                  usePointStyle: true,
                  pointStyle: 'circle',
                  font: {
                    size: 12,
                    weight: '500'
                  },
                  color: '#374151'
                }
              },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#fff',
                bodyColor: '#fff',
                cornerRadius: 8,
                displayColors: true,
                callbacks: {
                  label: function(context) {
                    const label = context.label || '';
                    const value = context.parsed || 0;
                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                    const percentage = ((value / total) * 100).toFixed(1);
                    return `${label}: ${value} (${percentage}%)`;
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  mounted() {
    this.fetchData()
    this.setupSocketListeners()
  },
  beforeDestroy() {
    this.removeSocketListeners()
  },
  methods: {
    async fetchData() {
      try {
        // Fetch accounts
        const accountsResponse = await this.$axios.get('/admin/whatsapp-accounts')
        this.accounts = accountsResponse.data.accounts
        this.stats.activeAccounts = this.accounts.filter(a => a.status === 'connected').length

        // Fetch messages
        const messagesResponse = await this.$axios.get('/admin/otp-messages', {
          params: { limit: 10 }
        })
        this.recentMessages = messagesResponse.data.messages

        // Fetch message stats
        const statsResponse = await this.$axios.get('/admin/message-stats')
        const stats = statsResponse.data.stats

        // Process stats
        const today = new Date().toISOString().split('T')[0]
        this.stats.messagesToday = stats.byDay.find(d => d.date === today)?.count || 0
        
        const pendingCount = stats.byStatus.find(s => s.status === 'pending')?.count || 0
        this.stats.pendingMessages = pendingCount
        
        const failedCount = stats.byStatus.find(s => s.status === 'failed')?.count || 0
        this.stats.failedMessages = failedCount

        // Prepare chart data
        this.prepareMessagesPerDayChart(stats.byDay)
        this.prepareMessageStatusChart(stats.byStatus)

        // Fetch queue stats
        const queueResponse = await this.$axios.get('/admin/queue-stats')
        const queueStats = queueResponse.data.stats
        
        // Update pending messages with queue data
        this.stats.pendingMessages = pendingCount + queueStats.waiting + queueStats.active
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      }
    },
    prepareMessagesPerDayChart(data) {
      if (!data || data.length === 0) {
        this.charts.messagesPerDay.data = null
        this.charts.messagesPerDay.loaded = true
        return
      }
      
      // Sort data by date and limit to last 7 days for cleaner view
      const sortedData = [...data]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(-7)
      
      if (sortedData.length === 0) {
        this.charts.messagesPerDay.data = null
        this.charts.messagesPerDay.loaded = true
        return
      }
      
      // Create gradient for better visual appeal
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const gradient = ctx.createLinearGradient(0, 0, 0, 200)
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.3)')
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0.05)')
      
      this.charts.messagesPerDay.data = {
        labels: sortedData.map(d => this.formatShortDate(d.date)),
        datasets: [{
          label: 'Messages',
          backgroundColor: gradient,
          borderColor: '#10B981',
          borderWidth: 3,
          data: sortedData.map(d => d.count),
          fill: true,
          pointBackgroundColor: '#10B981',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      }
      
      this.charts.messagesPerDay.loaded = true
    },
    prepareMessageStatusChart(data) {
      if (!data || data.length === 0) {
        this.charts.messageStatus.data = null
        this.charts.messageStatus.loaded = true
        return
      }
      
      // Define status colors and labels
      const statusConfig = {
        'sent': { label: 'Sent', color: '#10B981' },
        'delivered': { label: 'Delivered', color: '#3B82F6' },
        'read': { label: 'Read', color: '#8B5CF6' },
        'pending': { label: 'Pending', color: '#F59E0B' },
        'failed': { label: 'Failed', color: '#EF4444' }
      }
      
      // Filter out zero values and prepare data
      const filteredData = data.filter(d => d.count > 0)
      
      if (filteredData.length === 0) {
        this.charts.messageStatus.data = null
        this.charts.messageStatus.loaded = true
        return
      }
      
      const labels = filteredData.map(d => statusConfig[d.status]?.label || d.status)
      const counts = filteredData.map(d => d.count)
      const colors = filteredData.map(d => statusConfig[d.status]?.color || '#6B7280')
      
      this.charts.messageStatus.data = {
        labels,
        datasets: [{
          data: counts,
          backgroundColor: colors,
          borderWidth: 0,
          hoverBorderWidth: 2,
          hoverBorderColor: '#fff'
        }]
      }
      
      this.charts.messageStatus.loaded = true
    },
    setupSocketListeners() {
      // Listen for account status changes
      this.$socket.on('account-status-update', this.handleAccountStatusUpdate)
      
      // Listen for new messages
      this.$socket.on('new-message', this.handleNewMessage)
    },
    removeSocketListeners() {
      this.$socket.off('account-status-update', this.handleAccountStatusUpdate)
      this.$socket.off('new-message', this.handleNewMessage)
    },
    handleAccountStatusUpdate(data) {
      // Update account status
      const index = this.accounts.findIndex(a => a.id === data.accountId)
      if (index !== -1) {
        this.accounts[index].status = data.status
        this.accounts[index].lastSeen = data.lastSeen || this.accounts[index].lastSeen
        
        // Update active accounts count
        this.stats.activeAccounts = this.accounts.filter(a => a.status === 'connected').length
      }
    },
    handleNewMessage(data) {
      // Add new message to recent messages
      if (this.recentMessages.length >= 10) {
        this.recentMessages.pop()
      }
      
      this.recentMessages.unshift(data)
      
      // Update message counts
      if (this.isToday(data.createdAt)) {
        this.stats.messagesToday++
      }
      
      if (data.status === 'pending') {
        this.stats.pendingMessages++
      } else if (data.status === 'failed') {
        this.stats.failedMessages++
      }
    },
    formatDate(dateString) {
      if (!dateString) return 'Never'
      
      const date = new Date(dateString)
      return date.toLocaleString()
    },
    formatShortDate(dateString) {
      if (!dateString) return ''
      
      const date = new Date(dateString)
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    },
    isToday(dateString) {
      if (!dateString) return false
      
      const date = new Date(dateString)
      const today = new Date()
      
      return date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
    }
  }
}
</script>