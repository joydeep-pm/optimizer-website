// The app's own metal cards, one per card or bank. Same colours as cardColors.ts in Credit-Card-Co-Pilot,
// rendered by tools/cards. No bank logos and no copies of real card art.
const BY_NAME=[['atlas','5b1f3f'],['magnus','3a1530'],['ace','33404f'],['infinia','17355f'],['diners','1f2a33'],['regalia','54401f'],['millennia','16406b'],['swiggy','7d3310'],['tata neu','4a2470'],['amazon','23303d'],['flipkart','1b3f8b'],['sapphiro','1d3557'],['emeralde','0f4a3c'],['cashback','2b3a67'],['travelone','21504a'],['hsbc premier','26282d'],['scapia','7d3310']]
const BY_BANK=[['axis','6b1a3c'],['hdfc','17355f'],['icici','74331a'],['sbi','1b4a70'],['american express','33404f'],['kotak','7a1c22'],['idfc','6e1f2b'],['indusind','5c2a21'],['yes','1c4b80'],['au ','5a2c5e'],['rbl','2a3f72'],['hsbc','5f2323'],['standard chartered','0f4f4f'],['bank of india','254a7c']]
const REST=['2f4858','3d4a2f','4a3b5c','5a3e2b','21504a','3b3f54']
const word=(text,key)=>(' '+text+' ').includes(key.length<4?' '+key.trim()+' ':key)
export function finish(c){
 const name=c.name.toLowerCase(),bank=c.bank.toLowerCase()+' '
 const full=name.startsWith(c.bank.toLowerCase())?name:bank+name
 const hit=BY_NAME.find(([k])=>word(k==='hsbc premier'?full:name,k))||BY_BANK.find(([k])=>bank.includes(k))
 if(hit)return hit[1]
 return REST[[...name+bank].reduce((n,x)=>n+x.charCodeAt(0),0)%REST.length]
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
/** The name without its bank, which is engraved on its own line. */
export function shortName(c){
 const first=c.bank.split(' ')[0]
 let name=c.name
 for(const p of [c.bank,c.bank.replace(/ (Bank|Card)$/,''),first,'Amex'])if(name.toLowerCase().startsWith(p.toLowerCase()+' '))name=name.slice(p.length+1)
 return name.replace(/^Bank /,'').replace(/ (HDFC Bank )?Credit Card$/,'')||c.name
}
export const cardFace=c=>'<span class="plate" aria-hidden="true"><img draggable="false" src="./metal/'+finish(c)+'.webp" width="820" height="517" alt=""><span class="words"><i>'+esc(c.bank==='Custom'?'My card':c.bank)+'</i><b>'+esc(shortName(c))+'</b></span></span>'
export const cardThumb=c=>'<span class="swatch" aria-hidden="true"><img loading="lazy" src="./metal/s/'+finish(c)+'.webp" width="122" height="77" alt=""></span>'
/** The room behind a winning card: its colour with the lights down, as in the app. */
export const roomOf=c=>'#'+[0,2,4].map(i=>Math.round(parseInt(finish(c).slice(i,i+2),16)*.72).toString(16).padStart(2,'0')).join('')
