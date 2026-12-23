<template>
  <main class="min-h-screen grid lg:grid-cols-2 bg-slate-50">
    <section class="relative overflow-hidden bg-slate-950 text-white p-8 sm:p-12 lg:p-20 flex flex-col justify-between gap-12">
      <div class="flex items-center gap-3">
        <span class="grid place-items-center rounded-xl bg-blue-500 w-11 h-11 font-bold text-xl">M</span>
        <span class="text-2xl font-semibold tracking-tight">Marquei<span class="text-blue-400">.</span></span>
      </div>
      <div class="relative max-w-xl">
        <p class="uppercase text-xs tracking-widest text-blue-300 font-semibold mb-5">Agendamento inteligente</p>
        <h1 class="text-4xl sm:text-5xl lg:text-6xl leading-tight font-semibold tracking-tight">Organize seu tempo. <span class="text-blue-300">Cuide de cada horário.</span></h1>
        <p class="text-slate-300 mt-6 max-w-md text-lg">Uma agenda digital para conectar clientes, profissionais e gestores de salões e clínicas de estética.</p>
        <div class="mt-10 grid sm:grid-cols-3 gap-3 text-sm">
          <div v-for="item in features" :key="item" class="rounded-xl border border-slate-700 p-4 text-slate-200">{{ item }}</div>
        </div>
      </div>
      <p class="text-sm text-slate-400">Projeto demonstrativo · Michaela Galbiati</p>
    </section>
    <section class="flex items-center justify-center p-6 sm:p-12">
      <form class="w-full max-w-md bg-white p-7 sm:p-10 rounded-3xl border border-slate-200 shadow-sm" @submit.prevent="login">
        <p class="text-sm font-medium text-blue-700 mb-3">Acesso à plataforma</p>
        <h2 class="text-3xl font-semibold tracking-tight text-slate-900">Bem-vindo de volta</h2>
        <p class="text-slate-500 mt-2 mb-7">Entre com sua conta para continuar.</p>
        <label class="block text-sm font-medium text-slate-700" for="email">E-mail</label>
        <input id="email" v-model.trim="email" required type="email" autocomplete="email" placeholder="seu@email.com" class="field" />
        <label class="block text-sm font-medium text-slate-700" for="password">Senha</label>
        <input id="password" v-model="password" required type="password" autocomplete="current-password" class="field" />
        <p v-if="error" role="alert" class="bg-red-50 text-red-800 p-3 rounded-lg mb-4 text-sm">{{ error }}</p>
        <button :disabled="loading" class="w-full bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-xl font-semibold disabled:opacity-60 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          {{ loading ? 'Entrando…' : 'Entrar' }}
        </button>
        <p v-if="!publicDemo" class="text-center text-sm mt-6 text-slate-600">Não tem conta? <router-link to="/register" class="text-blue-700 font-semibold underline">Criar conta</router-link></p>
      <p v-if="publicDemo" class="text-sm text-slate-600 mt-6">Demonstração com contas fictícias; não informe dados reais.</p>
      </form>
    </section>
  </main>
</template>
<script setup>
import { ref } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const publicDemo = import.meta.env.VITE_PUBLIC_DEMO_MODE === "true"
const features = ['Agenda de clientes', 'Gestão de horários', 'Painel de gestão']
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const auth = useAuthStore()
const router = useRouter()

async function login() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    const res = await api.post('/auth/login', { email: email.value, password: password.value })
    auth.login(res.data.user, res.data.access_token)
    const paths = { MANAGER: '/manager/dashboard', CUSTOMER: '/customer/appointments', PROFESSIONAL: '/professional/dashboard' }
    await router.push(paths[auth.role] || '/')
  } catch (err) {
    error.value = err?.response?.status === 401 ? 'E-mail ou senha inválidos.' : 'Não foi possível conectar. Verifique a conexão e tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
<style scoped>
.field { @apply block w-full mt-2 mb-5 rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500; }
</style>
