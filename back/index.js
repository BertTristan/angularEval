const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwtUtils = require("jsonwebtoken");
const jwtInterceptor = require("./jwt-interceptor");

const app = express();
const port = 3000;

const produits = require('./datas/produits');
const utilisateurs = require('./datas/utilisateurs');
const sessions = require('./datas/sessions');

app.use(cors());
app.use(bodyParser.json());


app.post("/connexion", (req, res) => {
  const { email, password } = req.body;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: "Email invalide" });
  }
  if (!password || password.length < 3) {
    return res.status(400).json({ message: "Mot de passe invalide" });
  }

  const found = utilisateurs.find(u => u.email === email && u.password === password);

  if (!found) {
    return res.status(401).send();
  }

  const jwt = jwtUtils.sign({ sub: found.email, admin: found.admin }, "azerty");
  return res.json({ jwt });
})



app.get("/sessions", jwtInterceptor, (req, res) => {
  return res.json(sessions);
});

app.post("/sessions", jwtInterceptor, (req, res) => {
  if (!req.user.admin) {
    return res.status(403).json({ message: "Accès refusé" });
  }
  const { nom } = req.body;
  if (!nom || nom.trim().length < 3) {
    return res.status(400).json({ message: "Le nom doit contenir au moins 3 caractères" });
  }
  const shuffled = [...produits].sort(() => Math.random() - 0.5);
  const selectedProduits = shuffled.slice(0, 4).map(p => p.id);
  const newSession = {
    id: sessions.length + 1,
    nom: nom.trim(),
    createur: req.user.sub,
    produits: selectedProduits,
    participants: [],
  };
  sessions.push(newSession);
  return res.status(201).json(newSession);
});

app.get("/sessions/:id", jwtInterceptor, (req, res) => {
  const session = sessions.find(s => s.id === parseInt(req.params.id));
  if (!session) return res.status(404).json({ message: "Session non trouvée" });
  const produitsDetails = session.produits.map(id => produits.find(p => p.id === id));
  return res.json({ ...session, produitsDetails });
});

app.post("/sessions/:id/reponses", jwtInterceptor, (req, res) => {
  const session = sessions.find(s => s.id === parseInt(req.params.id));
  if (!session) return res.status(404).json({ message: "Session non trouvée" });
  const { prix } = req.body;
  if (prix === undefined || prix === null || isNaN(prix) || prix < 0) {
    return res.status(400).json({ message: "Prix invalide" });
  }
  const email = req.user.sub;
  let participant = session.participants.find(p => p.utilisateur === email);
  if (!participant) {
    participant = { utilisateur: email, reponses: [] };
    session.participants.push(participant);
  }
  const index = participant.reponses.length;
  if (index >= session.produits.length) {
    return res.status(400).json({ message: "Toutes les réponses ont déjà été données" });
  }
  const produit = produits.find(p => p.id === session.produits[index]);
  const prixReel = produit.prix;
  const points = Math.round(Math.max(0, 100 - Math.abs(prix - prixReel)));
  participant.reponses.push(prix);
  return res.json({ prixReel, points });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
