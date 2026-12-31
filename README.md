# ada-s.com

Site mère d'ADA's Group. HTML statique, aucun build, déploiement continu par Netlify sur chaque push de `main`.

## Ce que fait ce site

Il oriente. Il ne close pas. Cinq sections, lecture en une minute, puis le visiteur part sur le programme qui résout son problème. Les prix, la méthode et les preuves détaillées vivent sur les sous-sites.

Le blog est le second point d'entrée : quelqu'un arrive par un article depuis Google ou depuis un moteur génératif, comprend qui écrit, et prend rendez-vous.

## Arborescence

```
index.html               Accueil : Hook, Différenciants, Qui ?, Nos programmes (Cerveau d'entreprise en premier, puis Cabinets d'expertise comptable), Guides, CTA
cerveau-d-entreprise.html Page programme Cerveau d'entreprise, servie sur /cerveau-d-entreprise (kit gratuit, formulaire `kit-cerveau`, deux formules)
board-pack.html          Page programme Board Pack, servie sur /board-pack (URL propres Netlify)
first.html               Page programme First, servie sur /first
next.html                Page programme Next, servie sur /next (formulaire d'analyse d'offre)
experts/index.html       Page Experts, servie sur /experts/ : les outils qu'on intègre (Attio en grand, certifié ; Claude, Microsoft 365, n8n, tableaux de bord, Brevo, Fillout, Evalyo, Velatir, Lexform), puis une section pour les éditeurs (partenaire intégrateur)
ia-cabinet-comptable.html Page programme Cabinets d'expertise comptable, servie sur /ia-cabinet-comptable
notre-pratique-de-claude.html Page « Notre pratique de Claude », servie sur /notre-pratique-de-claude (aucun badge ni logo Anthropic)
experts/attio.html       Page expert Attio, servie sur /experts/attio
blog/index.html          Liste des articles
blog/modele-article.html Gabarit à copier pour chaque nouvel article (noindex)
mentions-legales.html
merci.html               Confirmation après envoi d'un formulaire (ressource)
merci-offre.html         Confirmation après envoi d'une offre d'emploi (Next)
404.html
netlify.toml             Redirections (dont /rdv) et en-têtes
robots.txt               Autorise explicitement GPTBot, ClaudeBot, PerplexityBot
sitemap.xml
9b0b9e9a5787e9b42e0bb13718c2589b.txt  Clé IndexNow (ne pas supprimer ni renommer)
scripts/indexnow.py      Signale les pages nouvelles ou modifiées à Bing (IndexNow)
.github/workflows/indexnow.yml  Lance scripts/indexnow.py après chaque déploiement de main
assets/js/analytics.js   Google Analytics 4 + bandeau de consentement
assets/css/style.css     Design system V0.1, fichier unique
assets/img/              logo-adas-group.png, logo-adas-first.png, favicon-32/180.png, amaury.jpg,
                         attio-logo.svg et attio-symbole.svg (kit presse Attio, page Experts)
                         amaury.png est la source du portrait, non utilisée par le site
assets/img/outils/      Icônes monochromes des outils (Simple Icons) pour la page Experts
assets/img/blog/         Images des articles, en webp 1600 px (une par usage, nommée d'après son sujet)
```

## Publier un article

1. Copier `blog/modele-article.html` en `blog/<slug>.html`. Le slug décrit la question du lecteur : `comment-arbitrer-entre-liste-attribut-objet-dans-attio`.
2. Remplacer tous les champs `[[ ]]`, y compris dans le JSON-LD et la balise canonical.
3. Supprimer la ligne `<meta name="robots" content="noindex, nofollow">`.
4. Article méthode : garder le bloc RESSOURCE et renommer le formulaire en `ressource-<slug>`. Article actu : supprimer le bloc.
5. Ajouter la ligne dans `blog/index.html` (retirer l'attribut `hidden` de `.liste-articles` au premier article) et l'URL dans `sitemap.xml`.
   Remplir le bloc « À lire aussi » (3 articles proches) et ajouter le nouvel article dans le bloc « À lire aussi » de 2 ou 3 articles existants : aucun article ne doit rester sans lien entrant.
6. Commit et push sur la branche `articles`, jamais sur `main`. La branche ne se déploie pas (règle `ignore` de `netlify.toml`). Une fois par semaine, `articles` est fusionnée sur `main` : un seul déploiement Netlify pour tous les articles de la semaine.

Après une modification de `assets/css/style.css`, incrémenter `?v=` dans toutes les pages : les assets sont mis en cache un an.

## Mesure d'audience et indexation

- **Umami Cloud** (offre gratuite, sans cookie, sans consentement) : compte toutes les visites et leur provenance, y compris chatgpt.com ou perplexity.ai. Script dans le `<head>` de chaque page, juste sous `analytics.js`. Le modèle d'article l'a déjà : rien à faire pour un nouvel article.
- **Google Analytics 4** : ne mesure que les visiteurs qui acceptent le bandeau. Gardé pour le jour où le volume justifiera l'analyse page par page.
- **Google Search Console** : impressions, clics, position et requêtes sur Google.
- **Bing Webmaster Tools** : index Bing et rapport « AI Performance » (citations dans Copilot).
- **IndexNow** : à chaque push sur `main`, le workflow GitHub `IndexNow` attend que Netlify ait déployé, puis signale à Bing les pages du sitemap ajoutées ou modifiées. Pour tout renvoyer : onglet Actions > IndexNow > Run workflow. Seules les URL présentes dans `sitemap.xml` partent : un article absent du sitemap n'est pas signalé.

## Capture d'email

Formulaires principaux : `kit-cerveau` (pages Cerveau d'entreprise et Masterclass, distinguées par le champ `origine`, envoi du kit à la main), `ressource-<slug>` (articles) et `analyse-offre` (page Next : email, offre collée, contexte facultatif). Les soumissions arrivent dans l'onglet Forms de Netlify. Pour être prévenu à chaque offre, ajouter une notification email sur le formulaire `analyse-offre` (Site configuration > Forms > Form notifications).

Netlify Forms. Rien à installer : l'attribut `data-netlify="true"` suffit, Netlify détecte le formulaire au déploiement. Les soumissions arrivent dans l'onglet Forms du site. Le champ `societe` est un piège à robots, il doit rester invisible.

L'envoi automatique du PDF n'est pas branché : pour l'instant la ressource part à la main, ou par une notification Netlify vers un scénario d'envoi.

## Reste à faire

- Ré-exporter le logo : dans `group_adas_com_logo_black.png`, l'encre touche le bord haut, donc les sommets du A, du D et du A sont coupés. Même défaut sur les fichiers first, next et experts.
- Fournir un logo ADA's Board Pack. Il manque dans le dossier Design, c'est pour ça que les cartes portent le nom en texte et pas les quatre logos.
- Page tunnel sur `/rdv` à la place de la redirection.
- Analytics en V1.1.
- Image Open Graph dédiée. Pour l'instant le partage utilise le portrait.

## Design

`Design/design-system V0.1.md` dans le vault Obsidian fait foi. Papier `#F2F3F5`, encre `#0A0B0C`, acier, zéro couleur d'accent, rayon 4 px maximum, grille de 8 px, mono en majuscules pour les labels. Toute modification du système se fait d'abord dans Obsidian, ensuite ici.
