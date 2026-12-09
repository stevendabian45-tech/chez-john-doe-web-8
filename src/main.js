<<<<<<< HEAD

// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

import { API, obtenirJSON } from "./api/client.js";

import * as uiCarte from "./ui/carte.js";

=======
import "./style.css";
import { envoyerJSON, obtenirJSON } from "./api/client.js";
import {
  afficherChargement,
  effacerEtat,
  afficherErreur,
  afficherPlats,
  liste,
  remplirCategories,
  selectCategorie,
  selectTri,
  champRecherche,
} from "./ui/carte.js";
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5
import {
  filtrerParCategorie,
<<<<<<< HEAD
=======
  listerCategories,
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5
  trierPlats,
} from "./metier/carte.js";
import { chargerPanier, sauvegarderPanier } from "./metier/stockage.js";
import { creerPanier } from "./metier/panier.js";
import * as uiPanier from "./ui/panier.js";

<<<<<<< HEAD
// Décommentez les imports au fur et à mesure des user stories :
// import { API, obtenirJSON, envoyerJSON, ErreurHttp } from "./api/client.js";
// import { creerPanier } from "./metier/panier.js";
// import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
// import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------

let plats = [];              // la carte complète, telle que reçue du serveur
const stocks = new Map();      // id → quantité (US-08)
// const panier = creerPanier(); // US-11 ; US-13 : creerPanier(chargerPanier())

// ---------------------------------------------------------------------------
// US-04 et US-05 : afficher et charger la carte
// ---------------------------------------------------------------------------
=======
let plats = [];
// US-10 : conserver les résultats de recherche et le contrôleur annulable.
let idsRecherche = null;
let controleurRecherche = null;
// US-13 : reprendre les lignes conservées dans le navigateur.
const panier = creerPanier(chargerPanier());

// US-10 : afficher les plats complets correspondant aux identifiants trouvés.
function rafraichirCarte() {
  const platsCorrespondants =
    idsRecherche === null
      ? plats
      : plats.filter((plat) => idsRecherche.has(plat.id));
  const platsFiltres = filtrerParCategorie(
    platsCorrespondants,
    selectCategorie.value,
  );

  afficherPlats(trierPlats(platsFiltres, selectTri.value));
}

// US-12 : mettre à jour les lignes, le total et le compteur.
function rafraichirPanier() {
  uiPanier.afficherPanier(
    panier.lignes(),
    panier.total(),
    panier.nombreArticles(),
  );
}
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5

async function chargerCarte() {
  uiCarte.afficherChargement();

  try {
<<<<<<< HEAD
    // Récupérer la carte complète
    plats = await obtenirJSON(`${API}/plats`);

    // US-06 : remplir les catégories
    uiCarte.remplirCategories(listerCategories(plats));

    // Afficher les plats immédiatement
    rafraichirCarte();

    // US-08 : charger les stocks sans attendre
    chargerStocks();

  } catch {
    erreurSurvenue = true;

    uiCarte.afficherErreur(
=======
    plats = await obtenirJSON("/api/plats");
    remplirCategories(listerCategories(plats));
    rafraichirCarte();
    effacerEtat();
  } catch {
    afficherErreur(
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5
      "Impossible de charger la carte. Vérifiez votre connexion.",
      chargerCarte
    );
<<<<<<< HEAD

  } finally {
    if (!erreurSurvenue) {
      uiCarte.effacerEtat();
    }
=======
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5
  }
}

// US-10 : chercher à partir de deux caractères et ignorer les réponses annulées.
async function rechercherPlats(texte) {
  controleurRecherche?.abort();

<<<<<<< HEAD
// ---------------------------------------------------------------------------
// US-06 et US-07 : filtrer et trier la carte
// ---------------------------------------------------------------------------
=======
  if (texte.length < 2) {
    idsRecherche = null;
    rafraichirCarte();
    effacerEtat();
    return;
  }
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5

  const controleur = new AbortController();
  controleurRecherche = controleur;
  idsRecherche = new Set();
  rafraichirCarte();

  try {
    const resultats = await obtenirJSON(
      `/api/recherche?q=${encodeURIComponent(texte)}`,
      { signal: controleur.signal },
    );

    if (controleurRecherche !== controleur) {
      return;
    }

<<<<<<< HEAD
  // Afficher les plats avec leurs stocks
  uiCarte.afficherPlats(platsTries, stocks);
}

uiCarte.selectCategorie.addEventListener(
  "change",
  rafraichirCarte
);
=======
    idsRecherche = new Set(resultats.map((resultat) => resultat.id));
    rafraichirCarte();
    effacerEtat();
  } catch (erreur) {
    if (erreur.name === "AbortError" || controleurRecherche !== controleur) {
      return;
    }

    idsRecherche = new Set();
    rafraichirCarte();
    afficherErreur(
      "Impossible d'effectuer la recherche. Vérifiez votre connexion.",
      () => rechercherPlats(texte),
    );
  }
}

// US-11 et US-13 : ajouter un plat au panier et sauvegarder le changement.
function ajouterPlat(evenement) {
  const bouton = evenement.target.closest("button[data-id]");
  if (!bouton) {
    return;
  }

  const plat = plats.find((element) => String(element.id) === bouton.dataset.id);
  if (!plat) {
    return;
  }
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5

  panier.ajouter(plat);
  sauvegarderPanier(panier.lignes());
  rafraichirPanier();
}

// US-12 et US-13 : modifier les quantités et persister chaque changement.
function modifierPanier(evenement) {
  const bouton = evenement.target.closest("button[data-action][data-id]");
  if (!bouton) {
    return;
  }

<<<<<<< HEAD
// ---------------------------------------------------------------------------
// US-08 : charger les stocks de tous les plats en même temps
// ---------------------------------------------------------------------------

async function chargerStocks() {
  const resultats = await Promise.allSettled(
    plats.map((plat) =>
      obtenirJSON(`${API}/stock/${plat.id}`)
    )
  );

  resultats.forEach((resultat, index) => {
    if (resultat.status === "fulfilled") {
      stocks.set(
        plats[index].id,
        resultat.value.quantite
      );
    }
  });

  // Actualiser la carte après le chargement des stocks
  rafraichirCarte();
}

// ---------------------------------------------------------------------------
// async function chargerStocks() {
//   const resultats = await Promise.allSettled(plats.map((p) => obtenirJSON(`${API}/stock/${p.id}`)));
//   …remplir stocks avec les résultats "fulfilled", puis rafraichirCarte()
// }
=======
  const ligne = panier
    .lignes()
    .find((element) => String(element.id) === bouton.dataset.id);
  if (!ligne) {
    return;
  }
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5

  if (bouton.dataset.action === "plus") {
    panier.changerQuantite(ligne.id, 1);
  } else if (bouton.dataset.action === "moins") {
    panier.changerQuantite(ligne.id, -1);
  } else if (bouton.dataset.action === "supprimer") {
    panier.retirer(ligne.id);
  } else {
    return;
  }

  sauvegarderPanier(panier.lignes());
  rafraichirPanier();
}

// US-14 : envoyer la commande et vider le panier après confirmation.
async function envoyerCommande(evenement) {
  evenement.preventDefault();
  uiPanier.boutonCommander.disabled = true;

  try {
    let commande;
    try {
      commande = await envoyerJSON("/api/commandes", {
        client: uiPanier.formulaire.elements.client.value,
        lignes: panier.lignes().map((ligne) => ({
          platId: ligne.id,
          quantite: ligne.quantite,
        })),
      });
    } catch {
      uiPanier.afficherMessage(
        "Le restaurant ne répond pas, réessayez plus tard.",
        "erreur",
      );
      return;
    }

<<<<<<< HEAD
// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
// chargerCarte();
// rafraichirPanier();

chargerCarte();
=======
    panier.vider();
    sauvegarderPanier(panier.lignes());
    rafraichirPanier();
    uiPanier.afficherMessage(
      `Commande n° ${commande.id} enregistrée`,
      "succes",
    );
  } finally {
    uiPanier.boutonCommander.disabled = false;
  }
}

selectCategorie.addEventListener("change", rafraichirCarte);
selectTri.addEventListener("change", rafraichirCarte);
champRecherche.addEventListener("input", (evenement) => {
  rechercherPlats(evenement.currentTarget.value.trim());
});
liste.addEventListener("click", ajouterPlat);
uiPanier.listeLignes.addEventListener("click", modifierPanier);
uiPanier.formulaire.addEventListener("submit", envoyerCommande);

chargerCarte();
rafraichirPanier();
>>>>>>> 1bb98eda3dfe5157330a9f5fb2b411c4c05c7ba5
