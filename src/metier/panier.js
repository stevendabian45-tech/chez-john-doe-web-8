// US-11 : garder le contenu du panier privé dans une closure.
export function creerPanier(lignesInitiales = []) {
  const contenu = new Map(
    lignesInitiales.map((ligne) => [ligne.id, { ...ligne }]),
  );

  return {
    ajouter(plat) {
      const ligne = contenu.get(plat.id);

      if (ligne) {
        contenu.set(plat.id, { ...ligne, quantite: ligne.quantite + 1 });
        return;
      }

      contenu.set(plat.id, {
        id: plat.id,
        nom: plat.nom,
        prix: plat.prix,
        quantite: 1,
      });
    },
    lignes() {
      return [...contenu.values()];
    },
    // US-12 : mettre à jour ou retirer une ligne et recalculer le panier.
    changerQuantite(id, ecart) {
      const ligne = contenu.get(id);
      if (!ligne) {
        return;
      }

      const quantite = ligne.quantite + ecart;
      if (quantite <= 0) {
        contenu.delete(id);
        return;
      }

      contenu.set(id, { ...ligne, quantite });
    },
    retirer(id) {
      contenu.delete(id);
    },
    total() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.prix * ligne.quantite,
        0,
      );
    },
    nombreArticles() {
      return [...contenu.values()].reduce(
        (somme, ligne) => somme + ligne.quantite,
        0,
      );
    },
    // US-14 : vider le panier après l'enregistrement de la commande.
    vider() {
      contenu.clear();
    },
  };
}
