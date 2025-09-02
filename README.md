# 🎓 ClassControl Pro - Logiciel de Contrôle de Laptops pour Classe

Un système complet de gestion et surveillance des laptops étudiants en temps réel, utilisant Firebase comme backend.

## 🚀 Fonctionnalités

### Mode Enseignant
- 📊 Tableau de bord en temps réel
- 🔒 Verrouillage/déverrouillage d'appareils individuels ou globaux
- 💬 Système de messagerie instantanée
- 👁️ Visualisation des écrans étudiants
- 🎮 Contrôle à distance des appareils
- 📱 Installation d'agents via lien web

### Mode Étudiant
- 🔗 Agent web (pas d'installation requise)
- 📨 Réception de messages en temps réel
- 🖥️ Partage d'écran avec l'enseignant
- 🔔 Notifications et alertes
- 📊 Statut de connexion en temps réel

## 🛠️ Configuration Firebase

### 1. Créer un projet Firebase

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Cliquez sur "Ajouter un projet"
3. Suivez les étapes de création

### 2. Activer Realtime Database

1. Dans votre projet Firebase, allez dans "Realtime Database"
2. Cliquez sur "Créer une base de données"
3. Choisissez le mode "Test" pour commencer
4. Sélectionnez une région proche de vous

### 3. Configurer les règles de sécurité

Dans l'onglet "Règles" de Realtime Database, utilisez ces règles pour le développement :

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

⚠️ **Important** : Ces règles sont pour le développement uniquement. En production, utilisez des règles plus restrictives.

### 4. Obtenir la configuration

1. Allez dans "Paramètres du projet" (icône engrenage)
2. Dans l'onglet "Général", descendez jusqu'à "Vos applications"
3. Cliquez sur "Ajouter une application" > "Web"
4. Enregistrez votre app et copiez la configuration

### 5. Configurer les variables d'environnement

1. Copiez `.env.example` vers `.env`
2. Remplacez les valeurs par celles de votre projet Firebase :

```env
VITE_FIREBASE_API_KEY=votre-api-key
VITE_FIREBASE_AUTH_DOMAIN=votre-projet.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://votre-projet-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=votre-projet-id
VITE_FIREBASE_STORAGE_BUCKET=votre-projet.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=votre-app-id
```

## 📦 Installation et Démarrage

```bash
# Installer les dépendances
npm install

# Démarrer en mode développement
npm run dev
```

## 🌐 Utilisation

### Pour l'Enseignant
1. Ouvrez l'application
2. Restez en "Mode Enseignant"
3. Le tableau de bord affiche tous les appareils connectés
4. Utilisez les boutons pour contrôler les appareils

### Pour les Étudiants

**Option 1 - Agent Web (Recommandé) :**
1. Partagez le lien : `http://votre-url/student-agent`
2. Les étudiants ouvrent le lien dans leur navigateur
3. Ils autorisent le partage d'écran si demandé

**Option 2 - Mode Étudiant :**
1. Ouvrez l'application
2. Basculez vers "Mode Étudiant"
3. L'appareil apparaît automatiquement dans le tableau enseignant

## 🔧 Structure du Projet

```
src/
├── components/          # Composants React
│   ├── TeacherDashboard.tsx
│   ├── StudentView.tsx
│   ├── StudentAgent.tsx
│   └── ...
├── hooks/              # Hooks personnalisés
│   └── useFirebase.ts
├── services/           # Services Firebase
│   └── firebaseService.ts
├── config/             # Configuration
│   └── firebase.ts
└── ...
```

## 🔒 Sécurité

### Règles Firebase pour Production

```json
{
  "rules": {
    "teachers": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "devices": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "messages": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "commands": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

## 🚀 Déploiement

### Avec Firebase Hosting

```bash
# Installer Firebase CLI
npm install -g firebase-tools

# Se connecter à Firebase
firebase login

# Initialiser le projet
firebase init hosting

# Construire et déployer
npm run build
firebase deploy
```

## 📱 Fonctionnalités Temps Réel

- ✅ Connexion/déconnexion d'appareils
- ✅ Changements de statut instantanés
- ✅ Messages en temps réel
- ✅ Commandes de contrôle
- ✅ Synchronisation automatique
- ✅ Reconnexion automatique

## 🛠️ Technologies Utilisées

- **Frontend** : React + TypeScript + Tailwind CSS
- **Backend** : Firebase Realtime Database
- **Icons** : Lucide React
- **Build** : Vite

## 📞 Support

Pour toute question ou problème :
1. Vérifiez que Firebase est correctement configuré
2. Consultez la console Firebase pour les erreurs
3. Vérifiez les règles de sécurité de la base de données

## 🔄 Mises à Jour

Le système se met à jour automatiquement grâce à Firebase. Aucune intervention manuelle nécessaire côté client.