<template>
  <div class="min-h-screen flex">

    <!-- LADO ESQUERDO -->
    <div class="hidden md:flex w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 text-white items-center justify-center p-10">
      <div class="max-w-md">
        <h1 class="text-5xl font-bold mb-4 tracking-tight">MARQUEI</h1>
        <p class="text-blue-100 text-lg">
          Plataforma moderna de agendamentos para salões e clínicas
        </p>
      </div>
    </div>

    <!-- LADO DIREITO -->
    <div class="w-full md:w-1/2 flex items-center justify-center bg-blue-50">

      <div class="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl border border-blue-100">

        <h2 class="text-3xl font-semibold mb-2 text-gray-800">
          Bem-vindo de volta
        </h2>

        <p class="text-gray-500 mb-6 text-sm">
          Faça login para continuar
        </p>

        <!-- EMAIL -->
        <label class="text-sm text-gray-600">E-mail</label>
        <input
          v-model="email"
          type="email"
          placeholder="seu@email.com"
          class="w-full mt-1 mb-4 px-4 py-3 border border-gray-200 rounded-xl
                 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                 transition"
        />

        <!-- SENHA -->
        <label class="text-sm text-gray-600">Senha</label>
        <input
          v-model="password"
          type="password"
          placeholder="••••••••"
          class="w-full mt-1 mb-6 px-4 py-3 border border-gray-200 rounded-xl
                 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                 transition"
        />

        <!-- BOTÃO -->
        <button
          @click="login"
          class="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl
                 hover:from-blue-700 hover:to-blue-800 transition shadow-md font-medium"
        >
          Entrar
        </button>

        <!-- LINK -->
        <p class="text-center text-sm mt-6 text-gray-500">
          Não tem conta?
          <router-link to="/register" class="text-blue-600 font-semibold hover:underline">
            Criar conta
          </router-link>
        </p>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')

const auth = useAuthStore()
const router = useRouter()

async function login() {
  try {
    const res = await api.post('/auth/login', {
      email: email.value,
      password: password.value,
    })

    auth.login(res.data.user, res.data.access_token)

    // espera state atualizar
    await router.isReady()

    if (auth.role === 'MANAGER')
      return router.push('/manager/dashboard')

    if (auth.role === 'CUSTOMER')
      return router.push('/customer/appointments')

    if (auth.role === 'PROFESSIONAL')
      return router.push('/professional/dashboard')

  } catch (err) {
    alert('Login inválido')
  }

}
</script>