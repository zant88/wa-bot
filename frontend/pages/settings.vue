<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Settings</h1>
    </div>

    <!-- Notification Settings -->
    <div class="bg-white rounded-lg shadow overflow-hidden mb-6">
      <div class="px-6 py-4 border-b border-gray-200">
        <h2 class="text-lg font-medium text-gray-900">Notification Settings</h2>
      </div>
      <div class="p-6">
        <form @submit.prevent="saveNotificationSettings">
          <div class="mb-6">
            <label for="adminNotificationNumber" class="block text-sm font-medium text-gray-700 mb-1">
              Admin Notification Number
            </label>
            <div class="flex">
              <input 
                id="adminNotificationNumber" 
                v-model="settings.adminNotificationNumber" 
                type="text" 
                class="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
                placeholder="e.g. +1234567890"
              />
            </div>
            <p class="mt-1 text-sm text-gray-500">
              This number will receive notifications when a WhatsApp account logs out. Leave empty to disable notifications.
            </p>
          </div>

          <div class="mb-6">
            <div class="relative flex items-start">
              <div class="flex items-center h-5">
                <input 
                  id="notifyOnLogout" 
                  v-model="settings.notifyOnLogout" 
                  type="checkbox" 
                  class="focus:ring-wa-teal h-4 w-4 text-wa-teal border-gray-300 rounded"
                />
              </div>
              <div class="ml-3 text-sm">
                <label for="notifyOnLogout" class="font-medium text-gray-700">Notify on WhatsApp Logout</label>
                <p class="text-gray-500">Send a notification when any WhatsApp account logs out.</p>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <div class="relative flex items-start">
              <div class="flex items-center h-5">
                <input 
                  id="notifyOnFailedMessages" 
                  v-model="settings.notifyOnFailedMessages" 
                  type="checkbox" 
                  class="focus:ring-wa-teal h-4 w-4 text-wa-teal border-gray-300 rounded"
                />
              </div>
              <div class="ml-3 text-sm">
                <label for="notifyOnFailedMessages" class="font-medium text-gray-700">Notify on Failed Messages</label>
                <p class="text-gray-500">Send a notification when OTP messages fail to send after all retries.</p>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <label for="fallbackAccountId" class="block text-sm font-medium text-gray-700 mb-1">
              Fallback WhatsApp Account
            </label>
            <select 
              id="fallbackAccountId" 
              v-model="settings.fallbackAccountId" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
            >
              <option value="">None (Use any available account)</option>
              <option v-for="account in connectedAccounts" :key="account.id" :value="account.id">
                {{ account.name }} ({{ account.phoneNumber || 'No phone number' }})
              </option>
            </select>
            <p class="mt-1 text-sm text-gray-500">
              This account will be used to send notifications and as a fallback for failed messages.
            </p>
          </div>

          <div class="flex justify-end">
            <button 
              type="submit" 
              :disabled="loading"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal"
            >
              <span v-if="loading">Saving...</span>
              <span v-else>Save Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Account Security -->
    <div class="bg-white rounded-lg shadow overflow-hidden mb-6">
      <div class="px-6 py-4 border-b border-gray-200">
        <h2 class="text-lg font-medium text-gray-900">Account Security</h2>
      </div>
      <div class="p-6">
        <form @submit.prevent="changePassword">
          <div class="mb-6">
            <label for="currentPassword" class="block text-sm font-medium text-gray-700 mb-1">
              Current Password
            </label>
            <input 
              id="currentPassword" 
              v-model="passwordForm.currentPassword" 
              type="password" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
              placeholder="Enter your current password"
            />
          </div>

          <div class="mb-6">
            <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <input 
              id="newPassword" 
              v-model="passwordForm.newPassword" 
              type="password" 
              required
              minlength="6"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
              placeholder="Enter your new password (min 6 characters)"
            />
          </div>

          <div class="mb-6">
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password
            </label>
            <input 
              id="confirmPassword" 
              v-model="passwordForm.confirmPassword" 
              type="password" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
              placeholder="Confirm your new password"
            />
            <p v-if="passwordForm.newPassword && passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword" class="mt-1 text-sm text-red-600">
              Passwords do not match
            </p>
          </div>

          <div class="flex justify-end">
            <button 
              type="submit" 
              :disabled="passwordLoading || !isPasswordFormValid"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="passwordLoading">Changing Password...</span>
              <span v-else>Change Password</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- System Information -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200">
        <h2 class="text-lg font-medium text-gray-900">System Information</h2>
      </div>
      <div class="p-6">
        <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
          <div>
            <dt class="text-sm font-medium text-gray-500">Version</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ systemInfo.version || '1.0.0' }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">WhatsApp Web.js Version</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ systemInfo.whatsappWebJsVersion || 'Unknown' }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Node.js Version</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ systemInfo.nodeVersion || 'Unknown' }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Database</dt>
            <dd class="mt-1 text-sm text-gray-900">SQLite</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Queue System</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ systemInfo.queueSystem || 'Bull.js' }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Server Uptime</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ formatUptime(systemInfo.uptime) }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      settings: {
        adminNotificationNumber: '',
        notifyOnLogout: true,
        notifyOnFailedMessages: true,
        fallbackAccountId: ''
      },
      passwordForm: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      connectedAccounts: [],
      systemInfo: {
        whatsappWebJsVersion: '',
        nodeVersion: '',
        queueSystem: 'Bull.js',
        uptime: 0
      },
      loading: false,
      passwordLoading: false
    }
  },
  computed: {
    isPasswordFormValid() {
      return this.passwordForm.currentPassword && 
             this.passwordForm.newPassword && 
             this.passwordForm.confirmPassword &&
             this.passwordForm.newPassword === this.passwordForm.confirmPassword &&
             this.passwordForm.newPassword.length >= 6
    }
  },
  mounted() {
    this.fetchSettings()
    this.fetchAccounts()
    this.fetchSystemInfo()
  },
  methods: {
    async fetchSettings() {
      try {
        const { data } = await this.$axios.get('/admin/settings')
        this.settings = {
          adminNotificationNumber: data.adminNotificationNumber || '',
          notifyOnLogout: data.notifyOnLogout !== false, // Default to true if not set
          notifyOnFailedMessages: data.notifyOnFailedMessages !== false, // Default to true if not set
          fallbackAccountId: data.fallbackAccountId || ''
        }
      } catch (error) {
        console.error('Error fetching settings:', error)
      }
    },
    async fetchAccounts() {
      try {
        const { data } = await this.$axios.get('/admin/whatsapp-accounts')
        // Filter only connected accounts
        this.connectedAccounts = data.accounts.filter(account => account.status === 'connected')
      } catch (error) {
        console.error('Error fetching accounts:', error)
      }
    },
    async fetchSystemInfo() {
      try {
        const { data } = await this.$axios.get('/admin/system-info')
        this.systemInfo = data
      } catch (error) {
        console.error('Error fetching system info:', error)
      }
    },
    async saveNotificationSettings() {
      try {
        this.loading = true
        
        await this.$axios.put('/admin/settings', this.settings)
        
        this.$toast.success('Settings saved successfully')
      } catch (error) {
        console.error('Error saving settings:', error)
        this.$toast.error('Failed to save settings')
      } finally {
        this.loading = false
      }
    },
    async changePassword() {
      try {
        this.passwordLoading = true
        
        await this.$axios.put('/auth/change-password', {
          currentPassword: this.passwordForm.currentPassword,
          newPassword: this.passwordForm.newPassword
        })
        
        this.$toast.success('Password changed successfully')
        
        // Reset form
        this.passwordForm = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }
      } catch (error) {
        console.error('Error changing password:', error)
        const message = error.response?.data?.message || 'Failed to change password'
        this.$toast.error(message)
      } finally {
        this.passwordLoading = false
      }
    },
    formatUptime(seconds) {
      if (!seconds && seconds !== 0) return 'Unknown'
      
      const days = Math.floor(seconds / (3600 * 24))
      const hours = Math.floor((seconds % (3600 * 24)) / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      
      let uptime = ''
      if (days > 0) uptime += `${days} day${days > 1 ? 's' : ''} `
      if (hours > 0 || days > 0) uptime += `${hours} hour${hours > 1 ? 's' : ''} `
      uptime += `${minutes} minute${minutes > 1 ? 's' : ''}`
      
      return uptime
    }
  }
}
</script>