module.exports = {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}',
  ],
  theme: {
    extend: {
      colors: {
        'wa-green': '#25D366',
        'wa-teal': '#128C7E',
        'wa-blue': '#34B7F1',
        'wa-dark': '#075E54'
      }
    },
  },
  plugins: [],
}