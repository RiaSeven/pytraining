<template>
  <div class="min-h-screen bg-gray-50 text-gray-800">
    <Navbar />

    <main class="pt-20 p-4">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue'
import { RouterView } from 'vue-router'
</script>
