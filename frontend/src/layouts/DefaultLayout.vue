<template>
  <div class="min-h-screen bg-slate-50">
    <a href="#main-content" class="skip-link">Pular para o conteúdo</a>
    <header class="bg-white border-b border-slate-200 shadow-sm">
      <div class="max-w-[1536px] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <RouterLink v-if="links.length" :to="links[0].to" class="flex items-center gap-3 font-bold text-slate-800 text-lg">
          <span class="w-10 h-10 rounded-xl bg-blue-700 flex items-center justify-center text-white font-bold text-lg" aria-hidden="true">M</span>
          Marquei
        </RouterLink>
        <div class="flex items-center gap-3 min-w-0">
          <div class="text-right min-w-0">
            <p class="text-xs text-slate-600">{{ roleLabel }}</p>
            <p class="font-semibold text-slate-800 break-words">{{ auth.user?.name }}</p>
          </div>
          <button type="button" @click="logout" class="bg-red-50 text-red-700 border border-red-200 px-4 py-2 rounded-xl hover:bg-red-100">Sair</button>
        </div>
      </div>
      <nav v-if="links.length" aria-label="Navegação principal" class="max-w-[1536px] mx-auto px-4 sm:px-8 flex flex-wrap gap-2">
        <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link">{{ link.label }}</RouterLink>
      </nav>
    </header>
    <main id="main-content" tabindex="-1" class="max-w-[1536px] mx-auto p-3 sm:p-8">
      <router-view :key="$route.path" />
    </main>
  </div>
</template>
<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
const router = useRouter()
const auth = useAuthStore()
const roleLabel = computed(() => ({CUSTOMER:'Cliente',PROFESSIONAL:'Profissional',MANAGER:'Gestor'}[auth.role] || ''))
const links = computed(() => ({
  CUSTOMER: [{to:'/customer/appointments',label:'Agendar horário'},{to:'/customer/history',label:'Meus horários'}],
  PROFESSIONAL: [{to:'/professional/dashboard',label:'Minha agenda'},{to:'/professional/calendar',label:'Calendário semanal'}],
  MANAGER: [{to:'/manager/dashboard',label:'Painel de gestão'},{to:'/manager/operations',label:'Visão operacional'}],
}[auth.role] || []))
function logout() {
  auth.logout?.()
  router.push('/')
}
</script>
<style scoped>
.nav-link{padding:.75rem .8rem;font-size:.9rem;color:#355571;font-weight:650;border-bottom:3px solid transparent}
.nav-link:hover{color:#175dc0;background:#f1f6fc}
.nav-link.router-link-exact-active{border-bottom-color:#175dc0;color:#175dc0}
.skip-link{position:absolute;transform:translateY(-150%);padding:.7rem;background:white;color:#142239;z-index:15}
.skip-link:focus{transform:translateY(0)}
:focus-visible{outline:3px solid #1672d4;outline-offset:3px}
</style>
