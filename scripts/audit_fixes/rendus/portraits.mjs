// Grand format (1168×1458) des 16 portraits d'origine, par simple agrandissement lissé : node portraits.mjs <attente>
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {photo} from './emblemes.mjs';import {tex} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/axe8_references.mjs';
export const P=['Ancients0','Ancients1','Ancients2','Asgard0','Asgard1','Asgard2','Goauld0','Goauld1','Goauld2','Goauld3','Goauld4','Tauri0','Ori0','Wraith0','Wraith1','Wraith2'];
const dst=path.resolve(process.argv[2]);fs.mkdirSync(dst,{recursive:true});for(const p of P){const h=path.join(dst,'p.html');fs.writeFileSync(h,`<!doctype html><style>html,body{margin:0;overflow:hidden;background:#000}img{display:block;width:1168px;height:1458px}</style><img src="${pathToFileURL(tex('PlayerPortrait'+p+'Large200').file).href}">`);photo(h,path.join(dst,p+'_selection.png'),1168,1458);fs.rmSync(h)}
console.log(P.length,'portraits');
