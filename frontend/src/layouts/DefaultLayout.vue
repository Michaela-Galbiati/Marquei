<template>
  <div class="min-h-screen bg-slate-50">

    <!-- HEADER -->
    <header class="bg-white border-b border-slate-200 shadow-sm">

      <div class="w-full px-4 sm:px-8 h-16 flex items-center justify-between">

        <!-- LOGO -->
        <div class="flex items-center gap-3">

          <div
            class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm"
          >
            M
          </div>

          <div>
            <h1 class="font-bold text-slate-800 text-lg leading-none">
              Marquei
            </h1>

          </div>

        </div>

     <!-- USER -->
<div class="flex items-center gap-4">

  <div class="text-right">
    <p class="text-sm text-slate-500">
      Seja bem-vindo(a)
    </p>

    <p class="font-semibold text-slate-800">
      {{ auth.user?.name }}
    </p>
  </div>

  <!-- DIVISÓRIA -->
  <div class="h-8 w-px bg-slate-300"></div>

  <!-- Sair -->
  <button
    @click="logout"
    class="bg-red-50 text-red-600 border border-red-100 px-4 py-2 rounded-xl hover:bg-red-100 transition"
  >
    Sair
  </button>

</div>

      </div>

    </header>

    <!-- PAGE -->
    <main class="w-full p-4 sm:p-8">
      <router-view />
    </main>

  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

function logout() {
  auth.logout?.()

  localStorage.removeItem('token')
  localStorage.removeItem('user')

  router.push('/')
}
</script>