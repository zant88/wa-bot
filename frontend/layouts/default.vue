<template>
  <div class="min-h-screen bg-gray-100">
    <nav v-if="$auth.loggedIn" class="bg-wa-dark text-white shadow-md">
      <div class="container mx-auto px-4">
        <div class="flex justify-between items-center py-3">
          <div class="flex items-center">
            <span class="text-xl font-bold">WhatsApp OTP Bot</span>
          </div>
          <div class="flex items-center space-x-4">
            <span>{{ $auth.user.username }}</span>
            <button @click="logout" class="px-3 py-1 rounded bg-wa-teal hover:bg-opacity-80 transition">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>

    <div v-if="$auth.loggedIn" class="flex">
      <!-- Sidebar -->
      <div class="w-64 bg-white shadow-md h-screen sticky top-0">
        <div class="py-4 px-3">
          <div class="mb-3 px-4 text-sm text-gray-600 uppercase font-semibold">Main</div>
          <ul>
            <li>
              <nuxt-link to="/dashboard" class="block px-4 py-2 rounded hover:bg-gray-100 transition" 
                :class="{ 'bg-gray-100 text-wa-teal': $route.path === '/dashboard' }">
                Dashboard
              </nuxt-link>
            </li>
            <li>
              <nuxt-link to="/accounts" class="block px-4 py-2 rounded hover:bg-gray-100 transition"
                :class="{ 'bg-gray-100 text-wa-teal': $route.path === '/accounts' }">
                WhatsApp Accounts
              </nuxt-link>
            </li>
            <li>
              <nuxt-link to="/messages" class="block px-4 py-2 rounded hover:bg-gray-100 transition"
                :class="{ 'bg-gray-100 text-wa-teal': $route.path === '/messages' }">
                OTP Messages
              </nuxt-link>
            </li>
            <li>
              <nuxt-link to="/api-keys" class="block px-4 py-2 rounded hover:bg-gray-100 transition"
                :class="{ 'bg-gray-100 text-wa-teal': $route.path === '/api-keys' }">
                API Keys
              </nuxt-link>
            </li>
            <li>
              <nuxt-link to="/settings" class="block px-4 py-2 rounded hover:bg-gray-100 transition"
                :class="{ 'bg-gray-100 text-wa-teal': $route.path === '/settings' }">
                Settings
              </nuxt-link>
            </li>
          </ul>
        </div>
      </div>

      <!-- Main content -->
      <div class="flex-1 p-6">
        <Nuxt />
      </div>
    </div>

    <!-- Full width content for auth pages -->
    <div v-else>
      <Nuxt />
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    async logout() {
      await this.$auth.logout()
    }
  }
}
</script>