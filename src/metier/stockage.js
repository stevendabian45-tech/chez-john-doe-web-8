// US-13 : conserver le panier dans le stockage local du navigateur.
const CLE = "chez-john-doe:panier";

// US-13 : enregistrer les lignes après chaque modification.
export function sauvegarderPanier(lignes) {
  localStorage.setItem(CLE, JSON.stringify(lignes));
}

// US-13 : restaurer le panier, ou repartir vide si sa sauvegarde est illisible.
export function chargerPanier() {
  const sauvegarde = localStorage.getItem(CLE);
  if (sauvegarde === null) {
    return [];
  }

  try {
    const lignes = JSON.parse(sauvegarde);
    return Array.isArray(lignes) ? lignes : [];
  } catch (erreur) {
    if (erreur instanceof SyntaxError) {
      return [];
    }

    throw erreur;
  }
}
