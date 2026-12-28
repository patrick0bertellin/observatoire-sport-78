// Ouverture de club.html, fiche.html et comites.html, avant tout choix : textes, carte des communes et liste à côté.
const TEINTES=['#cce3fd','#84b9f3','#338ced','#1b64be','#0e3d7e']; // comme RAMP dans index.html et territoire.html
// o.texte : HTML au-dessus de la carte ; o.apres : HTML au-dessous ; o.titre : titre de la carte
// o.classe(commune) : rang de couleur, ou -1 sans couleur ; o.legende : libellés des couleurs ; o.note : sous la légende
// o.points : points de la carte, facultatifs ; o.legende peut aussi être du HTML tout prêt ; o.actions(commune) : HTML sous la liste
// o.bulle(commune) : texte au survol ; o.liste(commune ou null) : [titre, sous-titre, lignes <li>]
function ouverture(o){
 $('av').textContent='';
 $('out').innerHTML=`<div class="pg acc"><main>${o.texte}<section id="zc"><p class="m">Chargement de la carte…</p></section>${o.apres}</main></div>`;
 return ()=>{const z=$('zc');if(!z)return; // une fiche a été ouverte entre-temps
  const noms=[...T.communes].sort((a,b)=>b.p-a.p),b=cadre(T.communes),par=new Map(T.communes.map(c=>[c.c,c]));
  z.innerHTML=`<h2>${o.titre}</h2><div class="cl"><div><div class="zone">${deux(()=>'')}<div class="zoom"><button type="button" data-z="2" aria-label="Agrandir la carte" title="Agrandir">+</button><button type="button" data-z=".5" aria-label="Réduire la carte" title="Réduire">−</button></div></div>${typeof o.legende=='string'?o.legende:`<p class="leg">${o.legende.map((l,i)=>`<span><i style="background:${TEINTES[i]}"></i>${l}</span>`).join('')}</p>`}<p class="note" style="margin-top:.4em">${o.note}</p></div><div class="pan" aria-live="polite"></div></div>`;
  const pan=z.querySelector('.pan'),de=a=>a.getAttribute('href').split('c=')[1],liens=()=>[...z.querySelectorAll('.carte a:not(.att)')];
  // Vue : agrandissement f et centre (x, y) en km ; « choisie » : commune cliquée ; « viserC » : le prochain + se centre sur elle.
  const MAX=16,vue={f:1,x:(b[0]+b[2])/2,y:(b[1]+b[3])/2},VUES=[['.wid',600,560,40],['.nar',340,370,14]].map(([s,W,H,m])=>({e:z.querySelector(s),W,H,m,k:Math.min((W-36)/(b[2]-b[0]),(H-36)/(b[3]-b[1]))}));
  let choisie=null,viserC=false;
  const marquer=()=>liens().forEach(a=>{const oui=!!choisie&&de(a)==choisie.c;a.firstElementChild.classList.toggle('choisi',oui);
    // la commune choisie passe au-dessus de ses voisines, pour que son contour soit entier
    if(oui)a.parentNode.insertBefore(a,a.parentNode.querySelector('.noms'))});
  // La carte est redessinée à chaque vue : fond net, noms à leur taille, plus de noms quand on agrandit.
  const dessiner=V=>{const {e,W,H,m,k}=V,w=(W-36)/k/vue.f/2,h=(H-36)/k/vue.f/2,osm=e.querySelector('.osm');
   e.innerHTML=carte({b:[vue.x-w,vue.y-h,vue.x+w,vue.y+h],W,H,noms:vue.f>1?noms:noms.slice(0,m),points:(o.points||[]).map(([a,l,c,r])=>[a,l,c,r*(1+Math.log2(vue.f)/4)]),titre:o.titre,style:c=>{const k=o.classe(c);return k<0?['','']:['dans',TEINTES[k]]}});
   const s=e.firstElementChild;if(osm)s.classList.add('osm');s.classList.toggle('grand',vue.f>1);
   e.querySelectorAll('a:not(.att)').forEach(a=>{const t=o.bulle(par.get(de(a)));a.setAttribute('role','button');a.setAttribute('aria-label',t);a.querySelector('title').textContent=t})};
  const visible=()=>VUES.find(V=>V.e.getClientRects().length)||VUES[0];
  const bouger=()=>{vue.x=Math.min(b[2],Math.max(b[0],vue.x));vue.y=Math.min(b[3],Math.max(b[1],vue.y));if(vue.f==1){vue.x=(b[0]+b[2])/2;vue.y=(b[1]+b[3])/2}
   dessiner(visible());marquer();fonds();z.querySelectorAll('[data-z]').forEach(x=>x.disabled=x.dataset.z>1?vue.f>=MAX:vue.f<=1)};
  VUES.forEach(dessiner);z.querySelector('[data-z=".5"]').disabled=true;
  z.querySelector('.zoom').addEventListener('click',e=>{const x=e.target.closest('[data-z]');if(!x)return;
   if(x.dataset.z>1&&viserC){const q=cadre([choisie]);vue.x=(q[0]+q[2])/2;vue.y=(q[1]+q[3])/2;viserC=false}
   vue.f=Math.min(MAX,Math.max(1,vue.f*x.dataset.z));bouger()});
  // Carte agrandie : on la fait glisser à la souris ou au doigt. Le dessin suit, puis il est refait au relâchement.
  const zone=z.querySelector('.zone');let g=null,glisse=false;
  zone.addEventListener('dragstart',e=>e.preventDefault());
  zone.addEventListener('pointerdown',e=>{glisse=false;const s=e.target.closest('.carte');g=s&&vue.f>1&&e.isPrimary&&!e.button&&!e.target.closest('.att')?{s,V:visible(),x:e.clientX,y:e.clientY,dx:0,dy:0}:null});
  zone.addEventListener('pointermove',e=>{if(!g||!e.isPrimary)return;const r=g.V.W/g.s.getBoundingClientRect().width;g.dx=(e.clientX-g.x)*r;g.dy=(e.clientY-g.y)*r;
   if(!glisse){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;glisse=true;zone.setPointerCapture(e.pointerId)}
   g.s.setAttribute('viewBox',`${-g.dx} ${-g.dy} ${g.V.W} ${g.V.H}`)});
  const lacher=e=>{if(!g||!e.isPrimary)return;const {V,dx,dy}=g;g=null;if(!glisse)return;vue.x-=dx/V.k/vue.f;vue.y-=dy/V.k/vue.f;viserC=false;bouger()};
  zone.addEventListener('pointerup',lacher);zone.addEventListener('pointercancel',lacher);
  zone.addEventListener('click',e=>{if(glisse){glisse=false;e.preventDefault();e.stopPropagation()}},true);
  const montrer=c=>{const [t,s,l]=o.liste(c);pan.innerHTML=`<h3>${t}</h3><p>${s}</p>${l?`<ul>${l}</ul>`:''}${c?`${o.actions?o.actions(c):`<p><a href="territoire.html?c=${c.c}">Fiche de la commune</a></p>`}<button type="button" class="ret">Revenir à la liste générale</button>`:''}`;
   choisie=c;viserC=!!c;marquer()};
  const choix=(e,a)=>{e.preventDefault();montrer(par.get(de(a)));a.focus({preventScroll:true});if(innerWidth<=700)pan.scrollIntoView({behavior:'smooth',block:'start'})};
  const viser=e=>e.target.closest('.carte a:not(.att)');
  z.addEventListener('click',e=>{const a=viser(e);if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)choix(e,a);
   if(e.target.closest('.ret'))montrer(null);
   // une ligne « sport » remplit la recherche, qui s'ouvre ; sans stopPropagation, la page la refermerait aussitôt
   const s=e.target.closest('[data-q]');if(s){e.stopPropagation();scrollTo(0,0);$('q').value=s.dataset.q;$('q').focus()}});
  z.addEventListener('keydown',e=>{const a=viser(e);if(a&&e.key==' ')choix(e,a)});
  montrer(null);fonds()}}
const sansCarte=e=>{console.error(e);const z=$('zc');if(z)z.innerHTML='<p>La carte n’a pas pu être chargée. La recherche ci-dessus reste utilisable.</p>'};
