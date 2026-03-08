<template>
<div class="page-container">
  <div class="header-table">
    <h2>Inventaire Pharmacie</h2>
    <router-link to="/ajouter" class="btn-add-top">＋ Ajouter un médicament</router-link>
  </div>

  <div class="search-bar">
    <input v-model="search" type="text" placeholder="Rechercher par nom..." />
  </div>

  <div class="table-wrapper">
    <table class="main-table">
      <thead>
        <tr>
          <th>Médicament</th>
          <th>Forme</th>
          <th>Stock</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <MedicamentRow
          v-for="m in filteredMeds"
          :key="m.id"
          :med="m"
          @increment="modifierQte(m, 1)"
          @decrement="modifierQte(m, -1)"
          @delete="supprimer(m.id)"
          @edit="ouvrirModal(m)"
        />
      </tbody>
    </table>
  </div>

  <div v-if="medEnEdition" class="modal-overlay" @click.self="fermerModal">
    <div class="modal-card">
      <h3>✏️ Modifier les informations</h3>

      <div class="field">
        <label>Nom</label>
        <input v-model="medEnEdition.denomination" type="text" />
      </div>

      <div class="field">
        <label>Forme pharmaceutique</label>
        <select v-model="medEnEdition.formepharmaceutique">
          <option value="">-- Choisir --</option>
          <option v-for="f in formes" :key="f" :value="f">{{ f }}</option>
          <option value="__custom__">Autre (saisir manuellement)</option>
        </select>
        <input
          v-if="medEnEdition.formepharmaceutique === '__custom__'"
          v-model="formePersonnalisee"
          type="text"
          placeholder="Saisir une forme..."
          class="input-custom"
        />
      </div>

      <div class="field">
        <label>Quantité</label>
        <input v-model.number="medEnEdition.qte" type="number" min="0" />
      </div>

      <div class="field">
        <label>URL de la photo</label>
        <input v-model="medEnEdition.photo" type="text" placeholder="https://..." />
        <img v-if="medEnEdition.photo" :src="medEnEdition.photo" class="apercu-photo" alt="aperçu" />
      </div>

      <div class="modal-buttons">
        <button class="btn-cancel" @click="fermerModal">Annuler</button>
        <button class="btn-confirm" @click="validerModif" :disabled="enCours">
          {{ enCours ? 'Enregistrement...' : 'Enregistrer' }}
        </button>
      </div>
    </div>
  </div>
</div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { getMedicaments, modifierMedicament, supprimerMedicament } from '@/services/api';
import MedicamentRow from '@/components/MedicamentRow.vue';

const medicaments = ref([]);
const search = ref('');
const medEnEdition = ref(null);
const formePersonnalisee = ref('');
const enCours = ref(false);

const formes = [
'Comprimé', 'Gélule', 'Sirop', 'Gouttes', 'Pommade',
'Patch', 'Injectable', 'Suppositoire', 'Effervescent', 'Spray', 'Poudre', 'Autre'
];

const charger = async () => {
medicaments.value = await getMedicaments();
};

const filteredMeds = computed(() =>
medicaments.value.filter(m =>
  m.denomination?.toLowerCase().includes(search.value.toLowerCase())
)
);

const modifierQte = async (m, delta) => {
const nouvelleQte = Math.max(0, m.qte + delta);
m.qte = nouvelleQte;
try {
  await modifierMedicament({ ...m, qte: nouvelleQte });
} catch (e) {
  console.error(e);
  m.qte = Math.max(0, nouvelleQte - delta);
  alert('Erreur lors de la modification de la quantité');
}
};

const supprimer = async (id) => {
if (confirm('Voulez-vous supprimer ce médicament ?')) {
  await supprimerMedicament(id);
  medicaments.value = medicaments.value.filter(m => m.id !== id);
}
};

const ouvrirModal = (m) => {
medEnEdition.value = { ...m };
formePersonnalisee.value = '';
};

const fermerModal = () => {
medEnEdition.value = null;
formePersonnalisee.value = '';
};

const validerModif = async () => {
if (enCours.value) return;
enCours.value = true;
try {
  const payload = { ...medEnEdition.value };
  if (payload.formepharmaceutique === '__custom__') {
    payload.formepharmaceutique = formePersonnalisee.value;
  }
  await modifierMedicament(payload);
  const index = medicaments.value.findIndex(x => x.id === payload.id);
  if (index !== -1) {
    medicaments.value[index] = { ...payload };
  }
  fermerModal();
} catch (e) {
  console.error(e);
  alert('Erreur lors de la modification');
} finally {
  enCours.value = false;
}
};

onMounted(charger);
</script>

<style scoped>
.page-container { max-width: 1100px; margin: 30px auto; padding: 0 20px; }
.header-table { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
.btn-add-top { background: #27ae60; color: white; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; transition: 0.3s; }
.btn-add-top:hover { background: #219150; transform: translateY(-2px); }
.search-bar input { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #ddd; margin-bottom: 20px; box-sizing: border-box; }
.table-wrapper { background: white; border-radius: 15px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); overflow: hidden; }
.main-table { width: 100%; border-collapse: collapse; }
.main-table th { background: #f9fbf9; padding: 18px; text-align: left; border-bottom: 2px solid #27ae60; color: #7f8c8d; }
.main-table td { padding: 14px 18px; border-bottom: 1px solid #f0f0f0; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-card { background: white; padding: 30px; border-radius: 15px; width: 420px; display: flex; flex-direction: column; gap: 12px; max-height: 90vh; overflow-y: auto; }
.modal-card h3 { color: #27ae60; margin: 0 0 8px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-weight: bold; color: #2c3e50; font-size: 0.9rem; }
.field input, .field select { padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 0.95rem; font-family: inherit; }
.input-custom { border-style: dashed; color: #555; margin-top: 4px; }
.apercu-photo { width: 70px; height: 70px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; margin-top: 8px; }
.modal-buttons { display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px; }
.btn-confirm { background: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; }
.btn-confirm:disabled { background: #a8d5b8; cursor: not-allowed; }
.btn-cancel { background: #eee; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; }
</style>