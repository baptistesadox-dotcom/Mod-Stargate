# SGR2 Lore & Balance Overhaul 8.1.3

Ouvre **Audit_SGR2.html** pour parcourir le diagnostic et filtrer les 150 observations dans l’onglet Registre. **Audit_SGR2.pdf** reprend les dix pages de synthèse hors connexion. Le dossier contient des essais préparés pour la version auditée. Aucune modification n’a été installée dans le jeu.

## Retrouver les preuves

- Dans **Reproduction_locale**, le journal 21032 explique le chargement de l’extension sans sa base. Le journal 23988 et la sauvegarde automatique de 14 h 02 min 48 s documentent le dernier incident. Ce dossier reste privé, car les journaux peuvent contenir des chemins personnels et des identifiants.
- **Donnees/Incident_23988.json** contient les éléments de diagnostic du minidump, sans copie de la mémoire. L’original temporaire peut être écrasé par un nouveau crash.
- **Donnees/Anomalies.csv** rassemble les observations. Une ligne correspond à un contrôle. Les catégories peuvent se recouper. **Donnees/Synthese.json** conserve les graines en texte, sans la perte de précision qu’un tableur peut introduire.
- **Donnees/Unites.csv** décrit les listes des sept factions jouables. **Donnees/Inventaire.csv** répertorie les fichiers du sous-mod. **Donnees/Comparaison_SGR2.csv** compare les unités qui ont une fiche dans les deux couches et un coût de flotte dans l’extension.
- Les variantes et les tableaux sont propres aux fichiers installés au 13 décembre 2026. **Essais/Suivi.csv** est une feuille de relevé vierge pour les futures parties. Aucune partie corrigée n’a été exécutée.

## Tester sans toucher à l’original

Les lettres renvoient à la page 9 du rapport. Commencer par un témoin sans changement, puis tester séparément E, F, B et A. L’ordre du témoin historique et l’ordre conseillé par SGR2 diffèrent. Fixer un seul ordre au sein d’une comparaison.

1. Préparer une copie de travail de l’intégralité de l’extension hors des mods actifs. Conserver les parties de test à part. Ne jamais écraser le dossier de référence avec les lots.
2. Prendre uniquement le contenu du sous-dossier `entities` du lot et le placer dans le dossier `entities` de la copie de travail. Ne pas importer le fichier `differences.json`. Les lots sortis séparément peuvent viser une même fiche.
3. En cas de test sur une installation isolée, n’activer qu’une seule copie de l’extension. Revenir au témoin à chaque nouvelle comparaison. Garder les journaux de chaque tentative, y compris les succès. Ne pas forcer une ancienne sauvegarde si le jeu signale une incompatibilité.
4. Si plusieurs lots doivent finalement être testés ensemble, générer un seul ensemble fusionné depuis ce dossier. Node.js 24 est disponible sur ce PC.

```powershell
node .\Controles\preparer.cjs E B
```

Cette commande crée **Essais/Lot_BE** et refuse de remplacer un dossier existant. Les empreintes des fichiers visés doivent correspondre à la version auditée. Les dix lots individuels A à J sont déjà prêts.

## Relancer les contrôles

```powershell
node .\Controles\audit.cjs A B C D E F G H I J
```

Cette invocation simule les propositions en mémoire sans installer de mod. Pour analyser une nouvelle version, dupliquer le dossier d’audit puis y lancer `node .\Controles\audit.cjs` sans lettres. Cette seconde commande régénère les tableaux et les propositions dans la copie. Le rapport, les anciens lots préparés, les journaux et la sauvegarde restent des instantanés de la version précédente. Les variables de session `SINS2_GAME` et `SGR2_MOD` permettent de pointer vers une autre installation locale ou une copie d’essai.

## Interpréter le bilan

La syntaxe JSON, les références croisées et les contrôles graphiques statiques ne permettent pas de conclure à l’absence de crash. Le type C++ de l’exception est établi. L’accès fautif précis demande une reproduction en partie. Les modifications de rôles, de rayon, de vitrine et de priorités IA sont des choix de test réversibles, sans statut de correctif définitif.
