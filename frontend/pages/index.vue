<template>
  <div>
    <!-- This page will redirect to dashboard if authenticated, or login if not -->
  </div>
</template>

<script>
export default {
  middleware: 'auth',
  layout: 'default',
  mounted() {
    // Redirect to dashboard if authenticated
    this.$router.push('/dashboard')
  }
}
</script>