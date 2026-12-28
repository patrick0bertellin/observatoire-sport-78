// Fonctions communes aux fiches (fiche.html, territoire.html, club.html).
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const n=(x,d=0)=>x.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}),n1=x=>n(x,x<.095?2:1);
const sum=a=>a.reduce((s,x)=>s+x,0),pl=(k,s,p)=>n(k)+' '+(k>1?p:s),rg=k=>k==1?'1<sup>re</sup>':k+'<sup>e</sup>';
const tuiles=K=>`<div class="k">${K.map(([a,b,c])=>`<div><b>${a}</b><span>${b}</span><small>${c}</small></div>`).join('')}</div>`;
const puces=(t,L)=>L.length?`<section class="a"><h2>${t}</h2><ul>${L.map(([a,b])=>`<li><b>${a}</b> ${b}</li>`).join('')}</ul></section>`:'';
// barres triées ; « ici » : libellé mis en avant ; « fixe » : garde l'ordre donné
const barres=(L,f,ici='Yvelines',fixe)=>{const m=Math.max(...L.map(x=>x[1]))||1;return (fixe?L:[...L].sort((a,b)=>b[1]-a[1])).map(([l,v])=>`<div class="r${l==ici?' on':''}"><span>${l}</span><i><b style="width:${v/m*100}%"></b></i><em>${f(v)}</em></div>`).join('')};
const tab=(cl,H,R)=>`<div class="tw"><table class="${cl}"><tr>${H.map(h=>`<th scope="col">${h}</th>`).join('')}</tr>${R.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
// « 2026-12-10 » donne « 10 décembre 2026 »
const jour=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
// Coordonnées d'un comité adhérent (adherents.json) : adresse, puis téléphone, e-mail et site.
const adrComite=k=>[k.adresse,k.ville&&`${k.cp} ${k.ville}`].filter(Boolean).map(esc).join(', ');
const liensComite=k=>[k.telephone&&`<a href="tel:${k.telephone}">${k.telephone.replace(/(\d\d)(?=\d)/g,'$1\u00a0')}</a>`,k.email&&`<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>`,k.site&&`<a href="${esc(k.site)}" target="_blank" rel="noopener">${esc(k.site.replace(/^https?:\/\/(www\.)?|\/$/g,''))}</a>`].filter(Boolean);
// Encadré « Le comité » : nom et adresse, puis présidence, téléphone, e-mail et site, chacun sous son libellé.
const encadreComite=k=>{const L=liensComite(k),de=p=>L.find(x=>x.startsWith('<a href="'+p)),mel=k.email_president&&`<a href="mailto:${esc(k.email_president)}">${esc(k.email_president)}</a>`;
 const C=[['Présidence',k.president&&esc(k.president)+(mel?`<small>${mel}</small>`:'')],['Téléphone',de('tel:')],['E-mail',de('mailto:')],['Site web',de('http')]].filter(x=>x[1]);
 return `<section class="cont"><h2>Le comité</h2><p><b>${esc(k.nom)}</b>${adrComite(k)&&', '+adrComite(k)}${k.note?`<br><span class="m">${esc(k.note)}</span>`:''}</p>${C.length?`<div class="co">${C.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`:''}</section>`};
// Catégories des listes ministérielles, dans l'ordre de fiches.json.
const CAT=['Élite','Sénior','Relève','Reconversion','Espoirs','Collectifs nationaux'];
const deux=f=>`<div class="wid">${f(680)}</div><div class="nar">${f(340)}</div>`;

// nom d'intercommunalité : « CA de Saint Quentin en Yvelines » donne « Saint Quentin en Yvelines »
const propre=x=>x.replace(/ \((CAVGP|CCPH)\)/,'').replace('Coeur','Cœur'),court=x=>propre(x).replace(/^(CA|CC|CU) (de la |de |du |Les |les )?/,'');

// Données des fiches commune, EPCI et club : T = data.json (carte), D = fiches.json (fédérations).
let T,D;
async function charger(){[T,D]=await Promise.all(['data.json','fiches.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.json()})));
 // fédérations de data.json : [code de la fiche, nom]. La danse change de code en 2025.
 T.F=T.feds.map(([c,x])=>{c=c=='139'?'219':c;return [c,D.f[c]?D.f[c].n:x.replace(/^(FF|F) (de la |de l'|des |du |de |d'|d’)?/,'').replace(/^./,a=>a.toUpperCase()),D.f[c]?D.f[c].g:'']});
 T.communes.forEach((c,i)=>{c.i=i;c.F=sum(T.lic[i].map(x=>x[1]));c.L=c.F+sum(T.lic[i].map(x=>x[2]));c.K=sum(T.clubs[i].map(x=>x[1]));c.Q=0});
 T.eq.forEach(e=>T.communes[e[4]].Q++)}
const lienF=([c,nom])=>D.f[c]?`<a href="fiche.html?f=${c}">${esc(nom)}</a>`:esc(nom);
const lienC=k=>`<a href="club.html?c=${encodeURIComponent(k[6])}">${esc(k[4])}</a>`,lienT=c=>`<a href="territoire.html?c=${c.c}">${esc(c.n)}</a>`,lienE=e=>`<a href="territoire.html?e=${e.c}">${esc(propre(e.n))}</a>`;
const ANCIEN=new Set(['Avant 1945','1945-1964','1965-1974','1975-1984']);
const COMMUNALE=()=>T.prop.indexOf('Commune');
// Distance en kilomètres entre deux points [latitude, longitude].
const KX=Math.cos(48.8*Math.PI/180)*111.32,KY=111.2,dist=(a,b)=>Math.hypot((a[0]-b[0])*KY,(a[1]-b[1])*KX);
const km=d=>d<.05?'même adresse':d<1?n(Math.max(100,Math.round(d*10)*100))+' m':n(d,1)+' km';
const anneaux=g=>g.type=='Polygon'?[g.coordinates]:g.coordinates;
function cadre(L){const b=[1e9,1e9,-1e9,-1e9];L.forEach(c=>anneaux(c.g).forEach(p=>p[0].forEach(([x,y])=>{b[0]=Math.min(b[0],x*KX);b[1]=Math.min(b[1],-y*KY);b[2]=Math.max(b[2],x*KX);b[3]=Math.max(b[3],-y*KY)})));return b}
// Fond OpenStreetMap : tuiles placées par leurs coins, dans la projection de la carte. Leur
// adresse reste dans data-t jusqu'à fonds(), pour ne charger que la carte affichée.
function tuilesOSM(k,ox,oy,W,H){
 const lonx=x=>(x-ox)/k/KX,laty=y=>-(y-oy)/k/KY,z=Math.min(18,Math.floor(Math.log2(360*KX*k/150))),N=2**z;
 const tx=l=>(l+180)/360*N,ty=l=>{const r=l*Math.PI/180;return (1-Math.asinh(Math.tan(r))/Math.PI)/2*N};
 const px=x=>(x/N*360-180)*KX*k+ox,py=y=>-Math.atan(Math.sinh(Math.PI*(1-2*y/N)))*180/Math.PI*KY*k+oy;let s='';
 for(let y=Math.floor(ty(laty(0)));y<=Math.floor(ty(laty(H)));y++)for(let x=Math.floor(tx(lonx(0)));x<=Math.floor(tx(lonx(W)));x++)
  s+=`<image data-t="${z}/${x}/${y}" x="${px(x).toFixed(2)}" y="${py(y).toFixed(2)}" width="${(px(x+1)-px(x)+.3).toFixed(2)}" height="${(py(y+1)-py(y)+.3).toFixed(2)}" preserveAspectRatio="none"/>`;
 return `<g class="osm-t" aria-hidden="true">${s}</g>`}
// Charge le fond des cartes visibles et de la version large, qui sert à l'impression.
// Sans réponse d'OpenStreetMap, la carte garde son fond uni et les noms des communes.
function fonds(){document.querySelectorAll('svg.carte').forEach(v=>{if(!v.closest('.wid')&&!v.getClientRects().length)return;
 v.querySelectorAll('image[data-t]').forEach(i=>{i.addEventListener('load',()=>v.classList.add('osm'),{once:true});i.addEventListener('error',()=>i.remove(),{once:true});
  i.setAttribute('href',`https://tile.openstreetmap.org/${i.dataset.t}.png`);i.removeAttribute('data-t')})})}
addEventListener('resize',fonds);
// Carte en SVG, nette à l'impression : b = cadre en km, W et H en pixels,
// style(commune) = [classe, couleur], noms = communes à nommer, points = [[lat, lon, classe, rayon]].
function carte({b,W,H,style,noms,points=[],titre}){
 const m=18,k=Math.min((W-2*m)/(b[2]-b[0]),(H-2*m)/(b[3]-b[1])),ox=W/2-k*(b[0]+b[2])/2,oy=H/2-k*(b[1]+b[3])/2;
 const X=x=>+(x*KX*k+ox).toFixed(1),Y=y=>+(-y*KY*k+oy).toFixed(1);let fond='',haut='',txt='';const pris=[];
 T.communes.forEach(c=>{const q=cadre([c]);if(q[2]*k+ox<0||q[0]*k+ox>W||q[3]*k+oy<0||q[1]*k+oy>H)return;
  const [cl,co]=style(c),d=anneaux(c.g).map(p=>p.map(r=>'M'+r.map(([x,y])=>X(x)+','+Y(y)).join('L')+'z').join('')).join('');
  const s=`<a href="territoire.html?c=${c.c}" aria-label="${esc(c.n)}"><path class="com ${cl}" d="${d}"${co?` style="fill:${co}"`:''}><title>${esc(c.n)}</title></path></a>`;if(cl)haut+=s;else fond+=s});
 // noms, du plus important au moins important, sans chevauchement ni débordement
 noms.forEach(c=>{const q=cadre([c]),x=(q[0]+q[2])/2*k+ox,y=(q[1]+q[3])/2*k+oy,l=c.n.length*3.3+4;if(x-l<0||x+l>W||y<14||y>H-6||pris.some(p=>Math.abs(p[0]-x)<p[2]+l&&Math.abs(p[1]-y)<14))return;pris.push([x,y,l]);txt+=`<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle">${esc(c.n)}</text>`});
 const pts=points.map(([la,lo,cl,r])=>cl=='pc'?`<rect class="pc" x="${(X(lo)-r).toFixed(1)}" y="${(Y(la)-r).toFixed(1)}" width="${2*r}" height="${2*r}"/>`:`<circle class="${cl}" cx="${X(lo)}" cy="${Y(la)}" r="${r}"/>`).join('');
 return `<svg class="carte" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(titre)}">${tuilesOSM(k,ox,oy,W,H)}${fond}${haut}${pts}<g class="noms">${txt}</g><a class="att" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"><rect x="${W-172}" y="${H-17}" width="172" height="17"/><text x="${W-5}" y="${H-5}" text-anchor="end">© contributeurs OpenStreetMap</text></a></svg>`}
// Fiche découpée en pages, avec l'en-tête répété à l'impression.
function pages(P,titre,sous){return P.map((p,i)=>`<div class="pg"><header><div class="tile"><img src="logo-cdos78.svg" alt=""></div><div>${i?`<div class="h1">${titre}</div>`:`<h1>${titre}</h1>`}<p>${sous}</p></div><u>${i+1}/${P.length}</u></header><main>${p}</main></div>`).join('')}
const edition=()=>'édition de '+new Date().toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
// Périodes de mise en service des équipements, dans l'ordre.
const PER=[['Avant 1945','Avant 1945'],['1945-1964','1945 à 1964'],['1965-1974','1965 à 1974'],['1975-1984','1975 à 1984'],['1985-1994','1985 à 1994'],['1995-2004','1995 à 2004'],['A partir de 2005','Depuis 2005'],['Non renseigné','Date inconnue']];
// Chiffres d'un ensemble de communes
function total(M){const o={p:0,L:0,F:0,K:0,Q:0,A:Array(8).fill(0),f:{}};
 M.forEach(c=>{o.p+=c.p;o.L+=c.L;o.F+=c.F;o.K+=c.K;o.Q+=c.Q;T.ages[c.i].forEach((v,i)=>o.A[i]+=v);
  T.lic[c.i].forEach(([k,f,h])=>{const x=o.f[k]=o.f[k]||[0,0,0];x[0]+=f+h;x[1]+=f});T.clubs[c.i].forEach(([k,v])=>{(o.f[k]=o.f[k]||[0,0,0])[2]+=v})});return o}
// Référencement : chaque fiche a son titre, son résumé et son adresse officielle, sans quoi Google confond
// toutes les fiches d'une même page. Sans argument : ceux de la page elle-même. Les pages qui appellent
// cette fonction n'ont pas de balise canonical dans leur HTML.
const lieu=v=>/^Les /.test(v)?'aux '+v.slice(4):/^Le /.test(v)?'au '+v.slice(3):'à '+v;
// Adresse des pages communes/<nom>/ et sports/<nom>/ : même règle que dans outils/construire-pages.py.
const adressePage=s=>s.replace(/œ/g,'oe').replace(/Œ/g,'Oe').replace(/’/g,"'").normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// « suite » : fin de l'adresse (« ?c=… »), ou adresse entière si elle commence par « / », quand une page
// lisible sans JavaScript présente déjà le même sujet : Google ne garde alors que celle-là.
const TETE=[document.title,document.querySelector('meta[name=description]')?.content||''];
function referencer(suite='',titre=TETE[0],resume=TETE[1]){
 const url='https://atlas-yvelines.cdos78.fr'+(suite[0]=='/'?suite:location.pathname.replace(/^.*\//,'/')+suite),tete=document.head;
 const poser=(sel,nom,attrs,cle,v)=>{let e=tete.querySelector(sel);if(!e){e=document.createElement(nom);Object.entries(attrs).forEach(([k,x])=>e.setAttribute(k,x));tete.append(e)}e.setAttribute(cle,v)};
 document.title=titre;poser('meta[name=description]','meta',{name:'description'},'content',resume);
 poser('link[rel=canonical]','link',{rel:'canonical'},'href',url);
 [['url',url],['title',titre],['description',resume]].forEach(([k,v])=>poser(`meta[property="og:${k}"]`,'meta',{property:'og:'+k},'content',v))}
