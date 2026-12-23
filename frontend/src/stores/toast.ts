import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', {
  state: () => ({
    message: '',
    type: 'success', // success | error | info
    visible: false,
  }),

  actions: {
    show(message: string | { message: string; type: 'success' | 'error' | 'info' }, type: 'success' | 'error' | 'info' = 'success') {
      this.message = typeof message === 'string' ? message : message.message
      this.type = typeof message === 'string' ? type : message.type
      this.visible = true

      setTimeout(() => {
        this.visible = false
      }, 3000)
    },
  },
})