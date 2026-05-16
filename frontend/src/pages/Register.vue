<template>
  <div class="min-h-screen flex">

    <!-- LADO ESQUERDO (branding) -->
    <div class="hidden md:flex w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 text-white items-center justify-center p-10">
      <div class="max-w-md">
        <h1 class="text-5xl font-bold mb-4 tracking-tight">
          MARQUEI
        </h1>

        <p class="text-blue-100 text-lg">
          Crie sua conta e comece a gerenciar seus agendamentos de forma simples e moderna
        </p>
      </div>
    </div>

    <!-- LADO DIREITO (form) -->
    <div class="w-full md:w-1/2 flex items-center justify-center bg-blue-50 px-4">

      <div class="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl border border-blue-100">

        <h1 class="text-3xl font-semibold text-gray-800 mb-2">
          Criar conta
        </h1>

        <p class="text-sm text-gray-500 mb-6">
          Preencha os dados para continuar
        </p>

        <!-- NAME -->
        <label class="text-sm text-gray-600">Nome</label>
        <input
          v-model="name"
          class="input"
          placeholder="Seu nome"
        />

        <!-- EMAIL -->
        <label class="text-sm text-gray-600">Email</label>
        <input
          v-model="email"
          class="input"
          placeholder="seu@email.com"
        />

        <!-- PASSWORD -->
        <label class="text-sm text-gray-600">Senha</label>
        <input
          v-model="password"
          type="password"
          class="input"
          placeholder="••••••••"
        />

        <!-- ROLE -->
        <label class="text-sm text-gray-600">Tipo de conta</label>
        <select v-model="role" class="input">
          <option value="CUSTOMER">Cliente</option>
          <option value="PROFESSIONAL">Profissional</option>
        </select>

        <!-- BUTTON -->
        <button @click="register" class="btn">
          Criar conta
        </button>

        <!-- LOGIN LINK -->
        <p class="text-center text-sm mt-6 text-gray-500">
          Já tem conta?
          <router-link to="/" class="text-blue-600 font-semibold hover:underline">
            Entrar
          </router-link>
        </p>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '../services/api'
import { useRouter } from 'vue-router'

const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const role = ref('CUSTOMER')

async function register() {
  try {
    await api.post('/auth/register', {
      name: name.value,
      email: email.value,
      password: password.value,
      role: role.value,
    })

    router.push('/')
  } catch (err) {
    alert('Erro ao criar conta')
  }
}
</script>

<style scoped>
.input {
  @apply w-full px-4 py-3 mb-4 border border-gray-200 rounded-xl
         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
         transition;
}

.btn {
  @apply w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl
         hover:from-blue-700 hover:to-blue-800 transition shadow-md font-medium;
}
</style>