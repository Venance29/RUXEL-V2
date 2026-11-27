<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDebounceFn } from '@vueuse/core'
import { api, errMsg } from '../api/client'
import { useProjet } from '../stores/projet'
import DynamicField from '../components/DynamicField.vue'
import ClientTypePanel from '../components/ClientTypePanel.vue'
import LiveScoreBar from '../components/LiveScoreBar.vue'
import Spinner from '../components/Spinner.vue'
import ErrorBox from '../components/ErrorBox.vue'
const s = useProjet(), router = useRouter()
const loading = ref(false), computing = ref(false), launching = ref(false), err = ref(''), live = ref({})
async function load() {
  loading.value = true; err.value = ''
  try {
    if (!s.profil || s.profil.domaine !== s.domaine) {
      s.profil = await api.profile(s.domaine)
      s.parametres = Object.fromEntries(s.profil.parametres.map((p) => [p.id, p.defaut]))
      s.client_type = s.profil.clients_types[0]
    }
    await preview()
  } catch (e) { err.value = errMsg(e) } finally { loading.value = false }
}
async function preview() {
  if (!s.profil) return
  computing.value = true
  try { live.value = await api.preview({ domaine: s.domaine, variante_id: s.variante.id, parametres: s.parametres, client_type: { id: s.client_type.id } }) }
  catch (e) { err.value = errMsg(e) } finally { computing.value = false }
}
const debounced = useDebounceFn(preview, 300)
watch(() => [s.parametres, s.client_type], debounced, { deep: true })
async function lancer() {
  launching.value = true; err.value = ''
  try { s.simulation_id = (await api.simulate({ projet_id: s.projet_id, variante_id: s.variante.id, domaine: s.domaine, parametres: s.parametres, client_type: { id: s.client_type.id } })).simulation_id
    s.resultat = null; router.push('/simulation') }
  catch (e) { err.value = errMsg(e) } finally { launching.value = false }
}
onMounted(load)
</script>
<template>
  <h1 class="h1 mb-2">Paramètres du test</h1><p class="mb-8 text-mu">Variante {{ s.variante.id }} · {{ s.variante.nom }}. Le score bouge en direct.</p>
  <Spinner v-if="loading">Chargement du profil…</Spinner>
  <ErrorBox v-if="err" :message="err" @retry="load" />
  <div v-if="s.profil" class="grid gap-8 lg:grid-cols-[1fr_320px]">
    <div class="space-y-6">
      <div class="card space-y-6"><DynamicField v-for="p in s.profil.parametres" :key="p.id" :p="p" v-model="s.parametres[p.id]" /></div>
      <div><span class="label">Client type</span><ClientTypePanel :types="s.profil.clients_types" v-model="s.client_type" /></div>
    </div>
    <aside class="space-y-4 lg:sticky lg:top-24 lg:self-start">
      <LiveScoreBar :score="live.score" :verdict="live.verdict" :benefice="live.benefice" :loading="computing" />
      <button class="btn w-full" :disabled="launching" @click="lancer">{{ launching ? 'Lancement…' : 'Lancer la simulation' }}</button>
      <button class="btn-ghost w-full" @click="router.push('/variantes')">← Retour</button>
    </aside>
  </div>
</template>
