# SGR2 Lore & Balance Overhaul 8.1.4

**État du 13 décembre 2026** — version locale installée, démarrage réussi, plantage en partie encore présent. Aucune nouvelle session de test prévue par l’assistant.

## Ce qui est établi

Les journaux 38952 et 26152 indiquent le chargement de l’Overhaul 8.1.4, de Stargate Races 2 0.471a puis de M.E.M Framework 0.225a sous Sins II 2.20.0, build 333. Les erreurs de définition signalées lors des passes précédentes n’apparaissent plus au chargement. Le moteur affiche encore une cible de version 0.0.0 pour les trois mods. L’erreur de métadonnées du mod.io 4438120 concerne un autre mod, resté désactivé et intact.

**Le crash reste ouvert.** Le 13 décembre à 19 h 01 min 42 s, heure de Paris, la session 26152 s’est terminée par une exception C++ `std::out_of_range` dans Sins II. La dernière ligne complète porte le tick 20 668. Le joueur était Asuran avec deux IA, Ori et Tau’ri. La session 23988 en 8.1.3 avait la même classe d’exception, plus tard dans la partie. Les derniers messages de l’IA ne suffisent pas à identifier le responsable. Aucune ligne n’attribue l’exception à une unité en particulier. Les alertes de chargement corrigées ne suffisaient donc pas à résoudre le problème.

## Principales corrections installées

- Alignement des groupes de ciblage de l’IA, des références de capacités et des portées. Corrections des rôles de bombardement et de colonisation, des niveaux, de l’affichage des boucliers et des effets persistants après retrait d’un module.
- Rattachement de 14 modules planétaires au groupe utilitaire existant. Rétablissement des prérequis de boucliers propres aux trois factions. Correction du classement de deux structures asgard et des groupes de construction de six vaisseaux mineurs.
- Correction de 21 hangars. Les coordonnées proviennent du modèle pour 17 unités. Pour le croiseur réplicateur asuran, l’Arès, l’Hermès et le Tempest, les positions sont estimées à partir de la coque et restent à confirmer visuellement. Correction des délais de destruction de 14 unités, des rayons de six structures et des effets de niveau de six vaisseaux.
- Le Déméter reçoit la capacité de colonisation correspondant à son rôle. La Ruche kamikaze perd ce rôle. La récompense tollane utilise un coût de 10 cohérent avec l’ancienne valeur virtuelle. Dakara et Horizon conservent les valeurs du premier rang, seul rang défini dans leurs prérequis.
- Le Prêcheur ori conserve ses niveaux et une frégate missionnaire distincte permet à l’IA de coloniser sans exotiques. Trois modules de victoire de faction reprennent la mécanique asgard avec trois bases à tenir pendant vingt minutes. Ces choix de gameplay restent à évaluer en partie.
- Présentation des factions, textes français et anglais, préférences de chargement et listes de mods mis à jour. Retrait de 36 copies DDS identiques, soit 33,5 Mio dans le dossier actif. Les originaux sont conservés localement.
- Les scripts de crise ne choisissent plus arbitrairement un allié. Leur activation en partie reste à confirmer. Aucun rééquilibrage global des coûts ni refonte graphique complète n’a été appliqué.

## Fichiers et retour à la version précédente

Le dossier actif est `C:\Users\bapti\AppData\Local\sins2\mods\SGR2_Lore_Overhaul`. Les fichiers du jeu de base et des deux dépendances restent intacts. Les réglages temporaires de fenêtre et d’introduction ont été rétablis. Les fichiers de diagnostic et les paramètres privés restent sur cet ordinateur.

- [Inventaire des modifications](Verification/modifications.json) et [générateur local](Outils/construire.cjs)
- [Mod 8.1.3 d’origine](Original_8.1.3) et [sauvegarde séparée](Sauvegarde_8.1.3/SGR2_Lore_Overhaul)
- [Profil 8.1.4](Profil_8.1.4) et [préférences antérieures](Sauvegarde_8.1.3/settings)

Pour revenir à la version précédente, jeu fermé, déplacer le dossier actif hors de `mods` en le conservant. Copier le dossier `Sauvegarde_8.1.3\SGR2_Lore_Overhaul` à son emplacement. Rétablir seulement les fichiers `.enabled_mods` et `mod_playlists.json` depuis `Sauvegarde_8.1.3\settings` dans `%LOCALAPPDATA%\sins2\settings` si les anciennes listes sont souhaitées. Elles peuvent encore contenir d’anciens numéros de version. Les sauvegardes de parties antérieures doivent être conservées séparément. La compatibilité avec la 8.1.4 n’est pas garantie.
