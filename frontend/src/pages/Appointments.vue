<template>
  <h1 class="text-2xl font-bold">Agendamentos</h1>
  <button type="button" @click="create">Novo agendamento</button>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { api } from "../services/api";
import { useRouter } from "vue-router";

const list = ref<any[]>([]);
const router = useRouter();

const load = async () => {
  const res = await api.get("/appointments");
  list.value = res.data;
};

const create = () => {
  router.push("/create");
};

onMounted(load);
</script>