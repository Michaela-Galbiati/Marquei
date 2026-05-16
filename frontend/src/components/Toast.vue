<template>
  <transition name="fade">
    <div
      v-if="toast.visible"
      class="fixed top-5 right-5 px-5 py-3 rounded-xl shadow-lg text-white text-sm"
      :class="bgClass"
    >
      {{ toast.message }}
    </div>
  </transition>
</template>

<script setup>
import { useToastStore } from '../stores/toast'
import { computed } from 'vue'

const toast = useToastStore()

const bgClass = computed(() => {
  return {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  }[toast.type]
})
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>