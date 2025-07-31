<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">OTP Messages</h1>
      <div class="flex space-x-2">
        <button 
          @click="refreshMessages" 
          class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition flex items-center"
          :disabled="loading"
        >
          <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white p-4 rounded-lg shadow mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label for="statusFilter" class="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select 
            id="statusFilter" 
            v-model="filters.status" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
          >
            <option value="">All Statuses</option>
            <option value="sent">Sent</option>
            <option value="delivered">Delivered</option>
            <option value="read">Read</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <div>
          <label for="accountFilter" class="block text-sm font-medium text-gray-700 mb-1">WhatsApp Account</label>
          <select 
            id="accountFilter" 
            v-model="filters.whatsappAccountId" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
          >
            <option value="">All Accounts</option>
            <option v-for="account in accounts" :key="account.id" :value="account.id">{{ account.name }}</option>
          </select>
        </div>
        <div>
          <label for="apiKeyFilter" class="block text-sm font-medium text-gray-700 mb-1">API Key</label>
          <select 
            id="apiKeyFilter" 
            v-model="filters.appKey" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
          >
            <option value="">All API Keys</option>
            <option v-for="apiKey in apiKeys" :key="apiKey.id" :value="apiKey.key">{{ apiKey.name }}</option>
          </select>
        </div>
        <div>
          <label for="phoneFilter" class="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <input 
            id="phoneFilter" 
            v-model="filters.recipientNumber" 
            type="text" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
            placeholder="e.g. +1234567890"
          />
        </div>
      </div>
      <div class="flex justify-end mt-4">
        <button 
          @click="applyFilters" 
          class="px-4 py-2 bg-wa-teal text-white rounded hover:bg-wa-dark transition"
        >
          Apply Filters
        </button>
      </div>
    </div>

    <!-- Messages Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipient</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">API Key</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="message in messages" :key="message.id">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ message.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ message.recipientNumber }}</td>
              <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{{ message.message }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="{
                  'px-2 py-1 text-xs font-semibold rounded-full': true,
                  'bg-green-100 text-green-800': message.status === 'sent' || message.status === 'delivered' || message.status === 'read',
                  'bg-yellow-100 text-yellow-800': message.status === 'pending',
                  'bg-red-100 text-red-800': message.status === 'failed'
                }">
                  {{ message.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ getAccountName(message.whatsappAccountId) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ getApiKeyName(message.appKey) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(message.createdAt) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button 
                  @click="showMessageDetails(message)" 
                  class="text-wa-teal hover:text-wa-dark"
                >
                  Details
                </button>
              </td>
            </tr>
            <tr v-if="messages.length === 0">
              <td colspan="8" class="px-6 py-4 text-center text-sm text-gray-500">
                No messages found. Try adjusting your filters or send some OTP messages.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
        <div class="flex-1 flex justify-between sm:hidden">
          <button 
            @click="prevPage" 
            :disabled="currentPage === 1"
            :class="{
              'relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md': true,
              'bg-white text-gray-700 hover:bg-gray-50': currentPage !== 1,
              'bg-gray-100 text-gray-500 cursor-not-allowed': currentPage === 1
            }"
          >
            Previous
          </button>
          <button 
            @click="nextPage" 
            :disabled="!hasMorePages"
            :class="{
              'ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md': true,
              'bg-white text-gray-700 hover:bg-gray-50': hasMorePages,
              'bg-gray-100 text-gray-500 cursor-not-allowed': !hasMorePages
            }"
          >
            Next
          </button>
        </div>
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p class="text-sm text-gray-700">
              Showing <span class="font-medium">{{ messages.length ? (currentPage - 1) * pageSize + 1 : 0 }}</span> to <span class="font-medium">{{ Math.min(currentPage * pageSize, totalMessages) }}</span> of <span class="font-medium">{{ totalMessages }}</span> results
            </p>
          </div>
          <div>
            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
              <button
                @click="prevPage"
                :disabled="currentPage === 1"
                :class="{
                  'relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium': true,
                  'text-gray-500 hover:bg-gray-50': currentPage !== 1,
                  'text-gray-300 cursor-not-allowed': currentPage === 1
                }"
              >
                <span class="sr-only">Previous</span>
                <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
              </button>
              <button
                v-for="page in displayedPages"
                :key="page"
                @click="goToPage(page)"
                :class="{
                  'relative inline-flex items-center px-4 py-2 border text-sm font-medium': true,
                  'bg-wa-teal text-white border-wa-teal': currentPage === page,
                  'bg-white text-gray-700 border-gray-300 hover:bg-gray-50': currentPage !== page
                }"
              >
                {{ page }}
              </button>
              <button
                @click="nextPage"
                :disabled="!hasMorePages"
                :class="{
                  'relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium': true,
                  'text-gray-500 hover:bg-gray-50': hasMorePages,
                  'text-gray-300 cursor-not-allowed': !hasMorePages
                }"
              >
                <span class="sr-only">Next</span>
                <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                </svg>
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>

    <!-- Message Details Modal -->
    <div v-if="selectedMessage" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl mx-4">
        <div class="p-6">
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-xl font-semibold">Message Details</h2>
            <button @click="selectedMessage = null" class="text-gray-500 hover:text-gray-700">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p class="text-sm text-gray-600">Message ID</p>
              <p class="font-medium">{{ selectedMessage.id }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Status</p>
              <p>
                <span :class="{
                  'px-2 py-1 text-xs font-semibold rounded-full': true,
                  'bg-green-100 text-green-800': selectedMessage.status === 'sent' || selectedMessage.status === 'delivered' || selectedMessage.status === 'read',
                  'bg-yellow-100 text-yellow-800': selectedMessage.status === 'pending',
                  'bg-red-100 text-red-800': selectedMessage.status === 'failed'
                }">
                  {{ selectedMessage.status }}
                </span>
              </p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Recipient Number</p>
              <p class="font-medium">{{ selectedMessage.recipientNumber }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">WhatsApp Account</p>
              <p class="font-medium">{{ getAccountName(selectedMessage.whatsappAccountId) }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">API Key</p>
              <p class="font-medium">{{ getApiKeyName(selectedMessage.appKey) }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Timestamp</p>
              <p class="font-medium">{{ formatDate(selectedMessage.createdAt) }}</p>
            </div>
          </div>
          
          <div class="mb-4">
            <p class="text-sm text-gray-600">Message Content</p>
            <div class="mt-1 p-3 bg-gray-50 rounded border border-gray-200">
              <p>{{ selectedMessage.message }}</p>
            </div>
          </div>
          
          <div v-if="selectedMessage.errorMessage" class="mb-4">
            <p class="text-sm text-gray-600">Error Message</p>
            <div class="mt-1 p-3 bg-red-50 rounded border border-red-200 text-red-700">
              <p>{{ selectedMessage.errorMessage }}</p>
            </div>
          </div>
          
          <div class="flex justify-end">
            <button 
              v-if="selectedMessage.status === 'failed' || selectedMessage.status === 'pending'"
              @click="retryMessage(selectedMessage.id)" 
              class="px-4 py-2 bg-wa-teal text-white rounded hover:bg-wa-dark transition"
            >
              Retry Sending
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      messages: [],
      accounts: [],
      apiKeys: [],
      selectedMessage: null,
      loading: false,
      currentPage: 1,
      pageSize: 10,
      totalMessages: 0,
      totalPages: 1,
      filters: {
        status: '',
        whatsappAccountId: '',
        appKey: '',
        recipientNumber: ''
      }
    }
  },
  computed: {
    hasMorePages() {
      return this.currentPage < this.totalPages
    },
    displayedPages() {
      const pages = []
      const maxPagesToShow = 5
      
      if (this.totalPages <= maxPagesToShow) {
        // Show all pages if there are fewer than maxPagesToShow
        for (let i = 1; i <= this.totalPages; i++) {
          pages.push(i)
        }
      } else {
        // Always show first page
        pages.push(1)
        
        // Calculate start and end of page range
        let startPage = Math.max(2, this.currentPage - 1)
        let endPage = Math.min(this.totalPages - 1, this.currentPage + 1)
        
        // Adjust if we're near the beginning
        if (this.currentPage <= 3) {
          endPage = Math.min(this.totalPages - 1, 4)
        }
        
        // Adjust if we're near the end
        if (this.currentPage >= this.totalPages - 2) {
          startPage = Math.max(2, this.totalPages - 3)
        }
        
        // Add ellipsis if needed before startPage
        if (startPage > 2) {
          pages.push('...')
        }
        
        // Add pages in range
        for (let i = startPage; i <= endPage; i++) {
          pages.push(i)
        }
        
        // Add ellipsis if needed after endPage
        if (endPage < this.totalPages - 1) {
          pages.push('...')
        }
        
        // Always show last page
        pages.push(this.totalPages)
      }
      
      return pages
    }
  },
  mounted() {
    this.fetchAccounts()
    this.fetchApiKeys()
    this.fetchMessages()
    this.setupSocketListeners()
  },
  beforeDestroy() {
    this.removeSocketListeners()
  },
  methods: {
    async fetchMessages() {
      try {
        this.loading = true
        
        // Build query parameters
        const params = {
          page: this.currentPage,
          limit: this.pageSize,
          ...this.filters
        }
        
        // Remove empty filters
        Object.keys(params).forEach(key => {
          if (params[key] === '') {
            delete params[key]
          }
        })
        
        const { data } = await this.$axios.get('/admin/otp-messages', { params })
        
        this.messages = data.messages || []
        this.totalMessages = data.pagination?.total || 0
        this.totalPages = data.pagination?.pages || 1
      } catch (error) {
        console.error('Error fetching messages:', error)
        // Reset to safe defaults on error
        this.messages = []
        this.totalMessages = 0
        this.totalPages = 1
      } finally {
        this.loading = false
      }
    },
    async fetchAccounts() {
      try {
        const { data } = await this.$axios.get('/admin/whatsapp-accounts')
        this.accounts = data.accounts
      } catch (error) {
        console.error('Error fetching accounts:', error)
      }
    },
    async fetchApiKeys() {
      try {
        const { data } = await this.$axios.get('/admin/api-keys')
        this.apiKeys = data.apiKeys
      } catch (error) {
        console.error('Error fetching API keys:', error)
      }
    },
    setupSocketListeners() {
      // Listen for new messages
      this.$socket.on('new-message', (message) => {
        // If we're on the first page and there's no filter, add the new message to the top
        if (this.currentPage === 1 && !this.hasActiveFilters()) {
          this.messages.unshift(message)
          if (this.messages.length > this.pageSize) {
            this.messages.pop()
          }
          this.totalMessages++
          this.totalPages = Math.ceil(this.totalMessages / this.pageSize)
        }
      })
      
      // Listen for message status updates
      this.$socket.on('message-status-update', (update) => {
        const index = this.messages.findIndex(m => m.id === update.id)
        if (index !== -1) {
          this.messages[index].status = update.status
          if (update.errorMessage) {
            this.messages[index].errorMessage = update.errorMessage
          }
        }
        
        // Also update selected message if it's the same one
        if (this.selectedMessage && this.selectedMessage.id === update.id) {
          this.selectedMessage.status = update.status
          if (update.errorMessage) {
            this.selectedMessage.errorMessage = update.errorMessage
          }
        }
      })
    },
    removeSocketListeners() {
      this.$socket.off('new-message')
      this.$socket.off('message-status-update')
    },
    hasActiveFilters() {
      return Object.values(this.filters).some(value => value !== '')
    },
    refreshMessages() {
      this.fetchMessages()
    },
    applyFilters() {
      this.currentPage = 1
      this.fetchMessages()
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.fetchMessages()
      }
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.fetchMessages()
      }
    },
    goToPage(page) {
      if (page !== '...' && page !== this.currentPage) {
        this.currentPage = page
        this.fetchMessages()
      }
    },
    showMessageDetails(message) {
      this.selectedMessage = { ...message }
    },
    async retryMessage(messageId) {
      try {
        await this.$axios.post(`/admin/otp-messages/${messageId}/retry`)
        
        // Update message status in the list
        const index = this.messages.findIndex(m => m.id === messageId)
        if (index !== -1) {
          this.messages[index].status = 'pending'
          this.messages[index].errorMessage = null
        }
        
        // Update selected message if it's the same one
        if (this.selectedMessage && this.selectedMessage.id === messageId) {
          this.selectedMessage.status = 'pending'
          this.selectedMessage.errorMessage = null
        }
      } catch (error) {
        console.error('Error retrying message:', error)
      }
    },
    getAccountName(accountId) {
      if (!accountId) return 'N/A'
      const account = this.accounts.find(a => a.id === accountId)
      return account ? account.name : 'Unknown'
    },
    getApiKeyName(apiKey) {
      if (!apiKey) return 'N/A'
      const key = this.apiKeys.find(k => k.key === apiKey)
      return key ? key.name : 'Unknown'
    },
    formatDate(dateString) {
      if (!dateString) return 'N/A'
      
      const date = new Date(dateString)
      return date.toLocaleString()
    }
  }
}
</script>