// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";
import { API, obtenirJSON } from "./api/client.js";
import {
  listerCategories,
  filtrerParCategorie,
  trierPlats,
} from "./metier/carte.js";
import * as uiCarte from "./ui/carte.js";

// Décommentez les imports au fur et à mesure des user stories :
// import { API, obtenirJSON, envoyerJSON, ErreurHttp } from "./api/client.js";
// import { creerPanier } from "./metier/panier.js";
// import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
// import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
let plats = []; // la carte complète, telle que reçue du serveur
const stocks = new Map(); // id → quantité (US-08)
let platsRecherche = null; // résultat de la recherche (US-09), null = pas de recherche

// const panier = creerPanier(); // US-11 ; US-13 : creerPanier(chargerPanier())

// ---------------------------------------------------------------------------
// US-04 et US-05 : afficher et charger la carte
// ---------------------------------------------------------------------------
async function chargerCarte() {
  uiCarte.afficherChargement();

  let erreurSurvenue = false;

  try {
    // Récupérer la carte complète
    plats = await obtenirJSON(`${API}/plats`);
    uiCarte.remplirCategories(listerCategories(plats)); // US-06
    rafraichirCarte();

    chargerStocks(); // US-08 : sans await, la carte s'affiche tout de suite
  } catch {
    erreurSurvenue = true;

    uiCarte.afficherErreur(
      "Impossible de charger la carte. Vérifiez votre connexion.",
      chargerCarte,
    );
  } finally {
    if (!erreurSurvenue) {
      uiCarte.effacerEtat();
    }
  }
}

// ---------------------------------------------------------------------------
// async function chargerCarte() {
//   afficher « Chargement… »
//   try {
//     plats = await obtenirJSON(`${API}/plats`);
//     afficher les plats            (US-06 : remplir aussi la liste des catégories)
//     chargerStocks();              (US-08 : sans await, la carte s'affiche tout de suite)
//   } catch (erreur) {
//     afficher l'erreur avec un bouton « Réessayer » qui rappelle chargerCarte
//   } finally {
//     …
//   }
// }

// ---------------------------------------------------------------------------
// US-06 et US-07 : filtrer et trier (+ recherche et stocks)
// ---------------------------------------------------------------------------
function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  // Si une recherche est active, on part de ses résultats, sinon de la carte complète
  const base = platsRecherche ?? plats;

  const platsFiltres = filtrerParCategorie(base, categorie);
  const platsTries = trierPlats(platsFiltres, critere);

  uiCarte.afficherPlats(platsTries, stocks);
}

uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
uiCarte.selectTri.addEventListener("change", rafraichirCarte);

// ---------------------------------------------------------------------------
// US-08 : charger les stocks de tous les plats en même temps
// ---------------------------------------------------------------------------
async function chargerStocks() {
  const resultats = await Promise.allSettled(
    plats.map((plat) => obtenirJSON(`${API}/stock/${plat.id}`)),
  );

  resultats.forEach((resultat, index) => {
    if (resultat.status === "fulfilled") {
      stocks.set(plats[index].id, resultat.value.quantite);
    }
  });

  rafraichirCarte();
}

// ---------------------------------------------------------------------------
// async function chargerStocks() {
//   const resultats = await Promise.allSettled(plats.map((p) => obtenirJSON(`${API}/stock/${p.id}`)));
//   …remplir stocks avec les résultats "fulfilled", puis rafraichirCarte()
// }

// ---------------------------------------------------------------------------
// US-09 et US-10 : la recherche
// ---------------------------------------------------------------------------
async function rechercherPlat(texte) {
  // Moins de 2 caractères : on annule la recherche et on réaffiche toute la carte
  if (texte.length < 2) {
    platsRecherche = null;
    rafraichirCarte();
    return;
  }

  try {
    const donnees = await obtenirJSON(
      `${API}/recherche?q=${encodeURIComponent(texte)}`,
    );

    const idsTrouves = new Set(donnees.resultats.map((plat) => plat.id));

    platsRecherche = plats.filter((plat) => idsTrouves.has(plat.id));

    rafraichirCarte();
  } catch {
    uiCarte.zoneEtat.textContent = "Impossible d'effectuer la recherche.";
    uiCarte.zoneEtat.classList.add("etat--erreur");
  }
}

uiCarte.champRecherche.addEventListener("input", (evenement) => {
  rechercherPlat(evenement.target.value.trim());
});

// ---------------------------------------------------------------------------
// let controleur = null;
// uiCarte.champRecherche.addEventListener("input", async () => { … });

// ---------------------------------------------------------------------------
// US-11 : le bouton « Ajouter » de chaque plat
//   Un seul écouteur sur la liste (délégation) : on retrouve le bouton cliqué avec
//   evenement.target.closest("button[data-id]")
// ---------------------------------------------------------------------------
// uiCarte.liste.addEventListener("click", (evenement) => { … });

// ---------------------------------------------------------------------------
// US-12 : les boutons + / − / ✕ du panier (délégation, avec data-action)
// US-13 : sauvegarder après chaque changement
// ---------------------------------------------------------------------------
// function rafraichirPanier() { … }
// uiPanier.listeLignes.addEventListener("click", (evenement) => { … });

// ---------------------------------------------------------------------------
// US-14 et US-15 : envoyer la commande
// ---------------------------------------------------------------------------
// uiPanier.formulaire.addEventListener("submit", async (evenement) => {
//   evenement.preventDefault();
//   …
// });

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
// chargerCarte();
// rafraichirPanier();
chargerCarte();