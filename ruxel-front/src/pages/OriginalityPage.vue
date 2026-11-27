<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api, errMsg } from '../api/client'
import { useProjet } from '../stores/projet'
import ScoreGauge from '../components/ScoreGauge.vue'
import Spinner from '../components/Spinner.vue'
import ErrorBox from '../components/ErrorBox.vue'
const s = useProjet(), router = useRouter()
const loading = ref(false), err = ref('')
async function load() {
  if (s.originalite) return
  loading.value = true; err.value = ''
  try { s.originalite = await api.originality({ projet_id: s.projet_id }) } catch (e) { err.value = errMsg(e) } finally { loading.value = false }
}
onMounted(load)
</script>
<template>
  <h1 class="h1 mb-8">Originalité de l’idée</h1>
  <Spinner v-if="loading">Recherche de projets similaires…</Spinner>
  <ErrorBox v-else-if="err" :message="err" @retry="load" />
  <div v-else-if="s.originalite" class="space-y-6">
    <div class="card flex flex-wrap items-center gap-6">
      <ScoreGauge :value="s.originalite.score_nouveaute" label="nouveauté" />
      <p class="max-w-sm text-sm text-mu"><span class="tag !border-rd !text-rd">Estimation</span><br /><br />Ce score est une estimation, pas une vraie recherche de brevets.</p>
    </div>
    <div class="space-y-px bg-ln"><div v-for="x in s.originalite.similaires" :key="x.nom" class="flex items-center justify-between gap-4 bg-p1 p-4">
      <div><div class="font-bold">{{ x.nom }}</div><div class="text-sm text-mu">{{ x.note }}</div></div><div class="text-right"><div class="text-xl font-bold text-rd">{{ x.similarite }}%</div><div class="text-[10px] uppercase text-mu">similaire</div></div></div></div>
    <div class="border-l-2 border-rd bg-p1 p-4 text-sm">{{ s.originalite.conseil }}</div>
    <div class="flex gap-3"><button class="btn-ghost" @click="router.push('/idee')">← Retour</button><button class="btn" @click="router.push('/variantes')">Continuer →</button></div>
  </div>
</template>
