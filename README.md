# ada-s.com

Site mère d'ADA's Group. HTML statique, aucun build, déploiement continu par Netlify sur chaque push de `main`.

## Ce que fait ce site

Il oriente. Il ne close pas. Cinq sections, lecture en une minute, puis le visiteur part sur le programme qui résout son problème. Les prix, la méthode et les preuves détaillées vivent sur les sous-sites.

Le blog est le second point d'entrée : quelqu'un arrive par un article depuis Google ou depuis un moteur génératif, comprend qui écrit, et prend rendez-vous.

## Arborescence

```
index.html               Accueil. 5 sections : Hook, Différenciants, Qui ?, Nos offres, CTA
blog/index.html          Liste des articles
blog/modele-article.html Gabarit à copier pour chaque nouvel article (noindex)
mentions-legales.html
merci.html               Confirmation après envoi d'un formulaire
404.html
netlify.toml             Redirections (dont /rdv) et en-têtes
robots.txt               Autorise explicitement GPTBot, ClaudeBot, PerplexityBot
sitemap.xml
assets/css/style.css     Design system V0.1, fichier unique
assets/img/              favicon.svg, amaury.jpg (à déposer)
```

## Publier un article

1. Copier `blog/modele-article.html` en `blog/<slug>.html`. Le slug décrit la question du lecteur : `comment-arbitrer-entre-liste-attribut-objet-dans-attio`.
2. Remplacer tous les champs `[[ ]]`, y compris dans le JSON-LD et la balise canonical.
3. Supprimer la ligne `<meta name="robots" content="noindex, nofollow">`.
4. Article méthode : garder le bloc RESSOURCE et renommer le formulaire en `ressource-<slug>`. Article actu : supprimer le bloc.
5. Ajouter la ligne dans `blog/index.html` (retirer l'attribut `hidden` de `.liste-articles` au premier article) et l'URL dans `sitemap.xml`.
6. Commit, push. Netlify déploie.

## Capture d'email

Netlify Forms. Rien à installer : l'attribut `data-netlify="true"` suffit, Netlify détecte le formulaire au déploiement. Les soumissions arrivent dans l'onglet Forms du site. Le champ `societe` est un piège à robots, il doit rester invisible.

L'envoi automatique du PDF n'est pas branché : pour l'instant la ressource part à la main, ou par une notification Netlify vers un scénario d'envoi.

## Reste à faire

- Déposer `assets/img/amaury.jpg` (portrait, cadrage vertical 4/5). Sans le fichier, la page affiche un bloc avec les initiales.
- Fournir les URL LinkedIn, YouTube et Instagram. Elles sont en commentaire dans le pied de page, rien n'est inventé.
- Page tunnel sur `/rdv` à la place de la redirection.
- Analytics en V1.1.
- Image Open Graph.

## Design

`Design/design-system V0.1.md` dans le vault Obsidian fait foi. Papier `#F2F3F5`, encre `#0A0B0C`, acier, zéro couleur d'accent, rayon 4 px maximum, grille de 8 px, mono en majuscules pour les labels. Toute modification du système se fait d'abord dans Obsidian, ensuite ici.
