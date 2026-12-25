param($s,$t)
& "$s/pose/vignettes.ps1" "$s/port/seminaire.png" $t "$s/vg2" sgr_ori_orbital_lab_military
& "$s/pose/vignettes.ps1" "$s/port/scriptorium.png" $t "$s/vg2" ori_orbital_lab_civilian
& "$s/pose/vignettes.ps1" "$s/port/escorte.png" $t "$s/vg2" sgr_ori_orbital_factory_frigate
& "$s/pose/vignettes.ps1" "$s/port/fonderie.png" $t "$s/vg2" sgr_ori_orbital_factory_capital
& "$s/pose/vignettes.ps1" "$s/port/orici.png" $t "$s/vg2" sgr_ori_orbital_factory_titan
& "$s/pose/vignettes.ps1" "$s/port/creuset.png" $t "$s/vg2" sgr_ori_orbital_factory_exotic
& "$s/pose/vignettes.ps1" "$s/port/extracteur.png" $t "$s/vg2" sgr_ori_orbital_extractor
& "$s/pose/vignettes.ps1" "$s/port/extracteur.png" $t "$s/vg2" ori_orbital_extractor_metal
& "$s/pose/vignettes.ps1" "$s/port/port.png" $t "$s/vg2" sgr_ori_orbital_trade_port
& "$s/pose/vignettes.ps1" "$s/port/renouveau.png" $t "$s/vg2" sgr_ori_orbital_repair_platform
& "$s/pose/vignettes.ps1" "$s/port/verrou.png" $t "$s/vg2" sgr_ori_orbital_jump_inhibitor
& "$s/pose/vignettes.ps1" "$s/port/bastion.png" $t "$s/vg2" ori_orbital_hangar_defense
& "$s/pose/vignettes.ps1" "$s/port/pilier.png" $t "$s/vg2" ori_orbital_defense_flame
& "$s/pose/vignettes.ps1" "$s/port/monolithe.png" $t "$s/vg2" ori_orbital_culture
& "$s/pose/vignettes.ps1" "$s/port/purificateur.png" $t "$s/vg2" ori_cruiser_purifier
& "$s/pose/vignettes.ps1" "$s/port/sanctuaire.png" $t "$s/vg2" ori_titan_sanctuary
"$((Get-ChildItem "$s/vg2").Count) images"
