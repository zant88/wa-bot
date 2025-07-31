<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">API Keys</h1>
      <button @click="showAddKeyModal = true" class="px-4 py-2 bg-wa-teal text-white rounded hover:bg-wa-dark transition">
        Create New API Key
      </button>
    </div>

    <!-- API Keys Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">API Key</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created By</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Used</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="apiKey in apiKeys" :key="apiKey.id">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ apiKey.name }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div class="flex items-center">
                  <span class="font-mono">{{ maskApiKey(apiKey.key) }}</span>
                  <button @click="copyApiKey(apiKey.key)" class="ml-2 text-gray-400 hover:text-gray-600">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="{
                  'px-2 py-1 text-xs font-semibold rounded-full': true,
                  'bg-green-100 text-green-800': apiKey.isActive,
                  'bg-red-100 text-red-800': !apiKey.isActive
                }">
                  {{ apiKey.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ apiKey.createdBy }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(apiKey.lastUsed) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                  <button 
                    @click="toggleApiKeyStatus(apiKey)" 
                    :class="{
                      'text-yellow-600 hover:text-yellow-900': apiKey.isActive,
                      'text-green-600 hover:text-green-900': !apiKey.isActive
                    }"
                  >
                    {{ apiKey.isActive ? 'Deactivate' : 'Activate' }}
                  </button>
                  <button 
                    @click="confirmDeleteApiKey(apiKey)" 
                    class="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="apiKeys.length === 0">
              <td colspan="6" class="px-6 py-4 text-center text-sm text-gray-500">
                No API keys found. Create your first API key to allow external systems to send OTP messages.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add API Key Modal -->
    <div v-if="showAddKeyModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div class="p-6">
          <h2 class="text-xl font-semibold mb-4">Create New API Key</h2>
          <form @submit.prevent="createApiKey">
            <div class="mb-4">
              <label for="keyName" class="block text-sm font-medium text-gray-700 mb-1">API Key Name</label>
              <input 
                id="keyName" 
                v-model="newApiKey.name" 
                type="text" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-wa-teal focus:border-wa-teal"
                placeholder="e.g. Production, Testing, etc."
              />
            </div>
            <div class="flex justify-end space-x-3">
              <button 
                type="button" 
                @click="showAddKeyModal = false"
                class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
                Cancel
              </button>
              <button 
                type="submit"
                :disabled="loading"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
                <span v-if="loading">Creating...</span>
                <span v-else>Create API Key</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- New API Key Modal -->
    <div v-if="newlyCreatedKey" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div class="p-6">
          <h2 class="text-xl font-semibold mb-4">API Key Created</h2>
          <div class="mb-6">
            <p class="text-sm text-gray-600 mb-2">Your new API key has been created. Please copy it now as you won't be able to see it again.</p>
            <div class="bg-gray-50 p-3 rounded border border-gray-200 font-mono break-all">
              {{ newlyCreatedKey }}
            </div>
          </div>
          <div class="flex justify-end space-x-3">
            <button 
              @click="copyApiKey(newlyCreatedKey)" 
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
              Copy to Clipboard
            </button>
            <button 
              @click="newlyCreatedKey = null"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
              Done
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div class="p-6">
          <h2 class="text-xl font-semibold mb-4">Delete API Key</h2>
          <p class="mb-4 text-gray-600">Are you sure you want to delete the API key <strong>{{ apiKeyToDelete?.name }}</strong>? This action cannot be undone and any systems using this key will no longer be able to send OTP messages.</p>
          <div class="flex justify-end space-x-3">
            <button 
              type="button" 
              @click="showDeleteModal = false"
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
              Cancel
            </button>
            <button 
              type="button"
              @click="deleteApiKey"
              :disabled="loading"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
              <span v-if="loading">Deleting...</span>
              <span v-else>Delete API Key</span>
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
      apiKeys: [],
      showAddKeyModal: false,
      showDeleteModal: false,
      apiKeyToDelete: null,
      newlyCreatedKey: null,
      newApiKey: {
        name: ''
      },
      loading: false
    }
  },
  mounted() {
    this.fetchApiKeys()
  },
  methods: {
    async fetchApiKeys() {
      try {
        const { data } = await this.$axios.get('/admin/api-keys')
        this.apiKeys = data.apiKeys
      } catch (error) {
        console.error('Error fetching API keys:', error)
      }
    },
    maskApiKey(key) {
      if (!key) return ''
      return key.substring(0, 8) + '...' + key.substring(key.length - 4)
    },
    async copyApiKey(key) {
      try {
        await navigator.clipboard.writeText(key)
        this.$toast.success('API key copied to clipboard')
      } catch (error) {
        console.error('Error copying to clipboard:', error)
        this.$toast.error('Failed to copy API key')
      }
    },
    async createApiKey() {
      try {
        this.loading = true
        
        const { data } = await this.$axios.post('/admin/api-keys', {
          name: this.newApiKey.name
        })
        
        // Store the newly created key to show in the modal
        this.newlyCreatedKey = data.key
        
        // Reset form
        this.newApiKey.name = ''
        
        // Close modal
        this.showAddKeyModal = false
        
        // Refresh API keys list
        this.fetchApiKeys()
      } catch (error) {
        console.error('Error creating API key:', error)
      } finally {
        this.loading = false
      }
    },
    confirmDeleteApiKey(apiKey) {
      this.apiKeyToDelete = apiKey
      this.showDeleteModal = true
    },
    async deleteApiKey() {
      if (!this.apiKeyToDelete) return
      
      try {
        this.loading = true
        await this.$axios.delete(`/admin/api-keys/${this.apiKeyToDelete.id}`)
        
        // Remove API key from list
        this.apiKeys = this.apiKeys.filter(k => k.id !== this.apiKeyToDelete.id)
        
        // Close modal
        this.showDeleteModal = false
        this.apiKeyToDelete = null
      } catch (error) {
        console.error('Error deleting API key:', error)
      } finally {
        this.loading = false
      }
    },
    async toggleApiKeyStatus(apiKey) {
      try {
        await this.$axios.put(`/admin/api-keys/${apiKey.id}`, {
          isActive: !apiKey.isActive
        })
        
        // Update API key status in the list
        const index = this.apiKeys.findIndex(k => k.id === apiKey.id)
        if (index !== -1) {
          this.apiKeys[index].isActive = !apiKey.isActive
        }
      } catch (error) {
        console.error('Error updating API key status:', error)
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