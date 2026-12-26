import type { LignePanier, Produit, Tri } from "./types";

export function formatPrix(prix: number): string {
  return new Intl.NumberFormat("fr-SN", {
    style: "currency",
    currency: "XOF",
  }).format(prix);
}


const TRIS: readonly string[] = ["aucun", "prix-croissant", "prix-decroissant", "nom"];

export function estTri(valeur: string): valeur is Tri {
  return TRIS.includes(valeur);
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
    case "aucun":
      return [...produits];
  }
}

export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(
    panier.map((ligne) => ({ id: ligne.produit.id, quantite: ligne.quantite }))
  );
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (texte === null) return [];

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }
  if (!Array.isArray(donnees)) return [];

  const panier: LignePanier[] = [];
  for (const element of donnees as unknown[]) {
    if (typeof element !== "object" || element === null) continue;
    const { id, quantite } = element as Record<string, unknown>;
    if (typeof id !== "number" || typeof quantite !== "number") continue;
    if (!Number.isInteger(quantite) || quantite <= 0) continue;

    const produit = catalogue.find((p) => p.id === id);
    if (produit === undefined || produit.stock === 0) continue;
    if (panier.some((l) => l.produit.id === id)) continue;

    panier.push({ produit, quantite: Math.min(quantite, produit.stock) });
  }
  return panier;
}