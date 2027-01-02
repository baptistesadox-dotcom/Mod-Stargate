# Stargate Horizons player guide

[Download the Windows launcher](https://github.com/baptistesadox-dotcom/Mod-Stargate/releases/latest/download/StargateHorizons.exe) · [Release details and SHA-256 checksum](https://github.com/baptistesadox-dotcom/Mod-Stargate/releases/latest) · [Back to the mod](../README.md)

## First launch

Save **StargateHorizons.exe** in a folder you want to keep. The executable is unsigned. The launcher starts in English and remembers your **EN**, **FR** or **RU** choice for the launcher and Sins Solo. The encyclopedia is available in English and French.

1. Open **Mods** in Sins of a Solar Empire II. Subscribe to **Stargate Races 2** (mod.io `4286987`) and **M.E.M Framework** (mod.io `4527333`). Wait for both downloads to finish. Close Sins II and leave the store client for your edition running.
2. Run the launcher and choose **Install mod → Install now**. Allow about **14 GB free** on your system drive for the first installation, including the update cache. The launcher downloads portable Git if needed. You can minimize it while it works.
3. Go to **Mods & load order**. If **Enable in order** appears, click it with the game closed. It backs up your mod list and places these three entries at the top, keeping your other mods in their previous order.

| Priority | Mod |
| --- | --- |
| 1 · Highest | Stargate Horizons |
| 2 | Stargate Races 2 |
| 3 | M.E.M Framework |

4. Choose **Play Sins II**. Start a new game to avoid save compatibility issues with older builds.

## Steam and Epic Games

The launcher looks for the game in Steam libraries and Epic installation records. **Mods & load order** shows the selected store and game folder. Steam starts the game directly. Epic uses the [Epic Games launch protocol](https://dev.epicgames.com/docs/epic-games-store/protocol-activation), so the client may ask you to sign in.

If you have both editions or the game is missing, choose **Mods & load order → Game location**. Select **Epic Games** or **Steam**, then pick `sins2.exe` in the installation folder. The launcher remembers your selection on this PC. Choose **Enable in order** if offered. The Epic edition does not require Steam.

## Updates

**Upgrading from launcher 1.0.0 or 1.0.1?** Close it and replace the executable once with [the latest download](https://github.com/baptistesadox-dotcom/Mod-Stargate/releases/latest/download/StargateHorizons.exe). Leave the installed mod folder in place so Sins II keeps your load order.

- **Existing installation** — Choose **Sync with GitHub** once to bring a manual installation under launcher management. The launcher keeps a backup of your old mod folder, including local changes.
- **Mod updates** — The launcher checks GitHub when it opens, every 30 minutes while open and when you click the refresh icon. Close Sins II and choose **Update mod → Install now**. A change to the mod files can trigger an update even if the version number stays the same.

### Launcher updates

From version 1.1.0, the launcher checks for a newer stable release when it opens and every 30 minutes. The refresh icon checks both the mod and the launcher. To check just the launcher, select **Launcher** in the top bar and click **Check now**.

When the button turns gold, select **Update launcher → Update and restart**. The launcher checks the downloaded file against the SHA-256 digest on GitHub, then restarts from the same location. Your game, mod files and preferences stay in place. You can postpone the update by closing the panel.

The previous executable is saved beside the launcher with a `.bak` extension. If you need to restore it, close the launcher, move the new file aside and rename the backup to `StargateHorizons.exe`. If the folder is read-only, save [the latest executable](https://github.com/baptistesadox-dotcom/Mod-Stargate/releases/latest/download/StargateHorizons.exe) in a writable folder.

## Encyclopedia

Choose **Encyclopedia → Open reader**. Search for a ship, compare weapons, explore research trees or rotate a 3D model in your browser. The reader loads data from the installed game and mods each time you open it. It cannot change your game files.

The launcher downloads portable Node.js if needed. The reader runs on your PC and shuts down after four minutes of inactivity. The reader uses the game folder selected under **Game location**.

## Sins Solo

**For single-player games only.** Keep your store client open, exit Sins II and select **Sins Solo → Open Sins Solo**. Choose the faction you plan to play. AI empires of the same faction also get its starting settings. Leave resource fields blank to use normal starting amounts.

**Epic Games** — For in-game controls, add `--enable-live-control` to the game’s [launch options in Epic](https://www.epicgames.com/help/c-32735058/c-36403860/how-can-i-change-the-screen-mode-for-my-game-in-the-epic-games-launcher-a20814093) for the solo session. Remove it when finished. Sins Solo waits up to two minutes for the selected game to start. Normal play does not need this option.

| Launch mode | When to use it |
| --- | --- |
| **Launch Sins II with my settings** | Start with your chosen resources and planet options. Sins Solo applies them through a temporary local mod. |
| **Enable all toggles and launch Sins II** | Test fleets quickly with all planet options, instant research and construction, unlimited resources and exotics, and no orbital limits. |
| **Launch with in-game controls only** | Load a save made without Sins Solo, skipping changes to starting settings. |

Press **Ctrl + Shift + F10** or **Alt + Tab** to return to the panel. You can add resources, survey your planets or raise selected ships to level 10. These are manual actions. Commands issued while paused take effect when you resume.

Leave the panel running until you exit Sins II. It restores the previous mod list when the game closes. If the session ends unexpectedly, reopen Sins Solo with the game closed to recover the list.

## Backups and recovery

Open **Mods & load order → Backups** to see previous installations. Each replacement keeps a dated copy of the mod folder, which can take about **7 GB**. Remove old backups only after checking the new version.

To restore an earlier version, close the game and move the current mod folder somewhere safe. Copy the desired backup into `%LOCALAPPDATA%\sins2\mods\` and name the copied folder `SGR2_Lore_Overhaul`. Selecting **Sync with GitHub** again will replace the restored files.

| Location | Contents |
| --- | --- |
| `%LOCALAPPDATA%\sins2\mods\SGR2_Lore_Overhaul` | Installed mod |
| `%LOCALAPPDATA%\StargateHorizons\Backups` | Dated mod folders and `mods-*.json` load order backups |
| `%LOCALAPPDATA%\SinsSolo` | Sins Solo preferences |
| `%LOCALAPPDATA%\sins2\logs` | Game logs for [bug reports](https://github.com/baptistesadox-dotcom/Mod-Stargate/issues/new) |
