# Portfolio de Mathieu Morin

Portfolio personnel consacré à l’administration système, à l’infrastructure réseau et au DevOps. Le site présente mon parcours, mes compétences, mes projets et mon CV. [Voir le portfolio en ligne](https://mathieu-morin-dev.fr/)

## Projets présentés

- **[Homelab TrueNAS](public/truenas.html)** - cahier des charges, choix du matériel, assemblage du serveur, stockage ZFS et services auto-hébergés.
- **[Automatisation du déploiement de mon portfolio](public/cicd.html)** - publication sur OVH en SFTP avec GitHub Actions.
- **Architecture Réseau & Services** — maquette d’un réseau d’entreprise sous Cisco Packet Tracer, avec segmentation VLAN, adressage VLSM, routage inter-VLAN et services DHCP et DNS.
- **Agria** — application mobile de suivi des cultures avec cartographie des parcelles, météo et diagnostic guidé.
- **TodoLink** — application web de gestion et de suivi des tâches.

L’accueil présente aussi le jeu Pygame Hungry Shot, un jeu Python avec base de données et le site L’Atelier Tout Doux. Il donne accès à trois démos intégrées — un tableau de bord météo, un mini-dashboard et une calculatrice.

## Lancer le site en local

Le portfolio est un site statique en HTML, CSS et JavaScript natif. Il se lance sans installation de dépendances ni étape de compilation. Avec Python 3, exécuter la commande suivante depuis la racine du dépôt.

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

Avec PHP, `php -S 127.0.0.1:8000 -t public` lance aussi un serveur local. Les redirections de `.htaccess` s’appliquent sous Apache, utilisé sur OVH. [Ouvrir le site local](http://127.0.0.1:8000/)

## Arborescence

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml            # Déploiement vers OVH
├── public/                       # Racine du site web
│   ├── index.html                # Accueil, parcours, projets et contact
│   ├── agria.html
│   ├── cicd.html
│   ├── reseau.html
│   ├── todolink.html
│   ├── truenas.html
│   ├── assets/
│   │   ├── css/                  # Styles partagés
│   │   ├── js/                   # Interactions du portfolio
│   │   ├── documents/            # CV et rapport Agria
│   │   ├── projects/             # Médias et ressources par projet
│   │   └── favicon.svg
│   ├── demos/
│   │   ├── calculatrice/
│   │   ├── dashboard/
│   │   └── mini-dashboard/
│   ├── .htaccess                 # HTTPS, domaine canonique et redirections
│   ├── robots.txt
│   └── sitemap.xml
└── README.md
```

## Déploiement continu sur OVH

À chaque push sur `main`, GitHub Actions récupère le code et vérifie que `index.html`, `.htaccess`, `robots.txt` et `sitemap.xml` sont présents. L’action `easySFTP` transfère ensuite les fichiers du site de `public/` vers `./www/` sur OVH en SFTP (port 22). Le mode `overlay` ajoute ou met à jour les fichiers et conserve les autres fichiers présents sur le serveur. Les déploiements s’exécutent un par un. [Workflow de déploiement](.github/workflows/deploy.yml)

Le workflow lit les secrets du dépôt dans **Settings → Secrets and variables → Actions**.

| Secret | Rôle |
| --- | --- |
| `OVH_HOST` | Adresse du serveur SFTP OVH |
| `OVH_USERNAME` | Identifiant du compte SFTP |
| `OVH_PASSWORD` | Mot de passe du compte SFTP |
| `OVH_SFTP_HOST_KEY` | Empreinte SHA-256 de la clé d’hôte SSH du serveur |

Pour relancer manuellement la publication, ouvrir **Actions → Deploy Portfolio to OVH → Run workflow**, puis sélectionner `main`. Le journal d’exécution permet de vérifier le résultat du transfert.
