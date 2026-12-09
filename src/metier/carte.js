// Les traitements sur la carte.
// Règle : ce fichier ne touche PAS au DOM (pas de document.…).
// Ses fonctions reçoivent des données et renvoient des données, sans modifier ce qu'elles reçoivent.

// Formate un prix : 3500 → "3 500 FCFA". (Fournie.)
export function formaterPrix(prix) {
  return `${prix.toLocaleString("fr-FR")} FCFA`;
}

// ---------------------------------------------------------------------------
// US-06 : listerCategories(plats)
//   Renvoie le tableau des catégories, sans doublon : ["plat", "entree", "boisson", "dessert"].
//   Utilisez un Set.
//
// export function listerCategories(plats) { … }

// US-06 : filtrerParCategorie(plats, categorie)
//   Renvoie tous les plats si categorie vaut "toutes", sinon seulement ceux de cette catégorie.
//   Utilisez filter.
//
export function listerCategories(plats) {
  return [...new Set(plats.map((plat) => plat.categorie))];
}

export function filtrerParCategorie(plats, categorie) {
  if (categorie === "toutes") {
    return plats;
  }

  return plats.filter((plat) => plat.categorie === categorie);
}

// US-07 : trier une copie sans modifier le tableau de la carte.
export function trierPlats(plats, critere) {
  const platsTries = [...plats];

  switch (critere) {
    case "prix-croissant":
      return platsTries.sort((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return platsTries.sort((a, b) => b.prix - a.prix);
    case "nom":
      return platsTries.sort((a, b) => a.nom.localeCompare(b.nom));
    default:
      return platsTries;
  }
}
