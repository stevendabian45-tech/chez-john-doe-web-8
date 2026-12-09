import "./style.css";
import { obtenirJSON } from "./api/client.js";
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
import { creerPanier } from "./metier/panier.js";

let plats = [];
let idsRecherche = null;
let controleurRecherche = null;
const panier = creerPanier();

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
  console.log(panier.lignes());
}

selectCategorie.addEventListener("change", rafraichirCarte);
selectTri.addEventListener("change", rafraichirCarte);
champRecherche.addEventListener("input", (evenement) => {
  rechercherPlats(evenement.currentTarget.value.trim());
});
liste.addEventListener("click", ajouterPlat);

chargerCarte();
