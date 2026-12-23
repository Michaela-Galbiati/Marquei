<template>
  <h1 class="text-2xl font-bold">Criar Agendamento</h1>
  <button type="button" @click="createAppointment">Criar agendamento</button>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { api } from "../services/api";

const message = ref('');

const form = ref({
  customerId: '',
  professionalId: '',
  serviceId: '',
  startAt: '',
});

const createAppointment = async () => {
  try {
    await api.post('/appointments', {
      ...form.value,
      startAt: new Date(form.value.startAt).toISOString(),
    });

    message.value = 'Agendamento criado com sucesso!';
  } catch (error: any) {
    message.value =
      error?.response?.data?.message || 'Erro ao criar agendamento';
  }
};
</script>

<style scoped>
.container {
  max-width: 500px;
  margin: auto;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

input {
  padding: 8px;
}
</style>