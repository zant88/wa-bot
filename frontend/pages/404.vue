<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
    <div class="text-center">
      <h1 class="text-9xl font-bold text-wa-teal">404</h1>
      <h2 class="text-2xl font-semibold mt-4 mb-6">Page Not Found</h2>
      <p class="text-gray-600 mb-8">The page you are looking for doesn't exist or has been moved.</p>
      <nuxt-link 
        to="/" 
        class="px-6 py-3 bg-wa-teal text-white font-medium rounded-md hover:bg-wa-dark transition-colors duration-300"
      >
        Return Home
      </nuxt-link>
    </div>
  </div>
</template>

<script>
export default {
  layout: 'empty',
  head() {
    return {
      title: 'Page Not Found - WhatsApp OTP System'
    }
  }
}
</script>