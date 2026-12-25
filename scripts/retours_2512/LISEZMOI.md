# Rayons Asgard débloqués par une recherche (25/12/2026)

Idée de l'utilisateur, validée après simulation. `node scripts/retours_2512/build.cjs [--write | --copie <dossier>]`, à lancer après `ship_abilities`, `retours_2212`, `ajouts_2312` et `retours_2312`.

- « Boucliers & Rayons Asgard » (`tauri_research_asgard_beaming`, palier 3) allume les rayons : `required_research_prerequisites` sur l'arme, dans la fiche du vaisseau. `prerequisites` dans un fichier `.weapon` ne fait qu'améliorer une arme déjà active.
- L'Achille et le Scorpion attendent cette recherche. L'Arès la précède, avec de meilleurs canons et un rayon de 290 au lieu de 525. Le Bastion AG3 garde son rayon, sa seule arme.
- L'ordinateur Tau'ri recherche maintenant l'Arès, l'Achille et l'Héraclès.

Combats gagnés, même budget et vraies limites de flotte, avant puis après : palier 2 23 -> 19 %, palier 3 32 -> 35 %, palier 4 77 -> 80 %, palier 5 74 -> 76 %. Parties complètes : 54 -> 51 % ; ordinateur 31 -> 51 %.

Pièges de méthode : comparer à ravitaillement égal ou avec des flottes au hasard fausse les résultats ; le joueur simulé suit la liste de priorités de l'ordinateur, donc il ignore un vaisseau dont la recherche n'y est pas.
