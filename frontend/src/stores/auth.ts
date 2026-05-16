import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '',
    user: null as any,
  }),

  getters: {
    role: (state) => state.user?.role,
    isLogged: (state) => !!state.token,
  },

  actions: {
    login(user: any, token: string) {
      this.user = user
      this.token = token

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    },

    load() {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')

      if (token) this.token = token
      if (user) this.user = JSON.parse(user)
    },

    logout() {
      this.token = ''
      this.user = null
      localStorage.clear()
    },
  },
})