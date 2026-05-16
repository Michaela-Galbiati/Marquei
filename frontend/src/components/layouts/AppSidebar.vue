<template>
  <aside class="w-64 bg-white shadow p-4">

    <h1 class="text-xl font-bold mb-6">Marquei</h1>

    <nav class="flex flex-col gap-2">

      <router-link v-if="isManager" to="/dashboard">Dashboard</router-link>

      <router-link to="/appointments">
        Agendamentos
      </router-link>

      <router-link v-if="isCustomer || isManager" to="/create">
        Novo Agendamento
      </router-link>

    </nav>

  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()

const isManager = computed(() => auth.role === 'MANAGER')
const isCustomer = computed(() => auth.role === 'CUSTOMER')
</script>