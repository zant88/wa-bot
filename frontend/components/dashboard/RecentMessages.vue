<template>
  <div class="bg-white shadow rounded-lg overflow-hidden">
    <div class="px-4 py-5 sm:px-6 flex justify-between items-center">
      <h3 class="text-lg leading-6 font-medium text-gray-900">Recent Messages</h3>
      <nuxt-link to="/messages" class="text-sm font-medium text-wa-teal hover:text-wa-dark">
        View all
      </nuxt-link>
    </div>
    <div class="border-t border-gray-200">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipient</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Account</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="message in messages" :key="message.id">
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
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatTime(message.createdAt) }}</td>
            </tr>
            <tr v-if="messages.length === 0">
              <td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">
                No messages found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    messages: {
      type: Array,
      default: () => []
    },
    accounts: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    getAccountName(accountId) {
      if (!accountId) return 'N/A'
      const account = this.accounts.find(a => a.id === accountId)
      return account ? account.name : 'Unknown'
    },
    formatTime(dateString) {
      if (!dateString) return 'N/A'
      
      const date = new Date(dateString)
      const now = new Date()
      const diffMs = now - date
      const diffMins = Math.floor(diffMs / 60000)
      const diffHours = Math.floor(diffMins / 60)
      const diffDays = Math.floor(diffHours / 24)
      
      if (diffMins < 1) {
        return 'Just now'
      } else if (diffMins < 60) {
        return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`
      } else if (diffHours < 24) {
        return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
      } else if (diffDays < 7) {
        return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
      } else {
        return date.toLocaleDateString()
      }
    }
  }
}
</script>