const CLE = "chez-john-doe:panier";

export function sauvegarderPanier(lignes) {
  localStorage.setItem(CLE, JSON.stringify(lignes));
}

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
