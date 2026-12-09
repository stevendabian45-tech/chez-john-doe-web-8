import { formaterPrix } from "../metier/carte.js";

export const listeLignes = document.querySelector("#lignes-panier");
export const zoneTotal = document.querySelector("#total-panier");
export const compteur = document.querySelector("#compteur-panier");
export const formulaire = document.querySelector("#form-commande");
export const boutonCommander = document.querySelector("#bouton-commander");
export const zoneMessage = document.querySelector("#message-commande");

// US-12 : afficher les lignes du panier, les quantités et le total.
export function afficherPanier(lignes, total, nombreArticles) {
  listeLignes.replaceChildren();

  lignes.forEach((ligne) => {
    const element = document.createElement("li");
    element.classList.add("ligne");

    const nom = document.createElement("span");
    nom.classList.add("ligne__nom");
    nom.textContent = ligne.nom;

    const quantite = document.createElement("span");
    quantite.classList.add("ligne__quantite");
    quantite.textContent = ligne.quantite;

    const boutonMoins = creerBouton("−", "moins", ligne);
    const boutonPlus = creerBouton("+", "plus", ligne);
    const boutonSupprimer = creerBouton("✕", "supprimer", ligne);

    element.append(
      nom,
      boutonMoins,
      quantite,
      boutonPlus,
      boutonSupprimer,
    );
    listeLignes.append(element);
  });

  zoneTotal.textContent = formaterPrix(total);
  compteur.textContent = nombreArticles;
}

// US-14 : afficher le résultat de l'envoi de commande.
export function afficherMessage(texte, type, details = []) {
  zoneMessage.replaceChildren();
  zoneMessage.classList.remove("message--succes", "message--erreur");
  zoneMessage.classList.add(
    type === "succes" ? "message--succes" : "message--erreur",
  );

  const message = document.createElement("p");
  message.textContent = texte;
  zoneMessage.append(message);

  if (details.length > 0) {
    const listeDetails = document.createElement("ul");
    details.forEach((detail) => {
      const element = document.createElement("li");
      element.textContent = detail;
      listeDetails.append(element);
    });
    zoneMessage.append(listeDetails);
  }
}

function creerBouton(texte, action, ligne) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.classList.add("bouton-secondaire");
  bouton.textContent = texte;
  bouton.dataset.action = action;
  bouton.dataset.id = ligne.id;
  bouton.setAttribute("aria-label", `${action} ${ligne.nom}`);
  return bouton;
}
