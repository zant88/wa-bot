<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
      <div class="text-center">
        <h2 class="mt-6 text-3xl font-extrabold text-gray-900">
          {{ setupRequired ? 'Setup Admin Account' : 'Sign in to your account' }}
        </h2>
        <p class="mt-2 text-sm text-gray-600">
          {{ setupRequired ? 'Create your first admin account to get started' : 'Enter your credentials to access the dashboard' }}
        </p>
      </div>

      <!-- Setup Wizard -->
      <div v-if="setupRequired" class="mt-8">
        <div v-if="setupStep === 1">
          <form @submit.prevent="setupAdmin" class="space-y-6">
            <div>
              <label for="username" class="block text-sm font-medium text-gray-700">Username</label>
              <div class="mt-1">
                <input id="username" v-model="setupForm.username" name="username" type="text" required
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-wa-teal focus:border-wa-teal sm:text-sm" />
              </div>
            </div>

            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
              <div class="mt-1">
                <input id="email" v-model="setupForm.email" name="email" type="email" required
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-wa-teal focus:border-wa-teal sm:text-sm" />
              </div>
            </div>

            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
              <div class="mt-1">
                <input id="password" v-model="setupForm.password" name="password" type="password" required
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-wa-teal focus:border-wa-teal sm:text-sm" />
              </div>
            </div>

            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700">Confirm Password</label>
              <div class="mt-1">
                <input id="confirmPassword" v-model="setupForm.confirmPassword" name="confirmPassword" type="password" required
                  class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-wa-teal focus:border-wa-teal sm:text-sm" />
              </div>
            </div>

            <div>
              <button type="submit" :disabled="loading"
                class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
                <span v-if="loading">Setting up...</span>
                <span v-else>Create Admin Account</span>
              </button>
            </div>
          </form>
        </div>

        <div v-if="setupStep === 2" class="space-y-6">
          <div class="bg-green-50 border border-green-200 rounded-md p-4">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-green-800">Setup Completed Successfully</h3>
                <div class="mt-2 text-sm text-green-700">
                  <p>Your admin account has been created. You can now sign in to access the dashboard.</p>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 border border-gray-200 rounded-md p-4">
            <h3 class="text-sm font-medium text-gray-800">Your API Key</h3>
            <p class="mt-1 text-sm text-gray-600">Save this API key for your applications to use. It won't be shown again.</p>
            <div class="mt-2 flex">
              <input type="text" readonly :value="apiKey" class="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" />
              <button @click="copyApiKey" class="ml-2 px-3 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark">
                Copy
              </button>
            </div>
          </div>

          <div>
            <button @click="goToLogin" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
              Go to Login
            </button>
          </div>
        </div>
      </div>

      <!-- Login Form -->
      <div v-else class="mt-8">
        <form @submit.prevent="login" class="space-y-6">
          <div>
            <label for="login-username" class="block text-sm font-medium text-gray-700">Username</label>
            <div class="mt-1">
              <input id="login-username" v-model="loginForm.username" name="username" type="text" required
                class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-wa-teal focus:border-wa-teal sm:text-sm" />
            </div>
          </div>

          <div>
            <label for="login-password" class="block text-sm font-medium text-gray-700">Password</label>
            <div class="mt-1">
              <input id="login-password" v-model="loginForm.password" name="password" type="password" required
                class="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-wa-teal focus:border-wa-teal sm:text-sm" />
            </div>
          </div>

          <div>
            <button type="submit" :disabled="loading"
              class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wa-teal hover:bg-wa-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wa-teal">
              <span v-if="loading">Signing in...</span>
              <span v-else>Sign in</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Error Alert -->
      <div v-if="error" class="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">Error</h3>
            <div class="mt-2 text-sm text-red-700">
              <p>{{ error }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  auth: false,
  data() {
    return {
      setupRequired: false,
      setupStep: 1,
      apiKey: '',
      setupForm: {
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      },
      loginForm: {
        username: '',
        password: ''
      },
      loading: false,
      error: null
    }
  },
  async mounted() {
    try {
      const { data } = await this.$axios.get('/auth/check-setup')
      this.setupRequired = data.setupRequired
    } catch (error) {
      console.error('Error checking setup status:', error)
      this.error = 'Error checking setup status. Please try again.'
    }
  },
  methods: {
    async setupAdmin() {
      this.error = null
      this.loading = true

      // Validate passwords match
      if (this.setupForm.password !== this.setupForm.confirmPassword) {
        this.error = 'Passwords do not match'
        this.loading = false
        return
      }

      try {
        const { data } = await this.$axios.post('/auth/setup', {
          username: this.setupForm.username,
          email: this.setupForm.email,
          password: this.setupForm.password
        })

        // Store API key for display
        this.apiKey = data.apiKey

        // Move to next step
        this.setupStep = 2
      } catch (error) {
        console.error('Error during setup:', error)
        this.error = error.response?.data?.message || 'Error during setup. Please try again.'
      } finally {
        this.loading = false
      }
    },
    copyApiKey() {
      navigator.clipboard.writeText(this.apiKey)
        .then(() => {
          alert('API key copied to clipboard')
        })
        .catch(err => {
          console.error('Could not copy API key:', err)
        })
    },
    goToLogin() {
      this.setupRequired = false
      this.loginForm.username = this.setupForm.username
    },
    async login() {
      this.error = null
      this.loading = true
      console.log('Login attempt with:', this.loginForm.username)

      try {
        console.log('Calling $auth.loginWith...')
        const response = await this.$auth.loginWith('local', {
          data: {
            username: this.loginForm.username,
            password: this.loginForm.password
          }
        })
        console.log('Login successful, response:', response)
        console.log('Auth state after login:', this.$auth.loggedIn, this.$auth.user)
        console.log('Redirecting to dashboard...')
        this.$router.push('/dashboard')
      } catch (error) {
        console.error('Error during login:', error)
        this.error = error.response?.data?.message || 'Invalid username or password'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>