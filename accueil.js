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
  const noms=[...T.communes].sort((a,b)=>b.p-a.p).slice(0,40),b=cadre(T.communes);
  z.innerHTML=`<h2>${o.titre}</h2><div class="cl"><div>${deux(w=>carte({b,W:w>400?600:340,H:w>400?560:370,noms:w>400?noms:noms.slice(0,14),titre:o.titre,points:o.points||[],style:c=>{const k=o.classe(c);return k<0?['','']:['dans',TEINTES[k]]}}))}${typeof o.legende=='string'?o.legende:`<p class="leg">${o.legende.map((l,i)=>`<span><i style="background:${TEINTES[i]}"></i>${l}</span>`).join('')}</p>`}<p class="note" style="margin-top:.4em">${o.note}</p></div><div class="pan" aria-live="polite"></div></div>`;
  const pan=z.querySelector('.pan'),liens=[...z.querySelectorAll('.carte a:not(.att)')],de=a=>a.getAttribute('href').split('c=')[1];
  const par=new Map(T.communes.map(c=>[c.c,c]));
  liens.forEach(a=>{const t=o.bulle(par.get(de(a)));a.setAttribute('role','button');a.setAttribute('aria-label',t);a.querySelector('title').textContent=t});
  const montrer=c=>{const [t,s,l]=o.liste(c);pan.innerHTML=`<h3>${t}</h3><p>${s}</p>${l?`<ul>${l}</ul>`:''}${c?`${o.actions?o.actions(c):`<p><a href="territoire.html?c=${c.c}">Fiche de la commune</a></p>`}<button type="button" class="ret">Revenir à la liste générale</button>`:''}`;
   liens.forEach(a=>{const oui=!!c&&de(a)==c.c;a.firstElementChild.classList.toggle('choisi',oui);
    // la commune choisie passe au-dessus de ses voisines, pour que son contour soit entier
    if(oui)a.parentNode.insertBefore(a,a.parentNode.querySelector('.noms'))})};
  const choix=(e,a)=>{e.preventDefault();montrer(par.get(de(a)));a.focus({preventScroll:true});if(innerWidth<=700)pan.scrollIntoView({behavior:'smooth',block:'start'})};
  const viser=e=>e.target.closest('.carte a:not(.att)');
  z.addEventListener('click',e=>{const a=viser(e);if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)choix(e,a);
   if(e.target.closest('.ret'))montrer(null);
   // une ligne « sport » remplit la recherche, qui s'ouvre ; sans stopPropagation, la page la refermerait aussitôt
   const s=e.target.closest('[data-q]');if(s){e.stopPropagation();scrollTo(0,0);$('q').value=s.dataset.q;$('q').focus()}});
  z.addEventListener('keydown',e=>{const a=viser(e);if(a&&e.key==' ')choix(e,a)});
  montrer(null);fonds()}}
const sansCarte=e=>{console.error(e);const z=$('zc');if(z)z.innerHTML='<p>La carte n’a pas pu être chargée. La recherche ci-dessus reste utilisable.</p>'};
