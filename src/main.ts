import type { LignePanier, Produit, Tri } from "./types";
import { formatPrix, estTri, trierProduits } from "./outils";
import { catalogue } from "./catalogue";
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  changerQuantite,
  quantiteDans,
} from "./panier";
import "./style.css";

let panier: LignePanier[] = [];
let triActuel: Tri = "aucun";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (element === null) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html.`);
  }
  return element;
}

const messageVide     = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider     = trouver<HTMLButtonElement>("#vider-panier");
const zoneCatalogue   = trouver<HTMLDivElement>("#catalogue");
const listePanier     = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal       = trouver<HTMLElement>("#total");
const compteur        = trouver<HTMLSpanElement>("#compteur");
const champRecherche  = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const choixTri        = trouver<HTMLSelectElement>("#tri");

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "ligne-panier";

  const texte = document.createElement("span");
  texte.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(
    ligne.produit.prix * ligne.quantite
  )}`;

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "−";
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
  });

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
  });

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  li.append(texte, boutonMoins, boutonPlus, boutonRetirer);
  return li;
}

function afficherPanier(): void {
  const vide = panier.length === 0;
  messageVide.hidden = !vide;
  boutonVider.disabled = vide;

  listePanier.replaceChildren(...panier.map(creerLignePanier));

  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));

  afficherCatalogue();
}

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock - quantiteDans(panier, produit.id);

  const infoStock = document.createElement("p");
  infoStock.className = "stock";

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    infoStock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    infoStock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    infoStock.textContent =
      reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  carte.append(titre, prix, infoStock, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  const filtres = catalogue.filter(
    (p) =>
      (categorie === "toutes" || p.categorie === categorie) &&
      p.nom.toLowerCase().includes(texte)
  );
  return trierProduits(filtres, triActuel);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    const message = document.createElement("p");
    message.className = "catalogue-vide";
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
  } else {
    zoneCatalogue.replaceChildren(...produits.map(creerCarte));
  }
}

boutonVider.addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    triActuel = choixTri.value;
    afficherCatalogue();
  }
});

afficherPanier();