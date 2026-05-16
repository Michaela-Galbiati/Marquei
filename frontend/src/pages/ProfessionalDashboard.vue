<template>
  <div class="min-h-screen bg-blue-50 p-6">

    <!-- HEADER -->
    <div class="mb-6 flex justify-between items-end">

      <div>
        <h1 class="text-2xl font-bold text-gray-800">
          Minha Agenda
        </h1>

        <p class="text-sm text-gray-500">
          Gerencie seus atendimentos
        </p>
      </div>

      <input
        type="date"
        v-model="selectedDate"
        class="border rounded-xl px-3 py-2"
      />

    </div>

    <!-- EMPTY -->
    <div
      v-if="filteredAppointments.length === 0"
      class="text-center text-gray-500 mt-10"
    >
      Nenhum agendamento encontrado
    </div>

    <!-- LISTA -->
    <div class="grid gap-4">

      <div
        v-for="a in filteredAppointments"
        :key="a.id"
        class="bg-white p-5 rounded-2xl shadow flex justify-between items-center"
      >

        <!-- INFO -->
        <div>

          <div class="flex items-center gap-3">

            <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-700">
              {{ a.customer?.name?.charAt(0) }}
            </div>

            <div>
              <p class="font-semibold text-gray-800">
                {{ a.service?.name }}
              </p>

              <p class="text-sm text-gray-500">
                {{ a.customer?.name }}
              </p>
            </div>

          </div>

          <p class="text-xs text-gray-400 mt-2">
            🕒 {{ formatDate(a.startAt) }}
          </p>

          <span
            class="text-xs px-3 py-1 rounded-full inline-block mt-2"
            :class="statusClass(a.status)"
          >
            {{ a.status }}
          </span>

        </div>

        <!-- ACTIONS -->
        <div v-if="a.status === 'SCHEDULED'" class="flex gap-2">

          <button
            @click="updateStatus(a.id, 'COMPLETED')"
            class="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-xl text-xs"
          >
            Realizado
          </button>

          <button
            @click="updateStatus(a.id, 'NO_SHOW')"
            class="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded-xl text-xs"
          >
            No-show
          </button>

          <button
            @click="updateStatus(a.id, 'CANCELLED')"
            class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-xl text-xs"
          >
            Cancelar
          </button>

        </div>

      </div>

    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const appointments = ref([])
const professionalId = ref(null)

const selectedDate = ref(
  new Date().toISOString().split('T')[0]
)

/* =========================
   INIT (CORRETO)
========================= */
onMounted(async () => {
  try {
    const profRes = await api.get(
      `/professionals/by-user/${auth.user.id}`
    )

    professionalId.value = profRes.data.id

    await loadAppointments()
  } catch (err) {
    console.error('Erro ao carregar profissional', err)
  }
})

/* =========================
   LOAD APPOINTMENTS
========================= */
async function loadAppointments() {
  if (!professionalId.value) return

  const res = await api.get('/appointments', {
    params: {
      professionalId: professionalId.value
    }
  })

  appointments.value = res.data
}

/* =========================
   FILTER
========================= */
const filteredAppointments = computed(() => {
  return appointments.value.filter(a =>
    a.startAt?.startsWith(selectedDate.value)
  )
})

/* =========================
   UPDATE STATUS
========================= */
async function updateStatus(id, status) {
  await api.patch(`/appointments/${id}/status`, {
    status
  })

  await loadAppointments()
}

/* =========================
   HELPERS
========================= */
function formatDate(date) {
  return new Date(date).toLocaleString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

function statusClass(status) {
  return {
    SCHEDULED: 'bg-blue-100 text-blue-700',
    CANCELLED: 'bg-red-100 text-red-700',
    COMPLETED: 'bg-green-100 text-green-700',
    NO_SHOW: 'bg-gray-100 text-gray-700'
  }[status]
}
</script>