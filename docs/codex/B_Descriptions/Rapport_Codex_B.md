# Tâche B — Descriptions de rôle tau'ri

**Version lue 8.9.17 · 51 fiches bilingues · En attente de validation du style**

Le fichier `descriptions_tauri.tsv` contient 25 vaisseaux (1 corvette, 6 frégates, 6 croiseurs, 10 capitaux, 2 titans), 24 structures et 2 escadrilles. Les entrées répétées du Dédale, de l'Odyssée et du Hammond comptent une fois. Aucun identifiant tau'ri n'est partagé avec une autre faction.

| Faction | Fiches livrées |
| --- | ---: |
| Tau'ri | 51 |
| Goa'uld | 0 |
| Ba'al | 0 |
| Asgard | 0 |
| Anciens | 0 |
| Wraith | 0 |
| Ori | 0 |
| Asurans | 0 |

Les sept autres factions attendent la validation. Le mod et les traductions installées sont restés intacts. Aucun lancement du jeu.

## Points à vérifier avec Claude

- **Odyssée.** L'infobulle annonce un ralentissement des mouvements et des tirs adverses. La capacité renvoie à `asgard_capital_danieljackson_time_dilation`. Son filtre inclut les alliés et le lanceur. L'effet local interdit les sauts et l'effet d'arrivée ralentit le transit. Vérifier la retraite alliée et la cadence de tir avant d'ajuster l'infobulle.
- **Croiseurs.** Les six ont les mêmes capacités de réparation et de soutien des boucliers, ainsi que des bonus de détection. Aucune fonction native de chantier sur Héra, de brouillage sur Arès, de camouflage sur le Nyx ou de diplomatie sur Hermès n'apparaît dans leurs fiches. Vérifier les éventuels déblocages externes. Le Déméter colonise, mais aucune raffinerie embarquée n'apparaît.
- **Classes et armement.** Le Morphée est classé frégate malgré son nom de corvette. Le F-302 a deux canons sans missiles. Le hangar orbital accepte aussi les bombardiers. Le champ de mines utilise deux lanceurs de torpilles à tir répété. Le Dédale de série n'a pas de rayon plasma.
- **Équilibrage.** À crédits et ravitaillement égaux, Héphaïstos cumule 72 500 PV contre 33 100 pour le Hammond et coûte moins de métal et de cristal. Comparer le Dôme Égide à la frappe Horizon. Héraclès atteint 34 400 PV, au-dessus du titan médian, et partage sa limite avec l'Odyssée. Vérifier si ce choix reste intéressant pour les deux vaisseaux.

## Lecture des justifications

Les rapports comparent chaque unité à la médiane de sa catégorie parmi 264 identifiants distincts des huit factions. Les PV additionnent coque, armure et boucliers au premier niveau. Le blindage mesure séparément `armor_strength`. Les coûts de base sont comparés ressource par ressource, hors exotiques. La vitesse est la vitesse linéaire maximale.

Les DPS additionnent les dégâts par tir divisés par le délai entre tirs de chaque arme montée, défense rapprochée comprise. La portée est la plus longue contre les unités. Sur 223 armes trouvées, 30 de bombardement planétaire sont comptées à part. Ces estimations excluent les arcs de tir, la pénétration, les capacités et les escadrilles embarquées. Les médianes de DPS et de portée des 120 structures étant nulles, seules ces deux mesures utilisent les 32 structures armées. Les bases stellaires font partie des structures.

## Données absentes et contrôles

- Toutes les unités, armes et clés françaises tau'ri ont été retrouvées. Les points absents valent zéro, notamment les boucliers des deux extracteurs, du port, de la porte et de Midway, ainsi que les points d'armure des deux extracteurs asgards. Les extracteurs tau'ri ne demandent que des crédits.
- Les escadrilles sont comparées par appareil, sans prix ni ravitaillement directs. Les deux modèles tau'ri volent par quatre. Le Dart wraith et l'araignée asuran n'indiquent pas la résistance du blindage et sont exclus de cette seule médiane.
- TSV UTF-8 vérifié sur disque avec 8 colonnes, 51 clés uniques, noms et descriptions d'origine conservés. Les 15 capacités de hangar sont reprises dans les deux langues. Maximum de 185 caractères en français et 168 en anglais. Le rendu en jeu reste à vérifier après intégration.
