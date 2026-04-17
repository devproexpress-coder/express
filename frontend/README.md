# Frontend

Interface React/Vite role-based pour la plateforme.

## Ecrans

- `/login`: connexion uniquement
- `/dashboard`: redirection selon le role
- `/admin`: creation des comptes fournisseur et magasin par l'admin
- `/supplier/products`: gestion du catalogue fournisseur
- `/store/catalog`: consultation catalogue et creation de commande
- `/orders`: suivi des commandes

## Regle metier visible

Le frontend n'expose aucun formulaire de self-signup.
Le message de connexion rappelle que l'onboarding fournisseur/magasin est gere par l'administrateur.
