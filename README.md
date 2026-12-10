# helenejavaux.be — Site portfolio

Site portfolio de **Hélène Javaux**, photographe indépendante basée à Bruxelles
([@helenejvx_photography](https://www.instagram.com/helenejvx_photography/)).

Site 100 % statique construit avec [Astro](https://astro.build) : pas de CMS,
pas de backend. Les formulaires passent par [Web3Forms](https://web3forms.com).

## Démarrage

```bash
npm install
npm run dev        # serveur local → http://localhost:4321
npm run build      # build de production dans dist/
npm run preview    # prévisualisation du build
```

## Structure

Le site — nom de code « La galerie » : expérience sombre et immersive
(Fraunces + accent bronze), pensée pour maximiser la prise de contact et la
vente de tirages.

```
src/
├── assets/photos/          ← LES PHOTOS (voir « Ajouter du contenu »)
│   ├── projects/<slug>/    photos d'un projet (galerie « séries »)
│   ├── services/<slug>/    photos d'une galerie de prestation
│   ├── reportages/<slug>/  photos d'un reportage complet (ex: vernissage)
│   ├── home/               visuels dédiés à la home (hors galeries)
│   └── about/              portrait de la page à propos
├── content/                ← LES MÉTADONNÉES (fichiers YAML)
│   ├── projects/<slug>.yaml
│   ├── services/<slug>.yaml
│   ├── reportages/<slug>.yaml
│   ├── prints/<nom>.yaml   tirages de la boutique
│   └── tarifs/<nom>.yaml   cartes tarifaires (page prestations)
├── components/             composants réutilisables (PhotoGrid, Lightbox…)
├── layouts/Layout.astro    layout unique du site
├── pages/                  les pages du site (1 fichier = 1 URL)
│   ├── index.astro
│   ├── a-propos.astro
│   ├── contact.astro
│   ├── series/             galerie des séries personnelles (`/series/<slug>/`)
│   ├── prestations/        landing page par prestation (`/prestations/<slug>/`)
│   ├── reportages/         reportage complet, hors menu (`/reportages/<slug>/`)
│   └── boutique/           page dédiée par tirage (`/boutique/<slug>/`)
├── lib/                    helpers (découverte des photos, envoi Web3Forms)
└── config.ts               coordonnées, clés Web3Forms, infos légales
```

## Formulaires (Web3Forms)

Les deux formulaires (contact et demande de tirage) envoient leurs messages
via [web3forms.com](https://web3forms.com), avec une clé d'accès distincte
chacun (cela permet de trier les e-mails reçus). Les clés sont dans
[`src/config.ts`](src/config.ts) : pour en changer, y remplacer
`WEB3FORMS_CONTACT_KEY` ou `WEB3FORMS_PRINTS_KEY`.

Si une clé est vide ou vaut `YOUR_ACCESS_KEY_HERE`, le formulaire affiche un
message d'erreur explicite au lieu d'envoyer.

## Ajouter du contenu

### Ajouter un projet (ou un service)

1. Créer un dossier de photos : `src/assets/photos/projects/mon-projet/`
   (pour un service : `src/assets/photos/services/mon-service/`).
2. Y déposer les photos **en pleine résolution** (JPG/PNG/WebP). Elles sont
   affichées dans l'ordre alphabétique du nom de fichier — utiliser un préfixe
   numérique à deux chiffres : `01-xxx.jpg`, `02-yyy.jpg`, …
   Astro génère automatiquement vignettes et grands formats optimisés.
3. Créer le fichier de métadonnées `src/content/projects/mon-projet.yaml`
   (le nom du fichier = le slug de l'URL = le nom du dossier photos) :

   ```yaml
   title: Mon projet
   year: 2026
   order: 1                # position dans l'index (plus petit = premier)
   cover: 01-xxx.jpg       # photo utilisée comme vignette
   description: >-
     Court texte d'intention affiché en tête de galerie.
   ```

C'est tout — la page `/series/mon-projet/` est générée au prochain build.

Pour une **série** surtout en paysage, `justifiedRows: true` affiche les
photos en rangées à hauteur égale (verticales et paysages côte à côte, dans
l'ordre des fichiers) au lieu de la grille à colonnes égales.

Pour un **service**, le champ optionnel `featured` choisit les trois photos du
« gallery wall » sur la page Prestations (la 1re en grand, les deux autres
empilées à côté). Sans lui : la `cover`, puis les premières photos du dossier.

```yaml
featured: [sport-23.jpg, sport-03.jpg, sport-14.jpg]
```

Le champ optionnel `ogPosition` (projets et services) règle le recadrage de
l'image d'aperçu affichée quand on partage la page (WhatsApp, Facebook…),
tirée de la `cover` : `center` par défaut, `attention` pour viser le sujet
(utile pour un visage ou un animal en photo verticale).

### Ajouter un reportage complet (vernissage, événement…)

Une page à envoyer en lien direct (prospection), absente du menu. La page de
la prestation indiquée par `service` affiche un lien vers elle, sous ses
propres photos.

1. Déposer les photos dans `src/assets/photos/reportages/mon-reportage/`,
   nommées `01-xxx.jpg`, `02-xxx.jpg`… dans l'ordre voulu.
2. Créer `src/content/reportages/mon-reportage.yaml` :

   ```yaml
   title: Nom de l'exposition
   artist: Nom de l'artiste      # facultatif
   venue: Nom du lieu
   city: Ville
   date: 2026-09-17
   service: evenementiel         # prestation qui affiche le lien
   cover: 03-xxx.jpg             # facultatif (défaut : la 1re photo)
   ogPosition: attention         # recadrage de l'aperçu de partage
   description: >-
     Court texte de contexte.
   alts:                         # facultatif, texte alternatif par photo
     03-xxx.jpg: L'artiste devant une de ses sculptures
   ```

La page `/reportages/mon-reportage/` est générée au build. Tant que le dossier
de photos est vide, elle est ignorée (avertissement dans la console du build).

### Ajouter une photo à une galerie existante

Déposer le fichier dans le dossier de la galerie avec le bon préfixe numérique.
Rien d'autre à faire.

### Ajouter un tirage au shop

Créer `src/content/prints/mon-tirage.yaml` :

```yaml
title: Nom du tirage
reference: HJ-XX-01                      # référence unique, reçue dans l'e-mail
photo: projects/mon-projet/01-xxx.jpg    # chemin relatif à src/assets/photos/
description: Tirage issu de la série…
order: 1
available: true                          # false pour le masquer sans le supprimer
formats:
  - label: A4 (21 × 29,7 cm)
    price: 45 €
  - label: A3 (29,7 × 42 cm)
    price: 70 €
```

### Modifier les tarifs

Éditer les fichiers `src/content/tarifs/*.yaml` (une carte par prestation).
Les frais de déplacement se modifient dans
[`src/pages/prestations/index.astro`](src/pages/prestations/index.astro).

### Coordonnées, réseaux sociaux

Tout est centralisé dans [`src/config.ts`](src/config.ts).

## Points à finaliser

- Le **tarif packshot** à la demi-journée est encore indicatif (marqué
  `[PLACEHOLDER]` dans [`src/content/tarifs/packshot.yaml`](src/content/tarifs/packshot.yaml)).
- Les **informations légales** (adresse, numéro BCE, TVA) se règlent dans
  `LEGAL` de [`src/config.ts`](src/config.ts). L'adresse n'affiche
  volontairement que la localité (voir le commentaire dans ce fichier).
- Les **conditions générales de vente**
  ([`src/pages/conditions-generales-de-vente.astro`](src/pages/conditions-generales-de-vente.astro))
  restent un document type : une relecture juridique est recommandée.

## Identité visuelle

- Thème sombre et immersif : encre `#0e0e0d`, texte `#ecebe7`, accent bronze
  `#c2a065` réservé aux appels à l'action — variables CSS dans
  [`src/styles/global.css`](src/styles/global.css).
- Typographies : **Sora** (titres) + **Manrope** (texte courant), hébergées par le site (paquets `@fontsource-variable`).
- Signature récurrente : le « label » (petit libellé bronze en capitales très
  espacées) qui introduit chaque section — classe CSS `.exp-label`.
- Pages notables : accueil plein écran avec diaporama en fondu et manifeste ;
  une page dédiée par tirage (`/boutique/<slug>/`) avec formulaire de commande
  inline et référence pré-remplie ; une landing page par prestation
  (`/prestations/<slug>/`) qui fusionne galerie d'exemples, tarifs et devis. Le
  champ optionnel `relatedProject` d'un YAML de service
  (`src/content/services/`) fait le pont vers la série cousine dans la galerie.
- Animations : apparition au scroll via `data-reveal` (IntersectionObserver
  dans le layout), fondu entre photos dans la lightbox, micro-interactions au
  survol. Tout respecte `prefers-reduced-motion`.

## Déploiement (GitHub Pages)

Le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
construit et déploie le site à chaque push sur `main`.
À activer une fois : réglages du repo GitHub → **Pages** → Source :
**GitHub Actions**.

- **Avec le domaine helenejavaux.be** : configurer le domaine personnalisé dans
  les réglages Pages (le `site` est déjà réglé dans `astro.config.mjs`).
- **Sans domaine personnalisé** (`https://<user>.github.io/PortfolioOnline/`) :
  décommenter la ligne `base: '/PortfolioOnline'` dans `astro.config.mjs`.

> Note : les photos de `src/assets/photos/` doivent être **commitées** pour que
> le build GitHub Actions les trouve (l'ancien dossier `images/` de l'ancien
> site reste ignoré par git et sert d'archive locale).
