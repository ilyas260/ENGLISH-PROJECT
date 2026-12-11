# 🇬🇧 English Learning — Learn • Practice • Speak

> **Plateforme web moderne, interactive et gamifiée pour l'apprentissage de l'anglais**  
> Inspirée de la pédagogie active (style Duolingo & Baamboozle), avec retours immédiats en mèmes / stickers, synthèse vocale native (TTS), progression CECRL (A1 à C1) et synchronisation PostgreSQL.

---

## 📑 Sommaire

- [Aperçu du Projet](#-aperçu-du-projet)
- [Fonctionnalités Principales](#-fonctionnalités-principales)
- [Architecture & Technologies](#-architecture--technologies)
- [Structure du Projet](#-structure-du-projet)
- [Prérequis](#-prérequis)
- [Installation & Démarrage Rapide](#-installation--démarrage-rapide)
- [Base de Données PostgreSQL](#-base-de-données-postgresql)
- [API Endpoints](#-api-endpoints)
- [Comptes de Démonstration](#-comptes-de-démonstration)
- [Déploiement sur GitHub](#-déploiement-sur-github)

---

## 🌟 Aperçu du Projet

**English Learning** transforme l'apprentissage de la grammaire et du vocabulaire anglais en une expérience ludique et engageante :
- 🎨 **Interface EdTech Moderne & Élégante** : Design inspiré des applications mobiles éducatives de référence avec animations CSS fluides (shimmer, flottement 3D, particules).
- 📱 **Page d'authentification Side-by-Side** : Hero mascotte 3D haute qualité à gauche et formulaire dynamique (Connexion / Inscription / Mode Invité) à droite.
- 😂 **Gamification & Système de Mèmes** : Chaque réponse validée déclenche un sticker dynamique (PNG/GIF/MP4) selon la précision de la réponse (*Correct*, *Close*, *Wrong*).
- 🎙️ **Laboratoire de Prononciation & Flashcards** : Audio natif via la Web Speech API pour écouter la prononciation britannique/américaine de chaque mot et phrase.

---

## 🚀 Fonctionnalités Principales

### 1. 🔐 Authentification & Profils
- **Page dédiée `login.html`** : inscription / connexion / mode invité. Aucun profil, score, classement ni bouton de déconnexion n'est affiché pendant l'authentification.
- La barre supérieure de l'application suit automatiquement le compte connecté (nom + points) ; une session absente renvoie vers `login.html`.
- Connexion sécurisée avec mot de passe haché (`bcryptjs`).
- Inscription rapide avec validation en direct et bouton d'affichage/masquage du mot de passe (👁️).
- Mode **"Continue as Guest"** en 1 clic pour tester l'application sans créer de compte.
- Auto-remplissage rapide du compte démo (`MemeMaster`).

### 2. 📊 Progression par Niveaux CECRL (A1 à C1)
- Filtres dynamiques par niveau standard européen :
  - **A1 Débutant** (Présent simple, survie voyage)
  - **A2 Élémentaire** (Verbes irréguliers, routines)
  - **B1 Intermédiaire** (Slang Gen-Z, vocabulaire usuel)
  - **B2 Avancé** (Idiomes animaliers, faux-amis)
  - **C1 Expert** (Grammaire avancée, nuances professionnelles)
  - **MISC — Silly Stuff 🤪** (Slang Gen-Z, mèmes, idioms animaliers, culture pop — ce n'est PAS un niveau CECRL)
- **Pack de cours généré : 25 cours supplémentaires et 300 exercices**, répartis équitablement (5 cours / 60 questions par niveau A1, A2, B1, B2 et C1), avec une fiche de leçon pour chaque cours.
- Barre de progression dynamique calculée en temps réel selon les thèmes complétés.

### 3. 🎯 3 Formats d'Exercices Interactifs
- **QCM (Choix Multiples)** : Options tactiles avec retour haptique visuel.
- **Phrases à Trous (Fill in the Blank)** : Correction souple — chaque exercice accepte **plusieurs réponses valides** (synonymes, variantes US/UK, contractions, ordre des mots) avec **crédit complet**, puis une tolérance **Levenshtein** pour les fautes de frappe (crédit partiel). Les réponses presque justes restent distinguées des réponses fausses.
- **Vrai / Faux (True / False)** : Cartes interactives instantanées.

### 4. 📚 Mini-Cours de Grammaire Dédiés
- Fiches de révision intégrées avant chaque quiz avec explications claires et exemples audio cliquables.

### 5. 🏆 Classement Mondial & Notifications
- Tableau des scores (*Leaderboard*) sauvegardé en base de données.
- Centre de notifications interactif avec badge de messages non lus.
- Effets sonores rétro 8-bit générés nativement via la **Web Audio API** (zéro fichier lourd requis).

---

## 🛠️ Architecture & Technologies

| Couche | Technologies Utilisées |
|---|---|
| **Frontend** | Vanilla JavaScript (ES6+), HTML5, CSS3, Tailwind CSS (CDN), FontAwesome 6 |
| **Backend API** | Node.js, Express.js |
| **Base de Données** | PostgreSQL (driver `pg`), Schéma relationnel avec clés étrangères |
| **Sécurité** | `bcryptjs` (hachage de mots de passe), variables d'environnement `dotenv` |
| **Audio & Effets** | Web Audio API (synthétiseur sonore), Web Speech API (TTS natif), Canvas Confetti |

---

## 📁 Structure du Projet

```text
project-english/
├── index.html               # Coquille modulaire de l'application (partials injectés)
├── login.html               # Page d'authentification dédiée (sign in / sign up / guest)
├── styles.css               # Feuille de style partagée (extraite de l'ancien index.html)
├── generate_courses.js      # Génère data/courses.json depuis les blueprints (avec validation)
├── seed_courses.js          # Insère/actualise le pack de cours dans PostgreSQL
├── server.js                # Serveur API REST Express + connexion PostgreSQL
├── schema.sql               # Schéma SQL de la base de données (tables, thèmes, questions)
├── package.json             # Configuration du projet Node.js et dépendances
├── .env.example             # Modèle des variables d'environnement de configuration
├── .gitignore               # Fichiers exclus du versionnement Git (node_modules, .env)
├── README.md                # Documentation professionnelle du projet
│
├── js/                      # Scripts frontend modulaires
│   ├── loader.js            # Charge les partials HTML puis démarre l'application
│   ├── login.js             # Logique de login.html (auth + redirection)
│   ├── app.js               # Moteur de quiz / audio / progression (session uniquement)
│   └── tailwind-config.js   # Configuration Tailwind partagée
│
├── data/                    # Contenu généré (source de vérité des cours)
│   ├── helpers.js           # Constructeurs d'exercices (MC / texte / vrai-faux / verbes)
│   ├── blueprints-a.js      # Curateur des cours A1 & A2
│   ├── blueprints-b.js      # Curateur des cours B1 & B2
│   ├── blueprints-c.js      # Curateur des cours C1
│   └── courses.json         # 25 cours / 300 exercices générés et validés
│
├── partials/                # Vues HTML modulaires injectées dans index.html
│   ├── header.html          # Barre supérieure (contrôles visibles si connecté)
│   ├── dashboard.html       # Tableau de bord + filtres CEFR / MISC
│   ├── quiz.html            # Arène de quiz
│   ├── results.html         # Écran de résultats
│   └── modals.html          # Modales (une seule copie chacune)
│
├── assets/                  # Ressources visuelles et multimédias
│   ├── mascot_hero.jpg      # Illustration mascotte 3D (haute qualité, sans statut)
│   ├── mascot_character.png # Mascotte détourée
│   └── stickers/            # Mèmes et GIFs de réaction
│       ├── correct/         # Stickers pour réponses correctes (+100 pts)
│       ├── close/           # Stickers pour réponses proches (+50 pts)
│       └── wrong/           # Stickers pour mauvaises réponses
│
└── scripts/                 # Scripts utilitaires d'alimentation
    ├── setup_levels.js      # Initialisation des niveaux CECRL
    ├── build_exercises.js   # Générateur d'exercices
    └── add_new_themes.js    # Script d'ajout de nouveaux thèmes
```

---

## ⚙️ Prérequis

Avant de lancer le projet, assurez-vous d'avoir installé sur votre machine :
- **Node.js** (version 18 ou supérieure recommandée) : [nodejs.org](https://nodejs.org/)
- **PostgreSQL** (version 14 ou supérieure) : [postgresql.org](https://www.postgresql.org/)
- **Git** : [git-scm.com](https://git-scm.com/)

---

## 🚀 Installation & Démarrage Rapide

### 1. Cloner le dépôt
```bash
git clone https://github.com/ilyas260/ENGLISH-PROJECT.git
cd ENGLISH-PROJECT
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configurer l'environnement
Dupliquez le fichier d'exemple et renseignez vos identifiants PostgreSQL :
```bash
cp .env.example .env
```
Éditez le fichier `.env` :
```ini
PORT=3000
AUTH_SECRET=votre_secret_hmac_long_et_aleatoire
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=votre_mot_de_passe
PGDATABASE=english_game
```

### 4. Initialiser la Base de Données & les Données de Démo
Créez la base de données dans PostgreSQL puis importez le schéma et les scripts :
```bash
psql -U postgres -d english_game -f schema.sql
node scripts/tag_exercises.js
node scripts/seed_teacher.js
```

### 5. Générer et charger les cours supplémentaires (optionnel mais recommandé)
Le pack `data/courses.json` est déjà fourni. Pour le régénérer depuis les blueprints puis l'insérer en base :
```bash
node generate_courses.js   # valide le contenu puis écrit data/courses.json
node seed_courses.js       # 25 cours / 300 exercices dans PostgreSQL
```
Sans PostgreSQL, l'application utilise automatiquement ce même pack JSON en mode hors-ligne.

### 6. Lancer l'application
```bash
node server.js
```
👉 Ouvrez ensuite votre navigateur sur : **`http://localhost:3000`** (redirection automatique vers `login.html` si aucune session n'existe).

---

## 🗄️ Base de Données PostgreSQL

Le schéma relationnel (`schema.sql`) est structuré autour de 4 tables principales :

1. **`users`** : Comptes apprenants (nom d'utilisateur, email, mot de passe chiffré, score total cumulé).
2. **`themes`** : Modules d'apprentissage (titre, description, niveau CECRL, icône, couleur).
3. **`exercises`** : Banque de questions liées aux thèmes (type, énoncé, choix JSON, réponse correcte, variantes acceptées).
4. **`scores`** : Historique des sessions de quiz par utilisateur pour l'établissement du classement.

---

## 🔌 API Endpoints

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/api/health` | Vérification de l'état du serveur et de PostgreSQL |
| `POST` | `/api/auth/register` | Création d'un compte apprenant (renvoie `user` + `token`) |
| `POST` | `/api/auth/login` | Connexion et authentification (renvoie `user` avec `role` + `token`) |
| `GET` | `/api/themes` | Récupération de tous les thèmes avec compteurs |
| `GET` | `/api/themes/:id/exercises` | Récupération des exercices d'un thème |
| `POST` | `/api/scores` | Sauvegarde du score d'une session (identité vérifiée par token) |
| `POST` | `/api/answers` | Journalisation par question (`answer_log`) pour comptes connectés |
| `POST` | `/api/coach` | Correcteur de phrases anglaises libres |
| `GET` | `/api/leaderboard` | Top 10 des meilleurs scores mondiaux |
| `GET` | `/api/stickers` | Liste dynamique des mèmes/stickers disponibles |
| `GET` | `/api/teacher/overview` | KPI, activité, répartition CECRL, heatmap, alertes |
| `GET` | `/api/teacher/students` | Liste des étudiants (recherche, tri, filtre, sparklines) |
| `GET` | `/api/teacher/students/:id` | Fiche complète étudiant + analyse générale automatique |
| `GET/POST` | `/api/teacher/classes` | Gestion des classes et ajout d'étudiants |
| `GET` | `/api/teacher/export?format=csv` | Export CSV des résultats de la classe |

---

## 💡 Comptes de Démonstration

Pour tester immédiatement l'application sans inscription manuelle :

| Rôle | Identifiant | Mot de passe | Interface |
|---|---|---|---|
| **Professeur Démo** | `prof.sarah` | `Teacher2026!` | `teacher.html` |
| **Étudiant Démo** | `MemeMaster` | `123456` | `index.html` |
| **Accès Invité** | *"Play As Guest"* | — | `index.html` (hors ligne) |

---

## ✅ Checklist de Tests Manuels

1. **Sécurité fichiers statiques** : vérifier que `/.env`, `/server.js`, `/schema.sql` et `/.git/HEAD` renvoient `404`.
2. **Contrôle d'accès par rôle** :
   - Se connecter avec `MemeMaster` → redirigé vers `index.html` ; tenter d'ouvrir `teacher.html` → redirigé vers `index.html`.
   - Appeler `GET /api/teacher/overview` avec le token étudiant → statut HTTP `403`.
3. **Espace Professeur** :
   - Se connecter avec `prof.sarah` / `Teacher2026!` → redirigé vers `teacher.html`.
   - Tester le sélecteur de période (`7j` / `30j` / `90j`), la recherche étudiant, le filtre par niveau et le tri.
   - Ouvrir une fiche étudiant → vérifier le radar de compétences, l'analyse générale automatique, l'ajout d'une note et l'export PDF (`Ctrl+P` / bouton PDF).
   - Tester l'export CSV depuis l'onglet **Rapports**.

---

## 📤 Déploiement & Mises à Jour Git

Pour envoyer vos modifications vers le dépôt GitHub :

```bash
git add .
git commit -m "Mise à jour: description de vos changements"
git push origin main
```

---

## 📄 Licence & Auteurs

- **Auteur** : [ilyas260](https://github.com/ilyas260)
- **Projet** : Application Éducative d'Anglais Gamifiée
- **Statut** : En développement actif 🚀
