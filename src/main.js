// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";
import {  obtenirJSON } from "./api/client.js";
import {
  afficherPlats,
  afficherChargement,
  afficherErreur,
  effacerEtat,
  remplirCategories,
  selectCategorie,
} from "./ui/carte.js";

import {
  listerCategories,
  filtrerParCategorie,
} from "./metier/carte.js";

// Décommentez les imports au fur et à mesure des user stories :
// import { API, obtenirJSON, envoyerJSON, ErreurHttp } from "./api/client.js";
import {
 trierPlats
} from "./metier/carte.js";

// import { creerPanier } from "./metier/panier.js";
// import { sauvegarderPanier, chargerPanier } from "./metier/stockage.js";
import * as uiCarte from "./ui/carte.js";
// import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
let plats = [];              // la carte complète, telle que reçue du serveur
 let stocks = new Map();      // id → quantité (US-08)
// const panier = creerPanier(); // US-11 ; US-13 : creerPanier(chargerPanier())

// ---------------------------------------------------------------------------
// US-04 et US-05 : 
let plats = [];
async function chargerCarte() {
  afficherChargement();

  let erreurSurvenue = false;

  try {
    plats = await obtenirJSON("/api/plats");
    remplirCategories(listerCategories(plats));
    afficherPlats(plats);
    uiCarte.afficherPlats(plats);

chargerStocks();
  } catch {
    erreurSurvenue = true;

    afficherErreur(
      "Impossible de charger la carte. Vérifiez votre connexion.",
      chargerCarte,
    );
  } finally {selectCategorie.addEventListener("change", () => {
  const categorie = selectCategorie.value;
  const platsFiltres = filtrerParCategorie(plats, categorie);

  afficherPlats(platsFiltres);
});
    if (!erreurSurvenue) {
      effacerEtat();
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

function rafraichirCarte() {
  const categorie = uiCarte.selectCategorie.value;
  const critere = uiCarte.selectTri.value;

  const platsFiltres = filtrerParCategorie(
    plats,
    categorie
  );

  const platsTries = trierPlats(
    platsFiltres,
    critere
  );

  uiCarte.afficherPlats(platsTries, uiCarte.selectCategorie.value);
}

uiCarte.selectCategorie.addEventListener(
  "change",
  rafraichirCarte
);  
  


uiCarte.selectTri.addEventListener(
  "change",
  rafraichirCarte
);

// ---------------------------------------------------------------------------
// function rafraichirCarte() {
//   const categorie = uiCarte.selectCategorie.value;
//   const critere = uiCarte.selectTri.value;
//   …filtrer, puis trier, puis afficher
// }
// uiCarte.selectCategorie.addEventListener("change", rafraichirCarte);
// uiCarte.selectTri.addEventListener("change", rafraichirCarte);

// ---------------------------------------------------------------------------
// US-08 : charger les stocks de tous les plats en même temps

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