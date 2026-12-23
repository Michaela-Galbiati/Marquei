<template>
  <div class="min-h-screen bg-blue-50 p-6">

  <div class="mb-6 flex justify-between items-start">

  <div>
    <h1 class="text-2xl font-bold text-gray-800">
      Agendamentos
    </h1>

    <p class="text-sm text-gray-500">
      Escolha um serviço, dia e horário
    </p>
  </div>

  <button
    @click="loadMyAppointments"
    class="bg-white border border-slate-200 px-5 py-3 rounded-2xl shadow hover:bg-slate-50"
  >
    Meus Agendamentos
  </button>

</div>

    <!-- FILTER DATE -->
    <!-- FILTERS -->
<div
  class="bg-white p-5 rounded-3xl shadow mb-6 grid md:grid-cols-3 gap-4 items-end"
>

  <!-- SERVIÇO -->
  <div>
    <label class="text-xs text-gray-500">
      Serviço
    </label>

    <select
      v-model="selectedService"
      class="input"
    >
      <option value="">
        Selecione um serviço
      </option>

      <option
        v-for="service in services"
        :key="service.id"
        :value="service.id"
      >
        {{ service.name }}
      </option>
    </select>
  </div>

  <!-- DATA -->
  <div>
    <label class="text-xs text-gray-500">
      Data
    </label>

    <input
      v-model="selectedDate"
      type="date"
      class="input"
    />
  </div>

  <p class="text-xs text-slate-500">Horários em UTC (demonstração).</p>
  <!-- BUTTON -->
  <button
    @click="loadAvailability"
    class="bg-blue-600 text-white px-4 py-3 rounded-2xl hover:bg-blue-700 transition"
  >
    Buscar horários
  </button>

</div>

    <!-- PROFESSIONAL CARDS -->
    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

      <div
        v-for="p in professionals"
        :key="p.id"
        class="bg-white rounded-2xl shadow p-4"
      >

        <!-- PHOTO -->
        <div class="flex items-center gap-3 mb-3">

          <img
            :src="p.photo || defaultPhoto"
            class="w-12 h-12 rounded-full object-cover"
          />

          <div>
            <p class="font-semibold text-gray-800">
              {{ p.user.name }}
            </p>

            <p class="text-xs text-gray-500">
              Profissional
            </p>
          </div>

        </div>

        <div class="mb-4">

  <p class="text-xs text-slate-400 mb-1">
    Serviços disponíveis
  </p>

  <div class="flex flex-wrap gap-2">

    <span
      v-for="s in p.services"
      :key="s.service.id"
      class="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs"
    >
      {{ s.service.name }}
    </span>

  </div>

</div>
        <!-- SLOTS -->
        <div v-if="slots[p.id]?.length" class="grid grid-cols-3 gap-2">

          <button
            v-for="slot in slots[p.id]"
            :key="slot"
            class="border rounded-lg py-1 text-sm hover:bg-blue-100"
            @click="openConfirm(p, slot)"
          >
            {{ slot }}
          </button>

        </div>

        <p v-else class="text-xs text-gray-400">
          Nenhum horário carregado
        </p>

      </div>

    </div>

    <!-- MODAL -->
   <!-- MODAL CONFIRM -->
<div
  v-if="modal.open"
  class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6"
>
  <div class="bg-white p-8 rounded-[32px] w-full max-w-md">

    <h2 class="text-2xl font-semibold mb-5">
      Confirmar agendamento
    </h2>

    <div class="bg-slate-50 rounded-3xl p-5 mb-6">

      <p class="text-sm text-slate-400">
        Profissional
      </p>

      <p class="font-semibold mb-3">
        {{ modal.professional?.user?.name }}
      </p>

      <p class="text-sm text-slate-400">
        Serviço
      </p>

      <p class="font-semibold mb-3">
        {{ selectedServiceName }}
      </p>

      <p class="text-sm text-slate-400">
        Horário
      </p>

      <p class="font-semibold">
        {{ modal.date }}
        às
        {{ modal.slot }}
      </p>

    </div>

    <button
      class="w-full bg-blue-600 text-white py-3 rounded-2xl hover:bg-blue-700"
      @click="confirmBooking"
    >
      Confirmar agendamento
    </button>

    <button
      class="w-full mt-3 text-slate-500"
      @click="modal.open = false"
    >
      Cancelar
    </button>

  </div>
</div>

 <!-- MY APPOINTMENTS -->
<div
  v-if="showAppointmentsModal"
  class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6"
>
  <div
    class="bg-white rounded-[32px] w-full max-w-5xl p-8 max-h-[85vh] overflow-y-auto"
  >

    <!-- HEADER -->
    <div class="flex justify-between items-center mb-8">

      <div>
        <h2 class="text-2xl font-semibold">
          Meus agendamentos
        </h2>

        <p class="text-slate-500 text-sm">
          Veja, remarque ou cancele seus horários
        </p>
      </div>

      <button
        @click="showAppointmentsModal = false"
        class="text-slate-400 hover:text-slate-700 text-2xl"
      >
        ✕
      </button>

    </div>

    <!-- EMPTY -->
    <div
      v-if="myAppointments.length === 0"
      class="text-center py-10 text-slate-500"
    >
      Nenhum agendamento encontrado
    </div>

    <!-- APPOINTMENT CARD -->
    <div
      v-for="appointment in myAppointments"
      :key="appointment.id"
      class="border border-slate-200 rounded-[28px] p-5 mb-4 hover:shadow transition"
    >

      <div class="flex justify-between items-start">

        <!-- LEFT -->
        <div>

          <div class="flex items-center gap-3 mb-3">

            <div
              class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold"
            >
              {{
                appointment.professional.user.name
                  .charAt(0)
              }}
            </div>

            <div>
              <h3 class="font-semibold text-slate-800">
                {{ appointment.service.name }}
              </h3>

              <p class="text-sm text-slate-500">
                {{ appointment.professional.user.name }}
              </p>
            </div>

          </div>

          <div class="space-y-1">

            <p class="text-sm text-slate-600">
              📅
              {{ formatDate(appointment.startAt) }}
            </p>

            <p
              class="text-xs inline-flex px-3 py-1 rounded-full"
              :class="{
                'bg-green-100 text-green-700':
                  appointment.status === 'SCHEDULED',

                'bg-red-100 text-red-700':
                  appointment.status === 'CANCELLED',

                'bg-yellow-100 text-yellow-700':
                  appointment.status === 'NO_SHOW',

                'bg-blue-100 text-blue-700':
                  appointment.status === 'COMPLETED'
              }"
            >
              {{ appointment.status }}
            </p>

          </div>

        </div>

        <!-- ACTIONS -->
        <div class="flex gap-2">

          <button
            v-if="appointment.status === 'SCHEDULED'"
            class="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-xl transition"
            @click="openReschedule(appointment)"
          >
            Remarcar
          </button>

          <button
            v-if="appointment.status === 'SCHEDULED'"
            class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition"
            @click="cancelAppointment(appointment.id)"
          >
            Cancelar
          </button>

        </div>

      </div>

    </div>

  </div>
</div>

<!-- RESCHEDULE MODAL -->
<div
  v-if="rescheduleModal.open"
  class="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-6"
>
  <div class="bg-white rounded-[32px] w-full max-w-md p-8">
<div
  v-if="rescheduleError"
  class="mb-4 bg-red-100 border-l-4 border-red-500 text-red-800 px-4 py-3 rounded-xl text-sm font-semibold shadow-sm"
>
  ⚠️ {{ rescheduleError }}
</div>
    <h2 class="text-2xl font-semibold mb-6">
      Remarcar agendamento
    </h2>

    <div class="space-y-4">

      <div>
        <label class="text-sm text-slate-500">
          Nova data
        </label>

        <input
          v-model="rescheduleModal.date"
          type="date"
          class="input"
        />
      </div>

      <div>
        <label class="text-sm text-slate-500">
          Novo horário
        </label>

        <input
          v-model="rescheduleModal.time"
          type="time"
          class="input"
        />
      </div>

    </div>

    <button
      class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl mt-6"
      @click="confirmReschedule"
    >
      Salvar alteração
    </button>

    <button
      class="w-full mt-3 text-slate-500"
      @click="rescheduleModal.open = false"
    >
      Cancelar
    </button>

  </div>
</div>
</div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const toast = useToastStore()
const auth = useAuthStore()

const allProfessionals = ref([])
const professionals = ref([])
const services = ref([])
const slots = ref({})

const selectedDate = ref('')
const selectedService = ref('')

const myAppointments = ref([])
const showAppointmentsModal = ref(false)
const rescheduleError = ref('')
const modal = ref({
  open: false,
  professional: null,
  slot: null,
  date: null
})

const rescheduleModal = ref({
  open: false,
  appointmentId: null,
  date: '',
  time: ''
})

const defaultPhoto =
  'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'

const selectedServiceName = computed(() => {
  return services.value.find(
    s => s.id === selectedService.value
  )?.name || ''
})

/* =========================
   INIT
========================= */
onMounted(async () => {
  const [prof, serv] = await Promise.all([
    api.get('/professionals'),
    api.get('/services')
  ])

  allProfessionals.value = prof.data
  professionals.value = prof.data
  services.value = serv.data
})

/* =========================
   FILTRO CORRETO
========================= */
async function loadAvailability() {
  if (!selectedDate.value || !selectedService.value) {
    toast.show('Selecione o serviço e a data', 'error')
    return
  }

  slots.value = {}

  // 🔥 SEM FILTRO NO BACK AQUI (EVITA BUG)
  const baseList = selectedService.value
    ? allProfessionals.value.filter(p =>
        p.services.some(
          s => s.service.id === selectedService.value
        )
      )
    : allProfessionals.value

  professionals.value = baseList

  for (const p of baseList) {
    const res = await api.get('/appointments/availability', {
      params: {
        professionalId: p.id,
        serviceId: selectedService.value || '',
        date: selectedDate.value
      }
    })

    slots.value[p.id] = res.data
  }
}

/* =========================
   BOOKING
========================= */
function openConfirm(professional, slot) {
  modal.value = {
    open: true,
    professional,
    slot,
    date: selectedDate.value
  }
}

async function confirmBooking() {
  try {
    await api.post('/appointments', {
      customerId: auth.user.id,
      professionalId: modal.value.professional.id,
      serviceId: selectedService.value,
      startAt: `${modal.value.date}T${modal.value.slot}:00Z`
    })

    modal.value.open = false
    await loadAvailability()

    toast.show({
      message: 'Agendamento realizado com sucesso',
      type: 'success'
    })

  } catch (err) {
    const message =
      err?.response?.data?.message || 'Erro ao agendar horário'

    toast.show({
      message,
      type: 'error'
    })
  }
}

/* =========================
   MY APPOINTMENTS
========================= */
async function loadMyAppointments() {
 const res = await api.get('/appointments')
  myAppointments.value = res.data
  showAppointmentsModal.value = true
  console.log('APPOINTMENTS:', res.data)
}

/* =========================
   CANCEL
========================= */
async function cancelAppointment(id) {
  await api.patch(`/appointments/${id}/cancel`)
  await loadMyAppointments()
}

/* =========================
   RESCHEDULE
========================= */
function openReschedule(appointment) {
  rescheduleModal.value = {
    open: true,
    appointmentId: appointment.id,
    date: appointment.startAt.split('T')[0],
    time: new Date(appointment.startAt).toISOString().slice(11, 16)
  }
}

async function confirmReschedule() {
  rescheduleError.value = ''

  try {
    await api.patch(
      `/appointments/${rescheduleModal.value.appointmentId}/reschedule`,
      {
        startAt: `${rescheduleModal.value.date}T${rescheduleModal.value.time}:00Z`
      }
    )

    rescheduleModal.value.open = false
    await loadMyAppointments()

    toast.show({
      message: 'Agendamento remarcado com sucesso',
      type: 'success'
    })

  } catch (err) {
    rescheduleError.value =
      err?.response?.data?.message ||
      'Horário indisponível ou já está ocupado'
  }
}
/* =========================
   UTIL
========================= */
function formatDate(date) {
  return new Date(date).toLocaleString('pt-BR', { timeZone: 'UTC' })
}
</script>

<style scoped>
.input {
  @apply w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500;
}
</style>