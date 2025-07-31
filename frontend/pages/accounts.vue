<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">WhatsApp Accounts</h1>
      <button @click="showAddAccountModal = true" class="px-4 py-2 bg-wa-teal text-white rounded hover:bg-wa-dark transition">
        Add New Account
      </button>
    </div>

    <!-- Accounts Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="account in accounts" :key="account.id" class="bg-white rounded-lg shadow overflow-hidden">
        <div class="p-6">
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-lg font-semibold">{{ account.name }}</h2>
            <span :class="{
              'px-2 py-1 text-xs font-semibold rounded-full': true,
              'bg-green-100 text-green-800': account.status === 'connected',
              'bg-yellow-100 text-yellow-800': account.status === 'connecting',
              'bg-red-100 text-red-800': account.status === 'disconnected' || account.status === undefined
            }">
              {{ account.status || 'Unknown' }}
            </span>
          </div>

          <div class="mb-4">
            <p class="text-sm text-gray-600">Phone Number</p>
            <p class="font-medium">{{ account.phoneNumber || 'Not connected' }}</p>
          </div>

          <div class="mb-4">
            <p class="text-sm text-gray-600">Messages Sent</p>
            <p class="font-medium">{{ account.messageCount || 0 }}</p>
          </div>

          <div class="mb-4">
            <p class="text-sm text-gray-600">Last Seen</p>
            <p class="font-medium">{{ formatDate(account.lastSeen) }}</p>
          </div>

          <!-- QR Code Display -->
          <div v-if="account.status === 'connecting' && qrCodes[account.id]" class="mb-4">
            <p class="text-sm text-gray-600 mb-2">Scan this QR code with WhatsApp</p>
            <img :src="qrCodes[account.id]" alt="WhatsApp QR Code" class="w-full max-w-xs mx-auto border border-gray-200 rounded" />
          </div>

          <!-- Action Buttons -->
          <div class="flex space-x-2 mt-4">
            <button 
              v-if="account.status !== 'connected'"
              @click="generateQR(account.id)" 
              class="flex-1 px-3 py-2 bg-wa-teal text-white rounded hover:bg-wa-dark transition text-sm">
              {{ account.status === 'connecting' ? 'Refresh QR' : 'Connect' }}
            </button>
            <button 
              v-else
              @click="logoutAccount(account.id)" 
              class="flex-1 px-3 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition text-sm">
              Logout
            </button>
            <button 
              @click="confirmDeleteAccount(account)" 
              class="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition text-sm">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="accounts.length === 0" class="col-span-full bg-white rounded-lg shadow p-6 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No WhatsApp Accounts</h3>
        <p class="text-gray-500 mb-4">You haven't added any WhatsApp accounts yet.</p>
        <button @click="showAddAccountModal = true" class="px-4 py-2 bg-wa-teal text-white rounded hover:bg-wa-dark transition">
          Add Your First Account
        </button>
      </div>
    </div>

    <!-- Add Account Modal -->
    <div v-if="showAddAccountModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div class="p-6">
          <h2 class="text-xl font-semibold mb-4">Add New WhatsApp Account</h2>
          <form @submit.prevent="addAccount">
            <div class="mb-4">
              <label for="accountName" class="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
              <input 
                id="accountName" 
                v-model="newAccount.name" 
                type="text" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
                placeholder="e.g. Support, Sales, etc."
              />
            </div>
            <div class="flex justify-end space-x-3">
              <button 
                type="button" 
                @click="showAddAccountModal = false"
                class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
                Cancel
              </button>
              <button 
                type="submit"
                :disabled="loading"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
                <span v-if="loading">Adding...</span>
                <span v-else>Add Account</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div class="p-6">
          <h2 class="text-xl font-semibold mb-4">Delete WhatsApp Account</h2>
          <p class="mb-4 text-gray-600">Are you sure you want to delete the account <strong>{{ accountToDelete?.name }}</strong>? This action cannot be undone.</p>
          <div class="flex justify-end space-x-3">
            <button 
              type="button" 
              @click="showDeleteModal = false"
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
              Cancel
            </button>
            <button 
              type="button"
              @click="deleteAccount"
              :disabled="loading"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
              <span v-if="loading">Deleting...</span>
              <span v-else>Delete Account</span>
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
      accounts: [],
      qrCodes: {},
      showAddAccountModal: false,
      showDeleteModal: false,
      accountToDelete: null,
      newAccount: {
        name: ''
      },
      loading: false
    }
  },
  mounted() {
    this.fetchAccounts()
    this.setupSocketListeners()
  },
  beforeDestroy() {
    this.removeSocketListeners()
  },
  methods: {
    async fetchAccounts() {
      try {
        const { data } = await this.$axios.get('/admin/whatsapp-accounts')
        this.accounts = data.accounts
      } catch (error) {
        console.error('Error fetching accounts:', error)
      }
    },
    setupSocketListeners() {
      // Listen for QR code events
      this.accounts.forEach(account => {
        this.$socket.on(`qr-${account.id}`, (qrDataURL) => {
          this.qrCodes[account.id] = qrDataURL
        })

        this.$socket.on(`status-${account.id}`, (data) => {
          const index = this.accounts.findIndex(a => a.id === account.id)
          if (index !== -1) {
            this.accounts[index].status = data.status
            if (data.status === 'connected') {
              // Clear QR code when connected
              this.$delete(this.qrCodes, account.id)
            }
          }
        })
      })
    },
    removeSocketListeners() {
      this.accounts.forEach(account => {
        this.$socket.off(`qr-${account.id}`)
        this.$socket.off(`status-${account.id}`)
      })
    },
    async generateQR(accountId) {
      try {
        // Update account status to connecting
        const index = this.accounts.findIndex(a => a.id === accountId)
        if (index !== -1) {
          this.accounts[index].status = 'connecting'
        }

        // Request QR code
        this.$socket.emit('requestQR', accountId)
      } catch (error) {
        console.error('Error generating QR code:', error)
      }
    },
    async logoutAccount(accountId) {
      try {
        this.loading = true
        await this.$axios.post(`/admin/whatsapp-accounts/${accountId}/logout`)
        
        // Update account status
        const index = this.accounts.findIndex(a => a.id === accountId)
        if (index !== -1) {
          this.accounts[index].status = 'disconnected'
        }
        
        // Clear QR code
        this.$delete(this.qrCodes, accountId)
      } catch (error) {
        console.error('Error logging out account:', error)
      } finally {
        this.loading = false
      }
    },
    confirmDeleteAccount(account) {
      this.accountToDelete = account
      this.showDeleteModal = true
    },
    async deleteAccount() {
      if (!this.accountToDelete) return
      
      try {
        this.loading = true
        await this.$axios.delete(`/admin/whatsapp-accounts/${this.accountToDelete.id}`)
        
        // Remove account from list
        this.accounts = this.accounts.filter(a => a.id !== this.accountToDelete.id)
        
        // Clear QR code
        this.$delete(this.qrCodes, this.accountToDelete.id)
        
        // Close modal
        this.showDeleteModal = false
        this.accountToDelete = null
      } catch (error) {
        console.error('Error deleting account:', error)
      } finally {
        this.loading = false
      }
    },
    async addAccount() {
      try {
        this.loading = true
        
        // Create new account
        const { data } = await this.$axios.post('/admin/whatsapp-accounts', {
          name: this.newAccount.name
        })
        
        // Add account to list
        this.accounts.push(data.account)
        
        // Reset form
        this.newAccount.name = ''
        
        // Close modal
        this.showAddAccountModal = false
        
        // Setup socket listeners for new account
        this.$socket.on(`qr-${data.account.id}`, (qrDataURL) => {
          this.qrCodes[data.account.id] = qrDataURL
        })
        
        this.$socket.on(`status-${data.account.id}`, (statusData) => {
          const index = this.accounts.findIndex(a => a.id === data.account.id)
          if (index !== -1) {
            this.accounts[index].status = statusData.status
            if (statusData.status === 'connected') {
              // Clear QR code when connected
              this.$delete(this.qrCodes, data.account.id)
            }
          }
        })
        
        // Generate QR code for new account
        this.generateQR(data.account.id)
      } catch (error) {
        console.error('Error adding account:', error)
      } finally {
        this.loading = false
      }
    },
    formatDate(dateString) {
      if (!dateString) return 'Never'
      
      const date = new Date(dateString)
      return date.toLocaleString()
    }
  }
}
</script>