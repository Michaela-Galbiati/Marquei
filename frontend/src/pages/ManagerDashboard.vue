<template>
  <div class="min-h-screen bg-slate-50 p-8">

<div class="flex justify-between items-start mb-8">

  <div>
    <h1 class="text-3xl font-bold text-slate-800">
      Painel de Gestão
    </h1>

    <p class="text-slate-500">
      Administração do sistema Marquei
      <span v-if="publicDemo" class="block text-sm mt-1">Demonstração: cadastro de contas e importações desativados.</span>
    </p>
  </div>

  <!-- BOTÕES -->
  <div class="flex gap-3">

    <button
      v-if="!publicDemo"
      @click="showImportsModal = true"
      class="bg-white border border-slate-200 px-5 py-3 rounded-2xl shadow-sm hover:bg-slate-50 transition"
    >
      Ver importações
    </button>

 <button
  @click="openDashboard"
  class="bg-blue-600 text-white px-5 py-3 rounded-2xl shadow-sm hover:bg-blue-700 transition"
>
  Dashboards
</button>
  </div>

</div>
    <!-- TOP GRID -->
    <div class="grid xl:grid-cols-2 gap-6">

      <!-- USER -->
      <div v-if="!publicDemo" class="card">

        <div class="mb-5">
          <h2 class="title">
            Criar Usuário
          </h2>

          <p class="description">
            Cadastre novos clientes, profissionais ou gestores.
          </p>
        </div>

        <label class="label">
          Nome completo
        </label>

        <input
          v-model="user.name"
          class="input"
          placeholder="Ex: João Silva"
        />

        <label class="label">
          Email
        </label>

        <input
          v-model="user.email"
          class="input"
          placeholder="joao@email.com"
        />

        <label class="label">
          Senha
        </label>

        <input
          v-model="user.password"
          class="input"
          type="password"
          placeholder="********"
        />

        <label class="label">
          Tipo de usuário
        </label>

        <select
          v-model="user.role"
          class="input"
        >
          <option value="CUSTOMER">
            Cliente
          </option>

          <option value="PROFESSIONAL">
            Profissional
          </option>

          <option value="MANAGER">
            Gestor
          </option>
        </select>

        <button
          @click="createUser"
          class="btn mt-2"
        >
          Criar usuário
        </button>

      </div>

      <!-- SERVICE -->
      <div class="card">

        <div class="mb-5">
          <h2 class="title">
            Criar Serviço
          </h2>

          <p class="description">
            Crie serviços que poderão ser vinculados aos profissionais para agendamento.
          </p>
        </div>

        <!-- NOME -->
        <label class="label">
          Nome do serviço
        </label>

        <input
          v-model="service.name"
          class="input"
          placeholder="Ex: Corte Masculino"
        />

        <p class="helper">
          Nome que será exibido para o cliente.
        </p>

        <!-- DESCRIÇÃO -->
        <label class="label mt-4">
          Descrição do serviço
        </label>

        <textarea
          v-model="service.description"
          class="input min-h-[120px]"
          placeholder="Ex: Corte completo com acabamento e lavagem."
        />

        <p class="helper">
          Explique rapidamente o que está incluso no atendimento.
        </p>

        <!-- DURATION + PRICE -->
        <div class="grid md:grid-cols-2 gap-4 mt-4">

         <div>
  <label class="label">
    Duração do atendimento
  </label>

  <select
    v-model="service.duration"
    class="input"
  >
    <option :value="15">
      15 minutos
    </option>

    <option :value="30">
      30 minutos
    </option>

    <option :value="45">
      45 minutos
    </option>

    <option :value="60">
      1 hora
    </option>

    <option :value="90">
      1 hora e 30 min
    </option>

    <option :value="120">
      2 horas
    </option>

    <option :value="180">
      3 horas
    </option>
  </select>

</div>
<div>
  <label class="label">
    Valor do serviço
  </label>

  <select
    v-model="service.price"
    class="input"
  >
    <option :value="0" disabled>
      Selecione um valor
    </option>

    <option :value="20">
      R$ 20,00
    </option>

    <option :value="30">
      R$ 30,00
    </option>

    <option :value="40">
      R$ 40,00
    </option>

    <option :value="50">
      R$ 50,00
    </option>

    <option :value="60">
      R$ 60,00
    </option>

    <option :value="70">
      R$ 70,00
    </option>

    <option :value="80">
      R$ 80,00
    </option>

    <option :value="90">
      R$ 90,00
    </option>

    <option :value="100">
      R$ 100,00
    </option>

    <option :value="120">
      R$ 120,00
    </option>

    <option :value="150">
      R$ 150,00
    </option>

    <option :value="180">
      R$ 180,00
    </option>

    <option :value="200">
      R$ 200,00
    </option>

    <option :value="250">
      R$ 250,00
    </option>

    <option :value="300">
      R$ 300,00
    </option>

    <option :value="500">
      R$ 500,00
    </option>
  </select>

  <p class="helper">
    Escolha o valor que será cobrado do cliente.
  </p>
</div>
        </div>

        <!-- PREVIEW -->
        <div class="preview-card">

          <p class="preview-title">
            Pré-visualização
          </p>

          <div class="flex justify-between items-start">

            <div>
              <h3 class="font-semibold text-slate-800">
                {{ service.name || 'Nome do serviço' }}
              </h3>

              <p class="text-sm text-slate-500 mt-1">
                {{ service.description || 'Descrição do serviço' }}
              </p>
            </div>

            <div class="text-right">

              <p class="font-bold text-slate-800 text-lg">
                R$ {{ service.price || 0 }}
              </p>

              <p class="text-sm text-slate-500">
                {{ service.duration || 60 }} min
              </p>

            </div>

          </div>

        </div>

        <button
          @click="createService"
          class="btn mt-5"
        >
          Criar serviço
        </button>

      </div>

    </div>
<div class="card mt-6">

  <div class="mb-5">
    <h2 class="title">
      Criar Agenda do Profissional
    </h2>

    <p class="description">
      Defina dias e horários de atendimento.
    </p>
  </div>

  <div class="grid md:grid-cols-2 gap-4">

    <!-- PROFISSIONAL -->
    <div>
      <label class="label">
        Profissional
      </label>

      <select
        v-model="schedule.professionalId"
        class="input"
      >
        <option value="">
          Selecione
        </option>

        <option
          v-for="p in professionals"
          :key="p.id"
          :value="p.id"
        >
          {{ p.user.name }}
        </option>
      </select>
    </div>

    <!-- DIAS -->
    <div class="md:col-span-2">
      <label class="label">
        Dias de atendimento
      </label>

      <div class="grid grid-cols-2 md:grid-cols-5 gap-3 mt-2">

        <label
          v-for="day in weekDays"
          :key="day.value"
          class="flex items-center gap-3 border border-slate-200 rounded-2xl px-4 py-3 cursor-pointer hover:bg-slate-50"
        >
          <input
            type="checkbox"
            :value="day.value"
            v-model="schedule.weekDays"
          />

          <span>
            {{ day.label }}
          </span>
        </label>

      </div>
    </div>

    <!-- HORA INICIAL -->
    <div>
      <label class="label">
        Hora inicial
      </label>

      <input
        type="time"
        v-model="schedule.startTime"
        class="input"
      />
    </div>

    <!-- HORA FINAL -->
    <div>
      <label class="label">
        Hora final
      </label>

      <input
        type="time"
        v-model="schedule.endTime"
        class="input"
      />
    </div>

  </div>

  <button
    @click="createSchedule"
    class="btn mt-5"
  >
    Criar agenda
  </button>

</div>
    <!-- LINK SERVICE -->
    <div class="card mt-6">

      <div class="mb-5">
        <h2 class="title">
          Vincular Serviço ao Profissional
        </h2>

        <p class="description">
          Escolha um profissional e associe um serviço disponível.
        </p>
      </div>

      <div class="grid md:grid-cols-2 gap-4">

        <div>
          <label class="label">
            Profissional
          </label>

          <select
            v-model="link.professionalId"
            class="input"
          >
            <option value="">
              Selecione um profissional
            </option>

            <option
              v-for="p in professionals"
              :key="p.id"
              :value="p.id"
            >
            {{ p.user.name }}
            {{ p.workingHours?.length === 0
            ? ' (sem agenda)'
            : '' }}{{ p.user.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="label">
            Serviço
          </label>

          <select
            v-model="link.serviceId"
            class="input"
          >
            <option value="">
              Selecione um serviço
            </option>

            <option
              v-for="s in services"
              :key="s.id"
              :value="s.id"
            >
              {{ s.name }}
            </option>
          </select>
        </div>

      </div>

      <button
        @click="linkService"
        class="btn mt-5"
      >
        Vincular serviço
      </button>

    </div>

    <!-- IMPORTAÇÃO -->
    <div v-if="!publicDemo" class="card mt-6">

      <h2 class="title">
        Importação de Planilha
      </h2>

      <p class="description mb-4">
        Faça upload de uma planilha para importar clientes e agendamentos.
      </p>

      <input
        type="file"
        @change="handleFile"
        class="mb-4"
      />

      <button
        @click="upload"
        class="btn"
      >
        Enviar arquivo
      </button>

    </div>

  </div>
  <!-- IMPORTS MODAL -->
<div
  v-if="showImportsModal"
  class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6"
>
  <div
    class="bg-white rounded-[32px] w-full max-w-3xl shadow-xl overflow-hidden"
  >

    <!-- HEADER -->
    <div class="border-b border-slate-200 px-8 py-6 flex justify-between items-center">

      <div>
        <h2 class="text-xl font-semibold text-slate-800">
          Acompanhamento de Importações
        </h2>

        <p class="text-sm text-slate-500 mt-1">
          Veja o andamento dos arquivos enviados
        </p>
      </div>

      <button
        @click="showImportsModal = false"
        class="text-slate-400 hover:text-slate-700 text-xl"
      >
        ✕
      </button>

    </div>

    <!-- BODY -->
    <div class="max-h-[500px] overflow-y-auto p-6">

      <div
        v-if="imports.length === 0"
        class="text-center py-12 text-slate-500"
      >
        Nenhuma importação encontrada
      </div>

      <div
        v-for="i in imports"
        :key="i.id"
        class="border border-slate-200 rounded-3xl p-5 mb-4"
      >

        <div class="flex justify-between items-start">

          <div>
            <h3 class="font-semibold text-slate-800">
              {{ i.type || 'Importação' }}
            </h3>

            <p class="text-sm text-slate-500 mt-1">
              {{ formatDate(i.createdAt) }}
            </p>
          </div>

          <span
            class="px-4 py-2 rounded-full text-xs font-medium"
            :class="statusClass(i.status)"
          >
            {{ i.status }}
          </span>

        </div>

        <!-- progress -->
        <div class="mt-4">

          <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">

            <div
              class="h-full transition-all duration-500"
              :class="progressColor(i.status)"
              :style="{ width: progressWidth(i.status) }"
            />

          </div>

        </div>

        <!-- errors -->
        <div
          v-if="i.status === 'FAILED' || i.status === 'COMPLETED_WITH_ERRORS'"
          class="mt-4"
        >
          <button
            @click="downloadErrors(i.id)"
            class="bg-red-500 text-white px-4 py-2 rounded-2xl hover:bg-red-600 transition"
          >
            Baixar erros
          </button>
        </div>

      </div>

    </div>

  </div>
</div>
<!-- DASHBOARD MODAL -->
<div
  v-if="showDashboardModal"
  class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6"
>
  <div
    class="bg-white rounded-[32px] w-full max-w-7xl shadow-xl overflow-hidden"
  >

    <!-- HEADER -->
    <div class="border-b border-slate-200 px-8 py-6 flex justify-between items-center">

      <div>
        <h2 class="text-2xl font-semibold text-slate-800">
          Dashboard do Gestor
        </h2>

        <p class="text-slate-500 text-sm mt-1">
          Indicadores gerais do sistema
        </p>
      </div>

      <button
        @click="showDashboardModal = false"
        class="text-slate-400 hover:text-slate-700 text-2xl"
      >
        ✕
      </button>

    </div>

    <div class="p-8 max-h-[80vh] overflow-y-auto">

      <!-- KPI CARDS -->
      <div class="grid md:grid-cols-3 gap-5 mb-8">

        <div class="bg-slate-50 rounded-3xl p-6 border border-slate-200">
          <p class="text-sm text-slate-500">
            No-show
          </p>

          <h3 class="text-3xl font-bold text-slate-800 mt-2">
            {{ dashboard.noShowRate }}%
          </h3>
        </div>

        <div class="bg-slate-50 rounded-3xl p-6 border border-slate-200">
          <p class="text-sm text-slate-500">
            Faturamento estimado
          </p>

          <h3 class="text-3xl font-bold text-slate-800 mt-2">
            R$ {{ dashboard.estimatedRevenue }}
          </h3>
        </div>

        <div class="bg-slate-50 rounded-3xl p-6 border border-slate-200">
          <p class="text-sm text-slate-500">
            Atendimentos hoje
          </p>

          <h3 class="text-3xl font-bold text-slate-800 mt-2">
            {{ dashboard.todayAppointments.length }}
          </h3>
        </div>

      </div>

      <!-- TAXA OCUPAÇÃO -->
      <div class="card mb-6">

        <h3 class="title mb-4">
          Taxa de Ocupação por Profissional
        </h3>

        <div
          v-for="p in dashboard.occupationRate"
          :key="p.professionalId"
          class="mb-4"
        >
          <div class="flex justify-between mb-2">

            <span>
              {{ p.name }}
            </span>

            <span class="font-medium">
              {{ p.rate }}%
            </span>

          </div>

          <div class="h-3 bg-slate-100 rounded-full overflow-hidden">

            <div
              class="h-full bg-blue-500"
              :style="{
                width: `${p.rate}%`
              }"
            />

          </div>

        </div>

      </div>

      <!-- SERVIÇOS MAIS PROCURADOS -->
      <div class="card mb-6">

        <h3 class="title mb-4">
          Serviços Mais Procurados
        </h3>

        <div
          v-for="service in dashboard.mostRequestedServices"
          :key="service.name"
          class="flex justify-between border-b border-slate-100 py-3"
        >
          <span>
            {{ service.name }}
          </span>

          <span class="font-medium">
            {{ service.count }}
          </span>
        </div>

      </div>

      <!-- AGENDA HOJE -->
      <div class="card mb-6">

        <h3 class="title mb-4">
          Agenda do Dia
        </h3>

        <div
          v-for="a in dashboard.todayAppointments"
          :key="a.id"
          class="border border-slate-200 rounded-2xl p-4 mb-3"
        >
          <div class="flex justify-between">

            <div>
              <p class="font-semibold">
                {{ a.customer }}
              </p>

              <p class="text-sm text-slate-500">
                {{ a.professional }}
              </p>
            </div>

            <div class="text-right">
              <p class="font-medium">
                {{ a.time }}
              </p>

              <p class="text-sm text-slate-500">
                {{ a.service }}
              </p>
            </div>

          </div>
        </div>

      </div>

      <!-- HISTÓRICO -->
      <div class="card">

        <h3 class="title mb-4">
          Histórico de Atendimentos
        </h3>

        <div class="overflow-auto">

          <table class="w-full text-sm">

            <thead>
              <tr class="border-b border-slate-200 text-slate-500">
                <th class="text-left py-3">
                  Cliente
                </th>

                <th class="text-left">
                  Profissional
                </th>

                <th class="text-left">
                  Serviço
                </th>

                <th class="text-left">
                  Data
                </th>

                <th class="text-left">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="h in dashboard.history"
                :key="h.id"
                class="border-b border-slate-100"
              >
                <td class="py-4">
                  {{ h.customer }}
                </td>

                <td>
                  {{ h.professional }}
                </td>

                <td>
                  {{ h.service }}
                </td>

                <td>
                  {{ h.date }}
                </td>

                <td>
                  {{ h.status }}
                </td>
              </tr>
            </tbody>

          </table>

        </div>

      </div>

    </div>

  </div>
</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../services/api'
import { useToastStore } from '../stores/toast'

const toast = useToastStore()
const publicDemo = import.meta.env.VITE_PUBLIC_DEMO_MODE === "true"
const showImportsModal = ref(false)
const imports = ref([])
const file = ref(null)

const professionals = ref([])
const services = ref([])

const user = ref({
  name: '',
  email: '',
  password: '',
  role: 'CUSTOMER'
})

const service = ref({
  name: '',
  description: '',
  duration: 60,
  price: 0
})

const link = ref({
  professionalId: '',
  serviceId: ''
})
const schedule = ref({
  professionalId: '',
  weekDays: [],
  startTime: '08:00',
  endTime: '18:00'
})
const weekDays = [
  {
    value: 1,
    label: 'Segunda'
  },
  {
    value: 2,
    label: 'Terça'
  },
  {
    value: 3,
    label: 'Quarta'
  },
  {
    value: 4,
    label: 'Quinta'
  },
  {
    value: 5,
    label: 'Sexta'
  }
]
const showDashboardModal = ref(false)
const dashboard = ref({
  occupationRate: [],
  noShowRate: 0,
  estimatedRevenue: 0,
  mostRequestedServices: [],
  todayAppointments: [],
  history: []
})
onMounted(async () => {
  await Promise.all([
    loadImports(),
    loadProfessionals(),
    loadServices()
  ])

  setInterval(() => {
    loadImports()
  }, 5000)
})
async function loadDashboard() {
  try {
    const res = await api.get(
      '/dashboard/manager'
    )

    dashboard.value = res.data
  } catch (error) {
    console.error(error)

    toast.show(
      'Erro ao carregar dashboard',
      'error'
    )
  }
}
async function openDashboard() {
  showDashboardModal.value = true
  await loadDashboard()
}
async function createSchedule() {
  try {

    if (
      schedule.value.weekDays.length === 0
    ) {
      toast.show(
        'Selecione ao menos um dia',
        'error'
      )

      return
    }

    const requests =
      schedule.value.weekDays.map(
        (weekDay) =>
          api.post(
            '/working-hours',
            {
              professionalId:
                schedule.value.professionalId,

              weekDay,

              startTime:
                schedule.value.startTime,

              endTime:
                schedule.value.endTime
            }
          )
      )

    await Promise.all(requests)

    toast.show(
      'Agenda criada com sucesso',
      'success'
    )

    schedule.value = {
      professionalId: '',
      weekDays: [],
      startTime: '08:00',
      endTime: '18:00'
    }

    await loadProfessionals()

  } catch (error) {
    console.error(error)

    toast.show(
      'Erro ao criar agenda',
      'error'
    )
  }
}
function formatDate(date) {
  return new Date(date).toLocaleString('pt-BR')
}

function progressWidth(status) {
  return {
    PENDING: '20%',
    PROCESSING: '60%',
    COMPLETED: '100%',
    FAILED: '100%'
  }[status] || '0%'
}

function progressColor(status) {
  return {
    PENDING: 'bg-yellow-400',
    PROCESSING: 'bg-blue-500',
    COMPLETED: 'bg-green-500',
    FAILED: 'bg-red-500'
  }[status]
}
async function loadProfessionals() {
  const res = await api.get('/professionals')
  professionals.value = res.data
}

async function loadServices() {
  const res = await api.get('/services')
  services.value = res.data
}

async function loadImports() {
  const res = await api.get('/imports')
  imports.value = res.data
}

async function createUser() {
  try {
    await api.post(
      '/auth/users',
      user.value
    )

    toast.show(
      'Usuário criado com sucesso',
      'success'
    )

    await loadProfessionals()

    user.value = {
      name: '',
      email: '',
      password: '',
      role: 'CUSTOMER'
    }
  } catch (error) {
    console.error(error)

    toast.show(
      'Erro ao criar usuário',
      'error'
    )
  }
}

async function createService() {
  await api.post('/services', {
    ...service.value,
    duration: Number(service.value.duration),
    price: Number(service.value.price)
  })

  toast.show('Serviço criado com sucesso', 'success')

  service.value = {
    name: '',
    description: '',
    duration: 60,
    price: 0
  }

  await loadServices()
}

async function linkService() {
  await api.post('/professional-services', {
    professionalId: link.value.professionalId,
    serviceId: link.value.serviceId
  })

  toast.show('Serviço vinculado', 'success')

  link.value = {
    professionalId: '',
    serviceId: ''
  }

  await loadProfessionals()
}

function handleFile(e) {
  file.value = e.target.files[0]
}

async function upload() {
  const formData = new FormData()
  formData.append('file', file.value)

  await api.post('/imports/customers', formData)

  toast.show('Importação enviada', 'success')

  await loadImports()
}

function statusClass(status) {
  return {
    PENDING: 'bg-yellow-100 text-yellow-700',
    PROCESSING: 'bg-blue-100 text-blue-700',
    COMPLETED: 'bg-green-100 text-green-700',
    FAILED: 'bg-red-100 text-red-700'
  }[status]
}
async function downloadErrors(importId) {
  try {
    const response = await api.get(
      `/imports/${importId}/errors`,
      {
        responseType: 'blob'
      }
    )

    const blob = new Blob(
      [response.data],
      { type: 'application/json' }
    )

    const url = window.URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url
    link.download = `import-errors-${importId}.json`

    document.body.appendChild(link)

    link.click()

    link.remove()

    window.URL.revokeObjectURL(url)

    toast.show(
      'Arquivo baixado',
      'success'
    )
  } catch (error) {
    console.error(error)

    toast.show(
      'Erro ao baixar erros',
      'error'
    )
  }
}
</script>
<style scoped>
.card {
  @apply bg-white rounded-[28px] border border-slate-200
  shadow-sm p-7;
}

.title {
  @apply text-xl font-semibold text-slate-800;
}

.description {
  @apply text-sm text-slate-500 mt-1;
}

.label {
  @apply block text-sm font-medium text-slate-700 mb-2;
}

.helper {
  @apply text-xs text-slate-400 -mt-1;
}

.input {
  @apply w-full px-4 py-3 border border-slate-200
  rounded-2xl outline-none transition
  focus:ring-4 focus:ring-blue-100
  focus:border-blue-500;
}

.btn {
  @apply w-full bg-blue-600 text-white py-3
  rounded-2xl font-medium hover:bg-blue-700
  transition-all;
}

.preview-card {
  @apply mt-5 rounded-3xl border border-slate-200
  bg-slate-50 p-5;
}

.preview-title {
  @apply text-xs uppercase tracking-wide
  text-slate-400 mb-3;
}

.input-suffix {
  @apply absolute right-4 top-1/2 -translate-y-1/2
  text-slate-500 text-sm;
}

.currency {
  @apply absolute left-4 top-1/2 -translate-y-1/2
  text-slate-500;
}
</style>