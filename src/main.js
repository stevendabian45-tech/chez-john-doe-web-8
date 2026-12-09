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
import {
  filtrerParCategorie,
  listerCategories,
  trierPlats,
} from "./metier/carte.js";
import { chargerPanier, sauvegarderPanier } from "./metier/stockage.js";
import { creerPanier } from "./metier/panier.js";
import * as uiPanier from "./ui/panier.js";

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

async function chargerCarte() {
  afficherChargement();

  try {
    plats = await obtenirJSON("/api/plats");
    remplirCategories(listerCategories(plats));
    rafraichirCarte();
    effacerEtat();
  } catch {
    afficherErreur(
      "Impossible de charger la carte. Vérifiez votre connexion.",
      chargerCarte,
    );
  }
}

// US-10 : chercher à partir de deux caractères et ignorer les réponses annulées.
async function rechercherPlats(texte) {
  controleurRecherche?.abort();

  if (texte.length < 2) {
    idsRecherche = null;
    rafraichirCarte();
    effacerEtat();
    return;
  }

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

  const ligne = panier
    .lignes()
    .find((element) => String(element.id) === bouton.dataset.id);
  if (!ligne) {
    return;
  }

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
