param($s,$t) # toutes les vignettes en une seule session
$L=@{ori_ark='ori_ark';ori_inquisitor='ori_inquisitor';ori_capital_expurgation='ori_capital_expurgation';ori_prior_ship='ori_prior_ship ori_prior_mission';ori_adria_titan='ori_adria_titan';ori_cruiser_champion='ori_cruiser_champion';ori_cruiser_crusader='ori_cruiser_crusader';ori_frigate_knight='ori_frigate_knight ori_scout';ori_cruiser_templar='ori_cruiser_templar';ori_fighter='ori_fighter ori_bomber ori_corvette_interceptor';ori_capital_deliverance='ori_capital_deliverance';ori_mothership='ori_mothership'}
foreach($p in $L.Keys){ foreach($n in $L[$p].Split(' ')){ & "$s/pose/vignettes.ps1" "$s/port/$p.png" $t "$s/vg" $n } }
"$((Get-ChildItem "$s/vg").Count) images"
