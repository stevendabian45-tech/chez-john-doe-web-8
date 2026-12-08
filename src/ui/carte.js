// L'affichage de la carte : ce fichier construit le HTML des plats.
import { formaterPrix } from "../metier/carte.js";
// Les éléments de la page (voir index.html). (Fournis.)
export const liste = document.querySelector("#liste-plats");
export const zoneEtat = document.querySelector("#etat-carte");
export const champRecherche = document.querySelector("#recherche");
export const selectCategorie = document.querySelector("#filtre-categorie");
export const selectTri = document.querySelector("#tri");

// ---------------------------------------------------------------------------
// US-04 : 
export function afficherPlats(plats) {
  liste.replaceChildren();

  if (plats.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun plat trouvé";
    liste.append(message);
    return;
  }

  plats.forEach((plat) => {
    const { id, nom, categorie, prix } = plat;

    const element = document.createElement("li");
    element.classList.add("plat");

    const titre = document.createElement("h3");
    titre.classList.add("plat__nom");
    titre.textContent = nom;

    const categorieElement = document.createElement("span");
    categorieElement.classList.add("plat__categorie");
    categorieElement.textContent = categorie;

    const prixElement = document.createElement("span");
    prixElement.classList.add("plat__prix");
    prixElement.textContent = formaterPrix(prix);

    const bouton = document.createElement("button");
    bouton.textContent = "Ajouter";
    bouton.dataset.id = id;

    element.append(
      titre,
      categorieElement,
      prixElement,
      bouton,
    );

    liste.append(element);
  });
}

//
//   - Lisez chaque plat par destructuration : const { id, nom, categorie, prix } = plat;
//   - Utilisez formaterPrix (metier/carte.js).
//   - Si plats est vide : affichez « Aucun plat trouvé » (US-09).
//
//   US-08 : stocks est une Map id → quantite (ou undefined si le stock n'a pas pu être chargé).
//     quantite === 0     → texte « Épuisé », classe "plat--epuise" sur le <li>, bouton disabled
//     quantite inconnue  → texte « Stock inconnu »   (pensez à ??)
//     sinon              → texte « 12 disponibles »
//
// export function afficherPlats(plats, stocks = new Map()) { … }

// ---------------------------------------------------------------------------
// US-05 : afficherChargement() / afficherErreur(message, reessayer) / effacerEtat()
//   - afficherChargement : écrit « Chargement… » dans zoneEtat.
//   - afficherErreur : écrit le message dans zoneEtat (ajoutez la classe "etat--erreur")
//     et un bouton « Réessayer » qui appelle la fonction reessayer au clic.
//   - effacerEtat : vide zoneEtat et retire la classe "etat--erreur".
//
export function afficherChargement() {
  zoneEtat.textContent = "Chargement…";
}

export function afficherErreur(message, reessayer) {
  zoneEtat.replaceChildren();
  zoneEtat.classList.add("etat--erreur");

  const texte = document.createElement("p");
  texte.textContent = message;

  const bouton = document.createElement("button");
  bouton.textContent = "Réessayer";
  bouton.addEventListener("click", reessayer);

  zoneEtat.append(texte, bouton);
}

export function effacerEtat() {
  zoneEtat.replaceChildren();
  zoneEtat.classList.remove("etat--erreur");
}
// ---------------------------------------------------------------------------
// US-06 : remplirCategories(categories)
//   Ajoute une <option value="…"> par catégorie dans selectCategorie
//   (l'option « Toutes les catégories » est déjà dans le HTML).
//
export function remplirCategories(categories) {
  categories.forEach((categorie) => {
    const option = document.createElement("option");
    option.value = categorie;
    option.textContent = categorie;
    selectCategorie.append(option);
  });
}
