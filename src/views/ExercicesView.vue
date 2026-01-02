<template>
  <div class="flex flex-col md:flex-row min-h-[calc(100vh-5rem)] relative">

    <div class="md:hidden p-4 bg-white border-b flex justify-between items-center sticky top-16 z-30">
      <span class="font-bold text-gray-700 truncate mr-2" v-if="exoActuel">{{ exoActuel.titre }}</span>
      <button @click="isSidebarOpen = !isSidebarOpen"
        class="text-emerald-600 font-medium px-3 py-1 border border-emerald-200 rounded hover:bg-emerald-50 shrink-0">
        {{ isSidebarOpen ? 'Fermer' : '≡ Liste Exos' }}
      </button>
    </div>

    <aside
      class="bg-white border-r border-gray-200 shadow-sm overflow-y-auto md:w-1/4 md:sticky md:top-20 md:h-[calc(100vh-5rem)]"
      :class="isSidebarOpen ? 'fixed inset-0 top-16 z-40 w-full block' : 'hidden md:block'">
      <div class="p-4 bg-emerald-50 border-b border-emerald-100 flex justify-between items-center">
        <h2 class="font-bold text-emerald-800 uppercase tracking-wide text-sm">Liste des Exercices</h2>
        <button @click="isSidebarOpen = false" class="md:hidden text-emerald-800">✕</button>
      </div>

      <div class="flex flex-col pb-20 md:pb-0">
        <div v-for="(serie, index) in series" :key="index" class="border-b border-gray-100">
          <button @click="toggleSerie(index)"
            class="w-full flex justify-between items-center p-4 hover:bg-gray-50 transition-colors text-left focus:outline-none">
            <span class="font-semibold text-gray-700">{{ serie.titre }}</span>
            <svg class="w-5 h-5 text-gray-400 transform transition-transform duration-200"
              :class="{ 'rotate-180': serie.isOpen }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div v-show="serie.isOpen" class="bg-gray-50 px-4 py-2 space-y-1">
            <div v-for="exo in serie.exercices" :key="exo.id"
              class="pl-4 py-2 text-sm text-gray-600 hover:text-emerald-600 cursor-pointer border-l-2 transition-colors flex items-center justify-between"
              :class="exoActuel && exoActuel.id === exo.id ? 'border-emerald-500 font-medium text-emerald-700' : 'border-transparent'"
              @click="selectionnerExo(exo)">
              <span>{{ exo.titre }}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <main class="w-full md:w-3/4 p-6 bg-gray-50 overflow-y-auto">
      <div v-if="exoActuel" class="max-w-4xl mx-auto flex flex-col h-full animate-fade-in">

        <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold text-emerald-600 uppercase tracking-wider">{{ exoActuel.serie }}</span>
            <span class="text-xs text-gray-400">ID: {{ exoActuel.id }}</span>
          </div>
          <h1 class="text-2xl font-bold text-gray-800 mb-4">{{ exoActuel.titre }}</h1>
          <div class="bg-blue-50 border-l-4 border-blue-400 p-4 text-blue-900" v-html="exoActuel.consigne"></div>
        </div>

        <div
          class="flex-grow flex flex-col bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden min-h-[300px]">
          <div class="bg-gray-100 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
            <span class="font-mono text-sm text-gray-600">editor.py</span>
            <button
              class="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded text-sm font-medium transition-colors flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Exécuter
            </button>
          </div>
          <textarea
            class="w-full h-full p-4 font-mono text-sm bg-slate-900 text-slate-100 focus:outline-none resize-none"
            spellcheck="false" v-model="codeUtilisateur"></textarea>
        </div>

        <div
          class="mt-4 bg-black rounded-lg p-4 font-mono text-sm h-32 overflow-y-auto text-green-400 border border-gray-700 shadow-inner">
          <div class="opacity-50 mb-2">// Console de sortie</div>
          <div>>>> En attente d'exécution...</div>
        </div>

        <div class="mt-8 flex justify-between">
          <button @click="naviguer(-1)" :disabled="!peutReculer"
            class="flex items-center text-gray-500 hover:text-emerald-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <span class="mr-2">←</span> Exercice Précédent
          </button>

          <button @click="naviguer(1)" :disabled="!peutAvancer"
            class="flex items-center font-medium text-emerald-600 hover:text-emerald-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            Exercice Suivant <span class="ml-2">→</span>
          </button>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { exercices } from '../data/exercices.js'

const series = ref([])
const exoActuel = ref(null)
const codeUtilisateur = ref('')
const isSidebarOpen = ref(false)

const organiserExercices = () => {
  const groupes = {}
  exercices.forEach(exo => {
    if (!groupes[exo.serie]) {
      groupes[exo.serie] = { titre: exo.serie, isOpen: false, exercices: [] }
    }
    groupes[exo.serie].exercices.push(exo)
  })
  series.value = Object.values(groupes)
  if (series.value.length > 0) series.value[0].isOpen = true
}

const toggleSerie = (index) => {
  if (!series.value[index].isOpen) {
    series.value.forEach((s, i) => { if (i !== index) s.isOpen = false })
  }
  series.value[index].isOpen = !series.value[index].isOpen
}

const selectionnerExo = (exo) => {
  exoActuel.value = exo
  codeUtilisateur.value = exo.code
  isSidebarOpen.value = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// --- LOGIQUE DE NAVIGATION ---
const getIndicesActuels = () => {
  if (!exoActuel.value) return { c: -1, l: -1 }
  for (let c = 0; c < series.value.length; c++) {
    const l = series.value[c].exercices.findIndex(item => item.id === exoActuel.value.id)
    if (l !== -1) return { c, l }
  }
  return { c: -1, l: -1 }
}

const peutReculer = computed(() => {
  const { c, l } = getIndicesActuels()
  return c > 0 || l > 0
})

const peutAvancer = computed(() => {
  const { c, l } = getIndicesActuels()
  if (c === -1) return false
  const derniereSerie = c === series.value.length - 1
  const dernierExo = l === series.value[c].exercices.length - 1
  return !(derniereSerie && dernierExo)
})

const naviguer = (direction) => {
  const { c, l } = getIndicesActuels()
  if (c === -1) return

  let nouvelleS = c
  let nouvelE = l + direction

  if (nouvelE < 0) {
    nouvelleS--
    if (nouvelleS >= 0) {
      nouvelE = series.value[nouvelleS].exercices.length - 1
      series.value[c].isOpen = false
      series.value[nouvelleS].isOpen = true
    }
  }
  else if (nouvelE >= series.value[c].exercices.length) {
    nouvelleS++
    if (nouvelleS < series.value.length) {
      nouvelE = 0
      series.value[c].isOpen = false
      series.value[nouvelleS].isOpen = true
    }
  }

  if (nouvelleS >= 0 && nouvelleS < series.value.length) {
    selectionnerExo(series.value[nouvelleS].exercices[nouvelE])
  }
}

onMounted(() => {
  organiserExercices()
  if (series.value.length > 0 && series.value[0].exercices.length > 0) {
    selectionnerExo(series.value[0].exercices[0])
  }
})
</script>

<style>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>