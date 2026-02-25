type GameSession = {
  id: number;
  nom: string;
  createur: string;
  produits: number[];
  produitsDetails: Produit[];
  participants: { utilisateur: string; reponses: number[] }[];
}
