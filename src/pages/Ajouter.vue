<template>
<div class="form-container">
  <div class="card">
    <h3>✚ Nouveau Médicament</h3>

    <div class="field">
      <label>Nom de la molécule</label>
      <input v-model="newMed.denomination" type="text" placeholder="Ex: Ibuprofène" />
    </div>

    <div class="field">
      <label>Catégorie</label>
      <select v-model="newMed.categorieHref">
        <option value="">-- Choisir --</option>
        <option v-for="c in categories" :key="c.code" :value="c.href">{{ c.libelle }}</option>
      </select>
    </div>

    <div class="field">
      <label>Forme pharmaceutique</label>
      <select v-model="newMed.formepharmaceutique">
        <option value="">-- Choisir --</option>
        <option v-for="f in formes" :key="f" :value="f">{{ f }}</option>
        <option value="__custom__">Autre (saisir manuellement)</option>
      </select>
      <input
        v-if="newMed.formepharmaceutique === '__custom__'"
        v-model="formePersonnalisee"
        type="text"
        placeholder="Saisir une forme..."
        class="input-custom"
      />
    </div>

    <div class="field">
      <label>Quantité en stock</label>
      <input v-model.number="newMed.qte" type="number" min="0" />
    </div>

    <div class="field">
      <label>URL de la photo (optionnel)</label>
      <input v-model="newMed.photo" type="text" placeholder="https://..." />
      <img v-if="newMed.photo" :src="newMed.photo" class="apercu-photo" alt="aperçu" />
    </div>

    <button class="btn-submit" @click="creer" :disabled="enCours">
      {{ enCours ? 'Ajout en cours...' : "Ajouter à l'inventaire" }}
    </button>
    <router-link to="/" class="link-back">Annuler et revenir</router-link>
  </div>
</div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ajouterMedicament, getCategories } from '@/services/api';

const router = useRouter();
const formePersonnalisee = ref('');
const enCours = ref(false);
const categories = ref([]);

const formes = [
'Comprimé', 'Gélule', 'Sirop', 'Gouttes', 'Pommade',
'Patch', 'Injectable', 'Suppositoire', 'Effervescent', 'Spray', 'Poudre', 'Autre'
];

const newMed = ref({
denomination: '',
formepharmaceutique: '',
categorieHref: '',
qte: 0,
photo: '',
});

const creer = async () => {
if (!newMed.value.denomination) return alert('Le nom est obligatoire');
if (!newMed.value.categorieHref) return alert('La catégorie est obligatoire');
if (!newMed.value.formepharmaceutique) return alert('La forme est obligatoire');
if (enCours.value) return;
enCours.value = true;
try {
  const forme = newMed.value.formepharmaceutique === '__custom__'
    ? formePersonnalisee.value
    : newMed.value.formepharmaceutique;

  await ajouterMedicament({
    denomination: newMed.value.denomination,
    formepharmaceutique: forme,
    qte: newMed.value.qte,
    photo: newMed.value.photo || null,
    categorieHref: newMed.value.categorieHref,
  });
  router.push('/');
} catch (e) {
  console.error(e);
  alert("Erreur lors de l'ajout");
} finally {
  enCours.value = false;
}
};

onMounted(async () => {
categories.value = await getCategories();
});
</script>

<style scoped>
.form-container { display: flex; justify-content: center; padding: 60px 20px; }
.card { background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); width: 100%; max-width: 450px; }
.card h3 { color: #27ae60; margin-bottom: 24px; }
.field { margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px; }
.field label { font-weight: bold; color: #2c3e50; font-size: 0.9rem; }
.field input, .field select { padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; font-family: inherit; }
.input-custom { border-style: dashed; color: #555; margin-top: 4px; }
.apercu-photo { width: 70px; height: 70px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; margin-top: 8px; }
.btn-submit { width: 100%; padding: 15px; background: #27ae60; color: white; border: none; border-radius: 10px; font-weight: bold; cursor: pointer; font-size: 1.1rem; margin-bottom: 15px; }
.btn-submit:disabled { background: #a8d5b8; cursor: not-allowed; }
.btn-submit:hover:not(:disabled) { background: #219150; }
.link-back { display: block; text-align: center; color: #7f8c8d; text-decoration: none; font-size: 0.9rem; }
</style>