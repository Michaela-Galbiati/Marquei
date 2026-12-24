<template>
  <section class="agenda" :aria-busy="loading">
    <header class="agenda-hero">
      <div>
        <p class="kicker">{{ config.kicker }}</p>
        <h1>{{ config.title }}</h1>
        <p>{{ config.description }} Horários exibidos em UTC.</p>
      </div>
      <RouterLink class="action" :to="config.original">{{ config.back }}</RouterLink>
    </header>
    <div class="agenda-toolbar">
      <div v-if="mode === 'customer'" class="period-selector">
        <label for="period">Período</label>
        <select id="period" v-model="period">
          <option value="all">Todos os horários</option>
          <option value="upcoming">Próximos agendamentos</option>
          <option value="history">Histórico e encerrados</option>
        </select>
      </div>
      <div v-else class="period-selector">
        <label for="week">Semana de referência</label>
        <input id="week" type="date" v-model="chosen" :min="'2000-01-01'" :max="'2100-12-31'" @change="setWeek" />
        <div class="week-actions">
          <button type="button" @click="changeWeek(-7)" aria-label="Semana anterior">←</button>
          <button type="button" @click="resetWeek">Hoje</button>
          <button type="button" @click="changeWeek(7)" aria-label="Próxima semana">→</button>
        </div>
        <p v-if="dateError" role="alert" class="error">{{ dateError }}</p>
        <p class="muted">{{ formatDay(days[0], true) }} a {{ formatDay(days[6], true) }}</p>
      </div>
      <div>
        <label for="status">Status</label>
        <select id="status" v-model="status">
          <option value="">Todos</option>
          <option v-for="[key, label] in statusOptions" :key="key" :value="key">{{ label }}</option>
        </select>
      </div>
      <div>
        <label for="agenda-search">{{ mode === 'customer' ? 'Buscar serviço ou profissional' : mode === 'professional' ? 'Buscar serviço ou cliente' : 'Buscar serviço, cliente ou profissional' }}</label>
        <input id="agenda-search" v-model="search" type="search" placeholder="Digite para filtrar" />
      </div>
      <div class="week-actions">
        <button type="button" @click="resetFilters">Limpar filtros</button>
        <button type="button" class="action" @click="load">Atualizar</button>
      </div>
    </div>

    <p v-if="loading" role="status" class="notice">Carregando agendamentos…</p>
    <div v-else-if="error" class="notice error" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="action" @click="load">Tentar novamente</button>
    </div>
    <template v-else>
      <p class="results" role="status" aria-live="polite">{{ filtered.length }} {{ filtered.length === 1 ? 'agendamento encontrado' : 'agendamentos encontrados' }}.</p>
      <div v-if="mode === 'manager'" class="manager-overview">
        <div class="metric-grid">
          <article v-for="[key, label] in statusOptions" :key="key" class="metric">
            <p>{{ label }}</p><strong>{{ totals[key] }}</strong><span>no recorte selecionado</span>
          </article>
        </div>
        <section class="service-panel">
          <h2>Volume por serviço</h2>
          <p>Quantidade de registros por serviço nos filtros atuais, sem estimativas ou dados financeiros.</p>
          <ul v-if="serviceCounts.length">
            <li v-for="service in serviceCounts" :key="service.name"><div><span>{{ service.name }}</span><strong>{{ service.count }}</strong></div><progress :value="service.count" :max="filtered.length" :aria-label="'Participação de ' + service.name"></progress></li>
          </ul>
          <p v-else>Nenhum serviço no recorte.</p>
        </section>
      </div>
      <div v-if="!filtered.length" class="notice">
        <h2>Nenhum agendamento encontrado</h2>
        <p>Experimente outro período ou limpe os filtros.</p>
        <button type="button" @click="resetFilters">Limpar filtros</button>
      </div>
      <div v-else-if="mode === 'professional'" class="calendar-grid" aria-label="Agenda semanal">
        <section v-for="date in days" :key="date" class="day-column" :class="{'today':date === today}">
          <h2>{{ formatDay(date) }} <span v-if="date === today">Hoje</span></h2>
          <p v-if="!groups.get(date)?.length" class="muted">Sem atendimentos</p>
          <article v-for="item in groups.get(date) || []" :key="item.id" class="calendar-event">
            <p class="time">{{ formatTime(item.startAt) }} – {{ formatTime(item.endAt) }}</p>
            <h3>{{ item.service?.name || 'Serviço' }}</h3>
            <p>{{ item.customer?.name || 'Cliente' }}</p>
            <span class="badge" :data-status="item.status">{{ statusLabel(item.status) }}</span>
          </article>
        </section>
      </div>
      <div v-else class="timeline">
        <section v-for="[date, items] in groups" :key="date" class="timeline-day">
          <h2>{{ formatDay(date, true) }}</h2>
          <article v-for="item in items" :key="item.id" class="timeline-item">
            <div class="time">{{ formatTime(item.startAt) }} – {{ formatTime(item.endAt) }}</div>
            <div><h3>{{ item.service?.name || 'Serviço' }}</h3>
              <p v-if="mode === 'manager'">Cliente: {{ item.customer?.name || '—' }}</p>
              <p>Profissional: {{ item.professional?.user?.name || '—' }}</p></div>
            <span class="badge" :data-status="item.status">{{ statusLabel(item.status) }}</span>
          </article>
        </section>
      </div>
      <p class="muted footnote">Visão de consulta: mostra o status atual de cada registro. Alterações de agendamento permanecem nas telas operacionais.</p>
    </template>
  </section>
</template>
<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import { utcDate, shiftDay, monday, weekDays, weekQuery, formatDay, formatTime, filterAppointments, groupDays, countsByStatus, countsByService, statusOptions, statusLabel } from '../domain/agenda.mjs'

const props = defineProps({ mode: {type: String, required: true} })
const configs = {
  customer: {kicker:'CLIENTE / HISTÓRICO',title:'Meus horários',description:'Acompanhe os próximos atendimentos e consulte os registros anteriores.',original:'/customer/appointments',back:'Agendar ou alterar horário'},
  professional: {kicker:'PROFISSIONAL / CALENDÁRIO',title:'Calendário semanal',description:'Planeje sua semana com os atendimentos atribuídos ao seu perfil.',original:'/professional/dashboard',back:'Gerenciar atendimentos'},
  manager: {kicker:'GESTOR / ACOMPANHAMENTO',title:'Visão operacional',description:'Acompanhe o volume de atendimentos da semana e descubra quais serviços concentram a agenda.',original:'/manager/dashboard',back:'Painel de gestão'},
}
const config = computed(() => configs[props.mode])
const today = utcDate(Date.now())
const selectedWeek = ref(monday(today))
const chosen = ref(selectedWeek.value)
const status = ref('')
const search = ref('')
const period = ref('all')
const items = ref([])
const loading = ref(false)
const error = ref('')
const dateError = ref('')
const auth = useAuthStore()
const router = useRouter()
let controller
let generation = 0
const days = computed(() => weekDays(selectedWeek.value))
const filtered = computed(() => {
  const allowed = props.mode === 'customer' ? items.value : items.value.filter(item => {
    const start = Date.parse(item.startAt)
    return start >= Date.parse(weekQuery(selectedWeek.value).startDate) && start <= Date.parse(weekQuery(selectedWeek.value).endDate)
  })
  return filterAppointments(allowed, status.value, search.value, period.value)
})
const groups = computed(() => groupDays(filtered.value))
const totals = computed(() => countsByStatus(filtered.value))
const serviceCounts = computed(() => countsByService(filtered.value))

async function load() {
  const current = ++generation
  controller?.abort()
  controller = new AbortController()
  loading.value = true
  error.value = ''
  items.value = []
  try {
    const params = props.mode === 'customer' ? {} : weekQuery(selectedWeek.value)
    const response = await api.get('/appointments', {params, signal:controller.signal})
    if (current !== generation) return
    if (!Array.isArray(response.data)) throw new Error('Resposta inesperada')
    items.value = response.data
  } catch (err) {
    if (current !== generation) return
    if (err?.response?.status === 401) {
      auth.logout()
      await router.replace('/')
      return
    }
    error.value = err?.response?.status === 403
      ? 'Este perfil não tem acesso aos agendamentos.'
      : 'Não foi possível carregar os agendamentos. Verifique a conexão e tente novamente.'
  } finally {
    if (current === generation) loading.value = false
  }
}
function resetFilters() {
  status.value = search.value = ''
  period.value = 'all'
}
function setWeek() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(chosen.value) || chosen.value < '2000-01-01' || chosen.value > '2100-12-31' || !Number.isFinite(Date.parse(chosen.value))) {
    dateError.value = 'Selecione uma data válida entre 2000 e 2100.'
    return
  }
  dateError.value = ''
  selectedWeek.value = monday(chosen.value)
  chosen.value = selectedWeek.value
  load()
}
function changeWeek(offset) { chosen.value = shiftDay(selectedWeek.value, offset); setWeek() }
function resetWeek() { chosen.value = today; setWeek() }
onMounted(load)
onBeforeUnmount(() => {generation++; controller?.abort()})
</script>
<style scoped>
.agenda {max-width:1440px;margin:auto;color:#142239}
.agenda-hero {display:flex;justify-content:space-between;align-items:center;gap:1.25rem;flex-wrap:wrap;padding:clamp(1.25rem,4vw,2.5rem);border-radius:1.4rem;background:#13283d;color:white;margin-bottom:1rem}
.agenda-hero h1 {font-size:clamp(1.9rem,4vw,3.2rem);line-height:1.1;font-weight:700;letter-spacing:-.025em;margin:.35rem 0 .7rem}
.agenda-hero p:not(.kicker) {color:#d3e5f6;max-width:58ch}
.kicker {color:#9fd0fc;font-size:.75rem;font-weight:700;letter-spacing:.1em}
.agenda button,.action {background:white;border:1px solid #b1c2d3;color:#1b3a59;border-radius:.65rem;padding:.65rem .85rem;font-weight:650;font-size:.88rem;display:inline-block;text-decoration:none}
.agenda button:hover,.action:hover {background:#e8f3ff}
.agenda .action {background:#175dc0;color:white;border-color:#175dc0}
.agenda .action:hover {background:#124d9d}
.agenda :focus-visible {outline:3px solid #1672d4;outline-offset:3px}
.agenda-toolbar {background:white;border:1px solid #d8e2ed;border-radius:1rem;display:grid;grid-template-columns:1.3fr .9fr 1.2fr auto;gap:1rem;padding:1.2rem;align-items:end}
.agenda-toolbar label {display:block;font-size:.82rem;font-weight:650;margin-bottom:.4rem}
.agenda-toolbar input,.agenda-toolbar select {display:block;width:100%;min-width:0;border:1px solid #9eb4c9;border-radius:.65rem;background:white;padding:.65rem .8rem}
.week-actions {display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-top:.5rem}
.muted {font-size:.85rem;color:#53677b;margin-top:.4rem}
.results {color:#314963;font-weight:650;margin:1rem 0}
.notice {background:white;border:1px solid #d8e2ed;padding:1.3rem;border-radius:1rem;margin:1rem 0}
.notice h2 {font-weight:750;margin-bottom:.3rem}.notice button{margin-top:.8rem}
.error {color:#a12121}
.calendar-grid {display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.55rem}
.day-column {background:#eef3f9;min-width:0;min-height:12rem;padding:.6rem;border:1px solid #cdd9e6;border-radius:.8rem}
.day-column.today {border-color:#175dc0}
.day-column h2 {font-size:.9rem;font-weight:750;margin-bottom:.6rem}.day-column h2 span {display:block;color:#175dc0;font-size:.75rem}
.calendar-event {padding:.65rem;background:white;border-radius:.5rem;border-left:3px solid #2563b4;margin:.55rem 0;overflow-wrap:anywhere}
.calendar-event h3,.timeline-item h3 {font-weight:750;line-height:1.3}
.calendar-event p:not(.time),.timeline-item p {font-size:.85rem;color:#526781;line-height:1.4}
.time {font-size:.82rem;font-weight:700;color:#1b477a}
.badge {display:inline-block;width:max-content;max-width:100%;overflow-wrap:anywhere;background:#dce6f4;color:#1c426f;font-size:.73rem;font-weight:700;border-radius:1rem;padding:.2rem .55rem;margin:.25rem 0}
.badge[data-status="COMPLETED"] {background:#d9f4e1;color:#205535}.badge[data-status="CANCELLED"] {background:#fce0df;color:#962b2b}.badge[data-status="NO_SHOW"] {background:#fbe8c9;color:#755018}
.timeline-day {margin-bottom:1rem}.timeline-day h2 {font-size:1rem;font-weight:750;margin-bottom:.4rem}
.timeline-item {display:grid;grid-template-columns:8rem minmax(0,1fr) auto;gap:.7rem;align-items:center;background:white;border:1px solid #d8e2ed;border-radius:.8rem;padding:1rem;margin-bottom:.45rem;overflow-wrap:anywhere}
.metric-grid {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.65rem}
.metric,.service-panel {background:white;border:1px solid #d8e2ed;border-radius:1rem;padding:1rem}
.metric p {font-weight:650;font-size:.85rem}.metric strong {font-size:2rem;display:block;color:#175dc0;line-height:1.2}.metric span {font-size:.75rem;color:#53677b}
.service-panel {margin:1rem 0}.service-panel h2 {font-weight:750;font-size:1.2rem}.service-panel p {color:#53677b;font-size:.85rem}
.service-panel li {margin-top:.7rem}.service-panel li div {display:flex;justify-content:space-between;gap:1rem;overflow-wrap:anywhere}.service-panel progress {width:100%;height:.65rem;accent-color:#175dc0}
.footnote {margin-top:1.2rem}
@media(max-width:1050px){.agenda-toolbar{grid-template-columns:1fr 1fr}.calendar-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:600px){.agenda-toolbar,.calendar-grid{grid-template-columns:1fr}.metric-grid{grid-template-columns:1fr 1fr}.timeline-item{grid-template-columns:1fr}.day-column{min-height:0}.agenda-hero .action{width:100%;text-align:center}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto;transition:none}}
</style>
