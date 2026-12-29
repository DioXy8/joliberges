// Importe tous les joueurs de la World Cup VGC dans cdm.json
import {writeFileSync} from 'node:fs';
const SITE='https://worldcupvgc.com';
async function page(chemin){
  await new Promise(r=>setTimeout(r,500));
  const r=await fetch(SITE+chemin);
  if(!r.ok)throw new Error(`HTTP ${r.status} ${chemin}`);
  return r.text();
}
const texte=s=>s.replace(/<[^>]+>/g,'').replace(/&#x27;|&#39;/g,"'").replace(/&amp;/g,'&').trim();
const photos=h=>[...h.matchAll(/player-photos(?:\/|%2F)([0-9a-f-]{36})\.png/g)].map(m=>m[1]);
const index=await page('/teams');
const drapeaux=new Set(photos(index));
const equipes=new Set([...index.matchAll(/\/teams\/([a-z0-9-]+)(?=["?#])/g)].map(m=>m[1]));
const joueurs={};
for(const e of equipes){
  const liens=new Set([...(await page('/teams/'+e)).matchAll(/\/teams\/[a-z0-9-]+\/players\/([a-z0-9-]+)/g)].map(m=>m[1]));
  for(const p of liens){
    try{
      const h=await page(`/teams/${e}/players/${p}`);
      const nom=texte(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'');
      if(!nom)continue;
      const id=photos(h).find(x=>!drapeaux.has(x));
      joueurs[p]={nom,pays:e.split('-').map(m=>m[0].toUpperCase()+m.slice(1)).join(' '),
        ...(id&&{photo:`https://d3b5hbhleqrkv6.cloudfront.net/player-photos/${id}.png`})};
    }catch(x){console.log(x.message)}
  }
  console.log(e,liens.size);
}
if(Object.keys(joueurs).length<100)throw new Error('Trop peu de joueurs trouvés : la structure du site a changé');
const PAYS=["Japan", "China", "France", "Germany", "United Kingdom", "Spain", "United States", "Canada", "India", "Australia", "Italy"];
const EXTRA=["driss-habi", "eduardo-cunha", "ismael-hoggui", "izhaq-hoggui", "khalil-hoggui", "joao-felipe-leite"];
const F={"Japan": "🇯🇵", "China": "🇨🇳", "France": "🇫🇷", "Germany": "🇩🇪", "United Kingdom": "🇬🇧", "Spain": "🇪🇸", "United States": "🇺🇸", "Canada": "🇨🇦", "India": "🇮🇳", "Australia": "🇦🇺", "Italy": "🇮🇹", "Algeria": "🇩🇿", "Morocco": "🇲🇦", "Brazil": "🇧🇷", "Portugal": "🇵🇹"};
for(const [c,j] of Object.entries(joueurs)){
  if(!PAYS.includes(j.pays)&&!EXTRA.includes(c))delete joueurs[c];
  else if(F[j.pays])j.pays=F[j.pays]+' '+j.pays;
}
writeFileSync('cdm.json',JSON.stringify(joueurs,null,1));
console.log(Object.keys(joueurs).length,'joueurs');
