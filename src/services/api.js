const API_URL = 'https://devoirprojetpharmacie.onrender.com/api/medicaments';
const CAT_URL = 'https://devoirprojetpharmacie.onrender.com/api/categories';

export async function getCategories() {
  const reponse = await fetch(`${CAT_URL}?size=100`);
  const data = await reponse.json();
  return data._embedded.categories.map((c) => ({
    code: c.code,
    libelle: c.libelle,
    href: c._links.self.href,
  }));
}

export async function getMedicaments() {
  const reponse = await fetch(`${API_URL}?size=1000`);
  const data = await reponse.json();
  return data._embedded.medicaments.map((m) => ({
    id: m.reference,
    denomination: m.nom,
    formepharmaceutique: m.quantiteParUnite,
    qte: m.unitesEnStock,
    photo: m.imageURL ?? null,
    niveauDeReappro: m.niveauDeReappro,
    prixUnitaire: m.prixUnitaire,
  }));
}

export async function ajouterMedicament(medicament) {
  const reponse = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nom: medicament.denomination,
      quantiteParUnite: medicament.formepharmaceutique,
      unitesEnStock: Number(medicament.qte ?? 0),
      imageURL: medicament.photo ?? null,
      prixUnitaire: 0,
      niveauDeReappro: 10,
      indisponible: false,
      categorie: medicament.categorieHref,
    }),
  });
  if (!reponse.ok) {
    const err = await reponse.text();
    console.error('Erreur API:', reponse.status, err);
    throw new Error('Échec ajout');
  }
  return reponse.json();
}

export async function supprimerMedicament(id) {
  const lignesReponse = await fetch(`${API_URL}/${id}/lignes`);
  if (lignesReponse.ok) {
    const lignesData = await lignesReponse.json();
    if (lignesData._embedded?.lignes) {
      for (const ligne of lignesData._embedded.lignes) {
        await fetch(ligne._links.self.href, { method: 'DELETE' });
      }
    }
  }
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
}

export async function modifierMedicament(medicament) {
  const reponse = await fetch(`${API_URL}/${medicament.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nom: medicament.denomination,
      quantiteParUnite: medicament.formepharmaceutique,
      unitesEnStock: Number(medicament.qte ?? 0),
      imageURL: medicament.photo ?? null,
      prixUnitaire: medicament.prixUnitaire ?? 0,
      niveauDeReappro: medicament.niveauDeReappro ?? 10,
      indisponible: false,
    }),
  });
  if (!reponse.ok) {
    const err = await reponse.text();
    console.error('Erreur API:', reponse.status, err);
    throw new Error('Échec modification');
  }
}
