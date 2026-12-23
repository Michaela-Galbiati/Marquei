<template>
  <h1 class="text-2xl font-bold">Dashboard</h1>
  <button type="button" @click="goAppointments">Agendamentos</button>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";

const router = useRouter();

const goAppointments = () => {
  router.push("/appointments");
};
</script>