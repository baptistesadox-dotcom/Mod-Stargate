// Assemble RAPPORT.md à partir des constats.
import * as b from './base.mjs';
import {constats} from './constats.mjs';
const A={1:'Vaisseaux, structures, héros et armements',2:'Bonus et capacités',3:'Objets, modules et artefacts',4:'Recherches',5:'Factions mineures',6:'Économie, départs et victoires',7:'Utilisation par l’IA',8:'Visuels 2D et interface'};
const H=constats.filter(c=>c.gravité==='Haute');
const fiche=c=>`#### ${c.id} — ${c.titre}\n\n*${c.gravité} · ${c.certitude}*\n\n${c.preuve}\n\n- **Où :** ${c.fichiers}\n- **Correction proposée :** ${c.correction}\n`;
const md=`# Audit du gameplay et de l’interface — 22 décembre 2026

Version auditée : \`8.9.39\` du dépôt, identique à la copie installée dans Sins II (2.20.0), avec les changements tau’ri d’aujourd’hui. Aucun fichier du mod n’a été modifié.

## En bref

Le mod est techniquement propre : aucune référence cassée, aucun prérequis inversé, aucune image manquante. Les problèmes sont de cohérence. **${constats.length} constats, dont ${H.length} de gravité haute.**

Trois causes expliquent la plupart des constats graves :

1. **L’IA n’avance plus en recherche.** Dans ta partie d’aujourd’hui, trois IA ont entassé 111 000 à 193 000 crédits, bloquées entre les paliers 1 et 3. Les capitaux, Titans et bases que tu ne vois presque jamais en face viennent sans doute en grande partie de là.
2. **Les trois peuples ajoutés (Tau’ri, Asurans, Ori) et les cinq d’origine n’ont pas les mêmes règles.** Accès au Titan, coût de victoire, rangs de capacité, ravitaillement, silhouettes : l’écart suit presque toujours cette frontière.
3. **Les images n’ont pas suivi les modèles.** Icônes de l’ancien modèle, silhouettes de travers, visage d’un Aschen pour cinq peuples.

### Par quoi commencer

| Ordre | Constats | Travail | Effet attendu |
|---|---|---|---|
| 1 | G03, G14 | Seuils de recherche et réglages IA | IA qui construit capitaux et Titans |
| 2 | G02, G04, G01 | Données de planètes et départ Basique | Fin des achats à perte, départ équitable |
| 3 | G05 | Rangs de capacité de 9 vaisseaux | Progression jusqu’au niveau 10, surtout pour les Ori |
| 4 | V04, V06, V14 | 10 images à tourner, 3 à repeindre, quelques champs | Carte lisible, sans nouveau rendu |
| 5 | V03, V01, V02 | Nouveaux rendus et panneaux | Interface conforme aux modèles et aux peuples |
| 6 | G06, G09, G07, G08 | Arbitrages d’équilibrage | À décider ensemble |

## Constats de gravité haute

| N° | Axe | Constat | Certitude |
|---|---|---|---|
${H.map(c=>`| ${c.id} | ${c.axe} | ${c.titre} | ${c.certitude} |`).join('\n')}

## Détail par axe

${Object.keys(A).map(a=>`### Axe ${a} — ${A[a]}\n\n${constats.filter(c=>c.axe==a).sort((x,y)=>['Haute','Moyenne','Basse'].indexOf(x.gravité)-['Haute','Moyenne','Basse'].indexOf(y.gravité)).map(fiche).join('\n')}`).join('\n')}

## Contrôlé, sans défaut

- **Références** : 4 533 entités atteintes depuis les 8 peuples et les 10 PNJ, aucune référence cassée ni hors manifeste. Seul fichier illisible, \`sgr_npc_asuran_base_code_command.ability\` de Stargate Races 2, que rien n’utilise.
- **Arbres de recherche** : 1 101 recherches, aucune collision, aucun prérequis de palier supérieur, aucune sans effet. Neuf semblent vides mais agissent à travers un autre fichier.
- **Portée des bonus** : les bonus planétaires et de vaisseau sont déclarés au bon endroit après les corrections d’aujourd’hui.
- **Artefacts** : les 14 sont dans le générateur, les 12 d’origine ont gardé leurs valeurs.
- **Cumuls de recharge** : on atteint −112 % de temps de recharge sur le Dédale. Ce n’est pas une capacité gratuite : le jeu de base emploie lui-même −200 % sur un artefact, donc ces réductions ne s’additionnent pas jusqu’à zéro. À garder en tête pour les prochains audits.
- **Textes** : aucun texte atteint sans version française. Les nombres annoncés par les capacités correspondent aux données.
- **Images** : aucune référence vers une image absente. Échelles 150 et 200 présentes, sauf pour 2 images de Stargate Races 2. Les personnages d’écran de chargement n’en ont pas, comme dans le jeu de base.

## Limites

- Je n’ai pas lancé le jeu. Les constats « Données » décrivent les fichiers. Les constats « Observé en partie » viennent des journaux du 20 au 22 décembre, surtout d’une partie de 176 minutes jouée avant les derniers changements tau’ri.
- La valeur d’un coût compte 1 par crédit et 2 par unité de métal ou de cristal.
- Les effets de l’orientation des silhouettes et des portraits étirés sont à vérifier à l’écran.
- G20 dépend du DLC Herald et de la façon dont le jeu fusionne une liste vide.
- Les pourcentages d’icônes empruntées comptent aussi les images génériques acceptables, comme un bouclier ou un monde désertique.

## Fichiers

- \`donnees/constats.csv\` : tous les constats, triables.
- \`planches/\` : planches d’unités, d’objets, de recherches et de capacités par peuple, et \`pnj_identite.png\`. Un nom en orange signale une image du jeu de base.
- \`donnees/\` : tableaux complets. \`scripts/executer.mjs\` relance tout.
`;
b.fs.writeFileSync(b.path.join(b.out,'RAPPORT.md'),md);console.log(md.length,'caractères');
