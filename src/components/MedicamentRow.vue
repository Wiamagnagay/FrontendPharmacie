<template>
<tr>
  <td>
    <div class="nom-photo">
      <img
        v-if="med.photo && !erreurPhoto"
        :src="med.photo"
        class="miniature"
        alt="photo"
        @error="erreurPhoto = true"
      />
      <span v-else class="icone-defaut">💊</span>
      <strong>{{ med.denomination }}</strong>
    </div>
  </td>
  <td><span class="badge-forme">{{ med.formepharmaceutique }}</span></td>
  <td>
    <div class="qte-actions">
      <button class="btn-rond" @click.stop="$emit('decrement')">-</button>
      <span class="qte-chiffre" :class="{ 'alerte': med.qte <= 5 }">{{ med.qte }}</span>
      <button class="btn-rond" @click.stop="$emit('increment')">+</button>
    </div>
  </td>
  <td>
    <button class="action-link edit" @click.stop="$emit('edit')">Modifier</button>
    <button class="action-link delete" @click.stop="$emit('delete')">Supprimer</button>
  </td>
</tr>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps(['med']);
defineEmits(['increment', 'decrement', 'edit', 'delete']);

const erreurPhoto = ref(false);

watch(() => props.med.photo, (nouvellePhoto) => {
if (nouvellePhoto) erreurPhoto.value = false;
});
</script>

<style scoped>
.nom-photo { display: flex; align-items: center; gap: 12px; }
.miniature { width: 45px; height: 45px; object-fit: cover; border-radius: 8px; border: 1px solid #eee; }
.icone-defaut { font-size: 24px; width: 45px; text-align: center; }
.badge-forme { background: #f0f7f2; color: #27ae60; padding: 4px 10px; border-radius: 20px; font-size: 0.85rem; border: 1px solid #d4e9db; }
.qte-actions { display: flex; align-items: center; gap: 12px; }
.btn-rond { width: 28px; height: 28px; border-radius: 50%; border: 1px solid #27ae60; background: white; color: #27ae60; cursor: pointer; font-weight: bold; }
.btn-rond:hover { background: #27ae60; color: white; }
.qte-chiffre { font-weight: 800; min-width: 25px; text-align: center; }
.alerte { color: #e74c3c; }
.action-link { background: none; border: none; cursor: pointer; font-weight: 600; text-decoration: underline; font-size: 0.9rem; }
.edit { color: #2980b9; margin-right: 10px; }
.delete { color: #c0392b; }
</style>