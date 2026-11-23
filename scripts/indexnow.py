#!/usr/bin/env python3
"""Signale à Bing (et aux autres moteurs IndexNow) les pages publiées ou modifiées.

Usage :
  python3 scripts/indexnow.py --tout                 toutes les URL du sitemap
  python3 scripts/indexnow.py blog/a.html index.html  seulement ces fichiers (s'ils sont dans le sitemap)
  --essai                                            affiche les URL sans rien envoyer

Seules les URL présentes dans sitemap.xml partent : les pages noindex (modèle, formulaires,
merci, 404) ne sont jamais signalées.
"""
import json
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

HOTE = 'ada-s.com'
CLE = '9b0b9e9a5787e9b42e0bb13718c2589b'
RACINE = Path(__file__).resolve().parent.parent


def urls_sitemap():
    ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    arbre = ET.parse(RACINE / 'sitemap.xml')
    return [l.text.strip() for l in arbre.findall('.//s:loc', ns)]


def chemins_publics(fichier):
    """blog/a.html -> /blog/a.html et /blog/a ; experts/index.html -> /experts/ ; first.html -> /first."""
    f = fichier.lstrip('./')
    if not f.endswith('.html'):
        return set()
    if f == 'index.html':
        return {'/'}
    if f.endswith('/index.html'):
        return {'/' + f[:-len('index.html')]}
    return {'/' + f, '/' + f[:-len('.html')]}


def main(args):
    essai = '--essai' in args
    args = [a for a in args if a != '--essai']
    sitemap = urls_sitemap()
    if '--tout' in args or f'{CLE}.txt' in args:
        urls = sitemap
    else:
        voulus = set()
        for a in args:
            voulus |= chemins_publics(a)
        urls = [u for u in sitemap if u.split(HOTE, 1)[1] in voulus]

    if not urls:
        print('Aucune URL du sitemap concernée, rien à envoyer.')
        return 0
    print(f'{len(urls)} URL :')
    for u in urls:
        print('  ' + u)
    if essai:
        return 0

    corps = json.dumps({
        'host': HOTE,
        'key': CLE,
        'keyLocation': f'https://{HOTE}/{CLE}.txt',
        'urlList': urls,
    }).encode()
    req = urllib.request.Request(
        'https://api.indexnow.org/indexnow', data=corps, method='POST',
        headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f'IndexNow : HTTP {r.status}')
    except urllib.error.HTTPError as e:
        print(f'IndexNow : HTTP {e.code} {e.read().decode(errors="replace")}')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
