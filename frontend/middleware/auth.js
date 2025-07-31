export default function ({ store, redirect, route }) {
  // If the user is not authenticated
  if (!store.state.auth.loggedIn) {
    // If not on login page, redirect to login
    if (route.path !== '/login') {
      return redirect('/login')
    }
  } else {
    // If user is authenticated and tries to access login page
    if (route.path === '/login') {
      return redirect('/dashboard')
    }
  }
}