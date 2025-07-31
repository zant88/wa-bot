<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8 text-center">
      <div>
        <img class="mx-auto h-24 w-auto" src="~/assets/whatsapp-logo.svg" alt="WhatsApp OTP Bot" />
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {{ error.statusCode === 404 ? 'Page not found' : 'An error occurred' }}
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          {{ error.message }}
        </p>
      </div>
      <div>
        <nuxt-link to="/" class="text-wa-teal hover:text-wa-dark">
          Return to home page
        </nuxt-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: ['error'],
  layout: 'empty' // You can create an empty layout with just the error content
}
</script>