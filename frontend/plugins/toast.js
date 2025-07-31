import Vue from 'vue'

const ToastPlugin = {
  install(Vue) {
    // Create a new Vue instance for toast notifications
    const ToastConstructor = Vue.extend({
      data() {
        return {
          toasts: []
        }
      },
      methods: {
        show(message, type = 'info', duration = 3000) {
          const id = Date.now()
          this.toasts.push({ id, message, type, duration })
          
          // Auto remove after duration
          setTimeout(() => {
            this.remove(id)
          }, duration)
          
          return id
        },
        remove(id) {
          const index = this.toasts.findIndex(toast => toast.id === id)
          if (index !== -1) {
            this.toasts.splice(index, 1)
          }
        },
        success(message, duration) {
          return this.show(message, 'success', duration)
        },
        error(message, duration) {
          return this.show(message, 'error', duration)
        },
        info(message, duration) {
          return this.show(message, 'info', duration)
        },
        warning(message, duration) {
          return this.show(message, 'warning', duration)
        }
      },
      render(h) {
        return h('div', {
          class: 'toast-container fixed top-4 right-4 z-50 flex flex-col space-y-2'
        }, this.toasts.map(toast => {
          const typeClasses = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500',
            warning: 'bg-yellow-500'
          }
          
          return h('div', {
            key: toast.id,
            class: `toast px-4 py-3 rounded-lg shadow-lg text-white ${typeClasses[toast.type] || 'bg-gray-700'} flex items-center justify-between`,
            style: {
              minWidth: '250px',
              maxWidth: '400px'
            }
          }, [
            h('span', {}, toast.message),
            h('button', {
              class: 'ml-2 text-white hover:text-gray-200 focus:outline-none',
              on: {
                click: () => this.remove(toast.id)
              }
            }, '×')
          ])
        }))
      }
    })
    
    // Create and mount toast container
    const toast = new ToastConstructor()
    toast.$mount()
    document.body.appendChild(toast.$el)
    
    // Add toast methods to Vue prototype
    Vue.prototype.$toast = {
      show: toast.show.bind(toast),
      success: toast.success.bind(toast),
      error: toast.error.bind(toast),
      info: toast.info.bind(toast),
      warning: toast.warning.bind(toast)
    }
  }
}

Vue.use(ToastPlugin)