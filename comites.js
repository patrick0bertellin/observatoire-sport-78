// Outils pour les comités (comites.html) : communes sans club, dossier gymnases, comparaison.
const pc=x=>n(x*100)+' %',R=1e4,tx=x=>x?n1(x):'0',ici=o=>esc(propre(o.n));
const SANS=['#efb3c7','#d9668d','#8f1d45'],AVEC='#a9c8ea'; // communes sans club, selon les licences ; avec club
let C,Y; // comites.json ; total du département

const membres=ter=>ter.t=='c'?[T.communes[ter.i]]:T.epci[ter.i].m.map(i=>T.communes[i]);
const objet=ter=>(ter.t=='c'?T.communes:T.epci)[ter.i];
const licences=(S,codes)=>sum(Object.entries(S.f).map(([k,x])=>codes.includes(+T.F[k][0])?x[0]:0));
const suite=(L,m,f)=>L.slice(0,m).map(f).join(', ')+(L.length>m?` et ${pl(L.length-m,'autre','autres')}`:'');
const tableau=(H,L,m,quoi,cl='e')=>tab(cl,H,L.slice(0,m))+(L.length>m?`<details><summary>Afficher les ${n(L.length-m)} autres ${quoi}</summary>${tab(cl,H,L.slice(m))}</details>`:'');
const legende=L=>`<p class="leg">${L.map(([c,t,r])=>`<span><i style="background:${c}${r?';border-radius:50%':''}"></i>${t}</span>`).join('')}</p>`;
const SOURCE='INJEP – MEDES, licences et clubs par commune, 2023',POPUL='population municipale (Insee) et intercommunalités au 1<sup>er</sup> janvier 2026',DES='recensement des équipements sportifs (Data ES), décembre 2026',OSM='Fond de carte : © contributeurs OpenStreetMap.',FIN='Document de travail du CDOS 78.';

/* 1. Communes sans club, par fédération */
const HORS=c=>D.f[c].g=='Scolaire'||!D.f[c].l.length||!D.f[c].c.length;
function sansClub(c){
 const f=D.f[c],K=new Map(f.c),Q=new Map(f.q?f.q.k:[]),A={},pro=C.pro[c]||{};
 Object.entries(pro).forEach(([i,v])=>K.set(+i,(K.get(+i)||0)+v));
 (f.cs||[]).forEach(i=>{const k=D.cl[i][1];A[k]=(A[k]||0)+1});
 const av=[...K.keys()],nom=esc(f.n),tout=sum(f.l.map(x=>x[1]+x[2])),fiche=lienF([c,f.n]);
 const L=f.l.filter(x=>!K.has(x[0])&&x[1]+x[2]).map(([i,a,b])=>{const o=T.communes[i],p=av.map(j=>[j,dist(o.ctr,T.communes[j].ctr)]).sort((x,y)=>x[1]-y[1])[0];return{o,i,v:a+b,j:p[0],d:p[1],q:Q.get(i)||0,a:A[i]||0}}).sort((x,y)=>y.v-x.v||y.o.p-x.o.p);
 const S=sum(L.map(x=>x.v)),V=new Map(L.map(x=>[x.i,x.v])),cl=v=>v<10?0:v<30?1:2;
 const p1=tuiles([[n(K.size),K.size>1?'communes avec un club':'commune avec un club',`sur ${T.communes.length} dans les Yvelines`],[n(L.length),'communes sans club','où habitent des licenciés'],[n(S),'licences concernées',`${pc(S/tout)} des ${n(tout)} licences localisées`],[L.length?n(sum(L.map(x=>x.d*x.v))/S,1)+' km':'–','jusqu’au club le plus proche','en moyenne par licence, entre centres de communes']]);
 const carteC=`<section><h2>Où sont les clubs, où sont les licenciés, en 2023</h2>${deux(W=>carte({b:cadre(T.communes),W,H:W>400?560:390,style:o=>K.has(o.i)?['dans',AVEC]:V.has(o.i)?['dans',SANS[cl(V.get(o.i))]]:['',''],noms:(W>400?L.slice(0,16):L.slice(0,5)).map(x=>x.o),titre:`Carte des communes avec et sans club, ${f.n}`}))}${legende([[AVEC,'au moins un club'],[SANS[0],'sans club, moins de 10 licences'],[SANS[1],'10 à 29 licences'],[SANS[2],'30 licences ou plus']])}<p class="note" style="margin-top:.4em">Communes sans couleur : ni club, ni licence recensés. Les noms sont ceux des communes sans club qui comptent le plus de licences.</p></section>`;
 const N=[];
 if(L.length)N.push(['Le plus de licences sans club sur place :',suite(L,5,x=>`${esc(x.o.n)} (${n(x.v)})`).replace(/ et [^,]*$/,'')+'.']);
 const loin=L.filter(x=>x.v>=10&&x.d>5).sort((x,y)=>y.d-x.d);
 if(loin.length)N.push([`${pl(loin.length,'commune','communes')} d’au moins 10 licences à plus de 5 km d’un club :`,suite(loin,4,x=>`${esc(x.o.n)} (${km(x.d)})`)+'.']);
 const eq=L.filter(x=>x.q&&x.v>=10);
 if(eq.length)N.push([`${pl(eq.length,'commune','communes')} d’au moins 10 licences sans club, avec un équipement de la discipline :`,suite(eq,4,x=>`${esc(x.o.n)} (${n(x.v)} licences)`)+'.']);
 const an=L.filter(x=>x.a);
 if(an.length)N.push(['Un club dans l’annuaire du CNOSF, mais pas dans le recensement 2023 :',suite(an,5,x=>esc(x.o.n))+'.']);
 if(!L.length)N.push(['Aucune commune','n’a de licenciés sans club sur place.']);
 const ep=T.epci.map(e=>{const M=L.filter(x=>x.o.e==T.epci.indexOf(e));return [lienE(e)+(e.part?'*':''),n(e.m.length),n(e.m.filter(i=>K.has(i)).length),n(M.length),`<b>${n(sum(M.map(x=>x.v)))}</b>`]});
 const p2=puces('Ce que les chiffres font ressortir',N)+`<section><h2>Par intercommunalité</h2>${tab('e',['Intercommunalité','Communes','Avec un club','Sans club, avec licences','Licences concernées'],ep)}<p class="note" style="margin-top:.5em">* Communes des Yvelines seulement.</p></section>`;
 const H=['Commune sans club','Licences','Pour<br>1&nbsp;000 hab.','Club le plus proche',...(f.q?['Équipe­ments']:[]),...(f.cs?['Annuaire']:[])];
 const lg=L.map(x=>[lienT(x.o),`<b>${n(x.v)}</b>`,n1(x.v/x.o.p*1000),`${esc(T.communes[x.j].n)}, ${n(x.d,1)}&nbsp;km`,...(f.q?[n(x.q)]:[]),...(f.cs?[n(x.a)]:[])]);
 const p3=`<h2 class="big">Les communes sans club</h2>${lg.length?`<section>${tableau(H,lg,25,'communes')}</section>`:''}<p class="note"><b>Lecture :</b> distance à vol d’oiseau entre les centres des communes. Un club est compté à l’adresse de son siège : il peut avoir ses séances ailleurs, y compris dans une commune indiquée ici sans club.${f.q?` Équipements : ${esc(f.q.n[0].toLowerCase()+f.q.n.slice(1))} recensés dans la commune.`:''}${f.cs?' Annuaire : clubs de la discipline inscrits à l’annuaire du CNOSF, classé par discipline et non par fédération.':''}${Object.keys(pro).length?` Les établissements professionnels affiliés (${n(sum(Object.values(pro)))}) sont comptés avec les clubs.`:''} Les clubs et licences sans adresse précise ne figurent pas dans le fichier par commune. <b>Sources :</b> ${SOURCE}${f.cs?' ; annuaire « Mon club près de chez moi » du CNOSF':''}${f.q?` ; ${DES}`:''} ; ${POPUL}. ${OSM} ${FIN}</p>`;
 return pages([p1+carteC,p2,p3],`${nom} : communes sans club`,`Fiche complète : ${fiche}, ${edition()}`)}

/* 2. Dossier gymnases, par intercommunalité */
const CLASSES=[['avant 1985, sans travaux connus','#cc3366','pc'],['avant 1985, avec travaux connus','#f2a600','pv'],['depuis 1985','#00509f','pe'],['date inconnue','#8a93a3','pn']];
const annee=e=>C.eq[e[13]]||['',''],vieux=e=>ANCIEN.has(T.per[e[9]]),classe=e=>vieux(e)?(annee(e)[1]?1:0):T.per[e[9]]=='Non renseigné'?3:2;
const periode=p=>(PER.find(x=>x[0]==p)||[0,p])[1];
function gymnases(i){
 const o=T.epci[i],M=o.m.map(j=>T.communes[j]),set=new Set(o.m),S=total(M),nom=ici(o),FA=C.fam.map(([x,t,c])=>({n:x,c,t:new Set(t.map(z=>T.typ.indexOf(z)))}));
 const G=FA[0],tous=T.eq.filter(e=>G.t.has(e[3])),g=tous.filter(e=>set.has(e[4])),nb=g.length,cp=L=>[0,1,2,3].map(k=>L.filter(e=>classe(e)==k).length),k=cp(g),ky=cp(tous),l=licences(S,G.c),ly=licences(Y,G.c),old=k[0]+k[1],oy=(ky[0]+ky[1])/tous.length;
 const par=T.epci.map(e=>{const s=new Set(e.m),q=tous.filter(x=>s.has(x[4])).length;return{e,q,r:q?licences(total(e.m.map(j=>T.communes[j])),G.c)/q:0}}),rap=nb?l/nb:0;
 const p1=tuiles([[n(nb),nb>1?'gymnases recensés':'gymnase recensé',`1 pour ${nb?n(S.p/nb):'–'} habitants<br>Yvelines : 1 pour ${n(Y.p/tous.length)}`],[nb?pc(old/nb):'–',old>1?'datent d’avant 1985':'date d’avant 1985',`${n(old)} sur ${n(nb)}<br>Yvelines : ${pc(oy)}`],[n(k[0]),'d’avant 1985 sans travaux connus','d’après le recensement'],[nb?n(rap):'–','licences par gymnase',`basket, hand, volley, badminton<br>Yvelines : ${n(ly/tous.length)}`]]);
 const p1c=`<section><h2>Les gymnases, selon leur âge</h2>${deux(W=>carte({b:cadre(M),W,H:W>400?400:290,style:c=>set.has(c.i)?['ici','']:['',''],noms:[...M].sort((a,b)=>b.p-a.p),points:[...g].sort((a,b)=>classe(b)-classe(a)).map(e=>[e[0],e[1],CLASSES[classe(e)][2],4.6]),titre:`Carte des gymnases, ${propre(o.n)}`}))}${legende(CLASSES.map(([t,c,x],j)=>[c,`${t} (${n(k[j])})`,x!='pc']).filter((x,j)=>k[j]))}</section>`;
 const N=[];
 if(nb){N.push([`${n(old)} ${old>1?'gymnases':'gymnase'} sur ${n(nb)}`,`${old>1?'datent':'date'} d’avant 1985, soit ${pc(old/nb)}, contre ${pc(oy)} dans les Yvelines.${k[3]?` La date est inconnue pour ${n(k[3])}.`:''}`]);
  if(old)N.push(k[0]?[`${n(k[0])} d’entre eux`,`${k[0]>1?'n’ont':'n’a'} pas de travaux connus dans le recensement national.`]:['Tous ces gymnases anciens','ont des travaux déclarés dans le recensement national.']);
  const r=par.filter(x=>x.r>rap+1e-9).length+1;N.push([`${n(rap)} licences par gymnase,`,`contre ${n(ly/tous.length)} dans les Yvelines, pour le basket, le handball, le volley et le badminton : ${rg(r)} rang sur ${par.filter(x=>x.q).length} intercommunalités, du plus grand au plus petit nombre.`])}
 const cs=M.map(c=>{const q=g.filter(e=>e[4]==c.i),v=licences(total([c]),G.c);return{c,q:q.length,v,a:q.filter(vieux).length,s:q.filter(e=>classe(e)==0).length}}).filter(x=>x.q||x.v).sort((a,b)=>b.v-a.v);
 const sg=cs.filter(x=>!x.q&&x.v>=20);if(sg.length)N.push([`${pl(sg.length,'commune','communes')} d’au moins 20 licences dans ces quatre sports, sans gymnase recensé :`,suite(sg,5,x=>`${esc(x.c.n)} (${n(x.v)})`)+'.']);
 if(!nb)N.push(['Aucun gymnase','n’est recensé dans cette intercommunalité.']);
 const pe=PER.map(([x,t])=>[t,g.filter(e=>T.per[e[9]]==x).length]).filter(x=>x[1]),pr={};g.forEach(e=>pr[T.prop[e[7]]]=(pr[T.prop[e[7]]]||0)+1);
 const p2=puces('Ce que les chiffres font ressortir',N)+(nb?`<div class="two"><section><h2>Mise en service</h2>${barres(pe,n,'',1)}</section><section><h2>Propriétaires</h2>${barres(Object.entries(pr).map(([x,v])=>[esc(x.replace('Etablissement','Établissement').replace('Etat','État')),v]).slice(0,7),n)}</section></div>`:'')
  +`<section><h2>Licences par gymnase, par intercommunalité</h2>${barres([...par.filter(x=>x.q).map(x=>[esc(court(x.e.n))+(x.e.part?'*':''),x.r]),['Yvelines',ly/tous.length]],n,esc(court(o.n))+(o.part?'*':''))}<p class="note" style="margin-top:.5em">Licences 2023 de basket, handball, volley et badminton des habitants. * Communes des Yvelines seulement.</p></section>`;
 const p3=`<h2 class="big">Commune par commune</h2><section>${tableau(['Commune','Licences des 4 sports','Gymnases','Licences par gymnase','Avant 1985','Dont sans travaux connus'],cs.map(x=>[lienT(x.c),n(x.v),`<b>${n(x.q)}</b>`,x.q?n(x.v/x.q):'–',n(x.a),n(x.s)]),25,'communes')}</section>`;
 const fm=FA.map(F=>{const q=T.eq.filter(e=>F.t.has(e[3])),z=q.filter(e=>set.has(e[4])),a=licences(S,F.c),b=licences(Y,F.c);return [esc(F.n),`<b>${n(z.length)}</b>`,z.length?pc(z.filter(vieux).length/z.length):'–',n(a),z.length?n(a/z.length):'–',n(b/q.length)]});
 const p4=`<h2 class="big">Toutes les familles d’équipements</h2><section>${tab('e',['Famille','Nombre','Avant 1985','Licences 2023','Licences par équipement','Moyenne Yvelines'],fm)}<p class="note" style="margin-top:.5em">Licences des habitants dans les fédérations correspondantes : ${FA.map(F=>`${esc(F.n[0].toLowerCase()+F.n.slice(1))} (${F.c.map(c=>esc((D.f[c]||{}).n||'').toLowerCase()).filter(Boolean).join(', ')})`).join(' ; ')}.</p></section>`;
 const li=[...g].sort((a,b)=>T.communes[a[4]].n.localeCompare(T.communes[b[4]].n,'fr')||a[5].localeCompare(b[5],'fr'));
 const p5=`<p class="note"><b>Lecture :</b> « gymnase » désigne une salle multisports du recensement ; un même lieu peut en compter plusieurs. Les équipements sont déclarés par leurs propriétaires : une salle ou des travaux peuvent manquer, et l’absence de travaux connus ne prouve pas qu’il n’y en a pas eu. Les licences sont celles des habitants, qui peuvent jouer dans une autre commune ; l’usage scolaire et les autres sports ne sont pas comptés.${o.part?' Cette intercommunalité s’étend sur un autre département : seules ses communes des Yvelines sont comptées.':''} <b>Sources :</b> ${DES} ; ${SOURCE} ; ${POPUL}. ${OSM} ${FIN}</p>`
  +(nb?`<div class="ann pli"><h2 class="big">Liste des gymnases</h2><details${nb<=25?' open':''}><summary>Afficher ${nb>1?`les ${n(nb)} gymnases`:'le gymnase'}</summary>${tab('',['Commune','Lieu','Mise en service','Derniers travaux connus','Propriétaire'],li.map(e=>{const [a,t]=annee(e);return [esc(T.communes[e[4]].n),esc(e[5]),esc(a||periode(T.per[e[9]])),t?esc(periode(t)):'–',esc(T.prop[e[7]].replace('Etablissement','Établissement').replace('Etat','État'))]}))}</details></div>`:'');
 return pages([p1+p1c,p2,p3,p4+p5],`${nom} : dossier gymnases`,`Fiche complète : ${lienE(o)}, ${edition()}`)}

/* 3. Comparaison de deux territoires */
function comparer(ta,tb){
 const Z=[ta,tb].map(t=>{const o=objet(t),M=membres(t),S=total(M),s=new Set(M.map(c=>c.i)),q=T.eq.filter(e=>s.has(e[4]));return{t,o,S,q,nom:ici(o),bref:t.t=='c'?esc(o.n):esc(court(o.n))}}),[A,B]=Z;
 const lien=z=>z.t.t=='c'?lienT(z.o):lienE(z.o),coul=['var(--blue)','var(--acc)','var(--ref)'],yq=T.eq;
 const jeu=x=>{const t=sum(x.A)-x.A[7];return t?(x.A[0]+x.A[1])/t:0},av=q=>q.length?q.filter(vieux).length/q.length:0;
 const X=[[A.bref,A.S,A.q],[B.bref,B.S,B.q],['Yvelines',Y,yq]];
 const li=(t,f)=>[t,...X.map(x=>f(x[1],x[2]))];
 const cle=`<p class="key" style="margin-bottom:1.2em">${X.map(([t],i)=>`<i style="background:${coul[i]}"></i>${t}`).join(' ')}</p>`;
 const p1=`<section><h2>En un coup d’œil</h2>${tab('e',['',`<b>${lien(A)}</b>`,`<b>${lien(B)}</b>`,'Yvelines'],[
  li('Habitants',s=>n(s.p)),li('Licences en 2023',s=>`<b>${n(s.L)}</b>`),li('Licences pour 100 habitants',s=>`<b>${n1(s.L/s.p*100)}</b>`),li('Part des licences féminines',s=>s.L?pc(s.F/s.L):'–'),li('Licenciés de moins de 20 ans',s=>s.L?pc(jeu(s)):'–'),li('Clubs affiliés en 2023',s=>n(s.K)),li('Clubs pour 10 000 habitants',s=>n1(s.K/s.p*R)),li('Équipements sportifs',s=>n(s.Q)),li('Équipements pour 10 000 habitants',s=>n1(s.Q/s.p*R)),li('Équipements d’avant 1985',(s,q)=>q.length?pc(av(q)):'–')])}</section>`;
 const N=[],petit=Z.filter(z=>z.S.L<100);
 petit.forEach(z=>N.push([`De petits effectifs : ${z.nom}.`,`Avec ${pl(z.S.L,'licence','licences')}, les pourcentages sont fragiles.`]));
 const dit=(t,f,g)=>N.push([t+' :',X.map(x=>`${x[0]} ${g(f(x[1],x[2]))}`).join(', ')+'.']);
 dit('Licences pour 100 habitants',s=>s.L/s.p*100,n1);
 // écart le plus marqué : licences observées face au taux de l'autre territoire
 const taux=(z,k)=>(z.S.f[k]||[0])[0]/z.S.p;
 if(!petit.length)[[A,B],[B,A]].forEach(([u,v])=>{const e=T.F.map((x,k)=>({x,a:(u.S.f[k]||[0])[0],r:taux(u,k),w:taux(v,k)})).filter(e=>e.x[2]!='Scolaire'&&e.a>=30&&e.r>e.w*1.3).sort((p,q)=>(q.r-q.w)-(p.r-p.w)).slice(0,3);
  if(e.length)N.push([`${u.nom}, fédérations plus présentes :`,e.map(y=>`${esc(y.x[1])} (${n1(y.r*1000)} licences pour 1 000 habitants, contre ${n1(y.w*1000)})`).join(', ')+'.'])});
 const seul=(u,v)=>T.F.filter((x,k)=>x[2]!='Scolaire'&&(u.S.f[k]||[0,0,0])[2]&&!(v.S.f[k]||[0,0,0])[2]).length;
 N.push(['Fédérations avec un club d’un seul côté :',`${A.nom} ${n(seul(A,B))}, ${B.nom} ${n(seul(B,A))}, hors sport scolaire.`]);
 const br=(t,f,g)=>{const v=X.map(x=>f(x[1],x[2])),m=Math.max(...v)||1;return `<section><h2>${t}</h2>${X.map(([l],i)=>`<div class="r"><span>${l}</span><i><b style="width:${v[i]/m*100}%;background:${coul[i]}"></b></i><em>${g(v[i])}</em></div>`).join('')}</section>`};
 const p2=`<h2 class="big">Rapporté à la population</h2><div class="two">${br('Licences pour 100 habitants',s=>s.L/s.p*100,n1)}${br('Part des licences féminines',s=>s.L?s.F/s.L:0,pc)}${br('Clubs pour 10 000 habitants',s=>s.K/s.p*R,n1)}${br('Équipements pour 10 000 hab.',s=>s.Q/s.p*R,n1)}</div>`
  +(petit.length?'':(()=>{const P=X.map(x=>{const t=sum(x[1].A)-x[1].A[7];return x[1].A.slice(0,7).map(v=>v/t)}),m=Math.max(...P.flat());return `<section><h2>Répartition des licences selon l’âge, en 2023</h2>${cle}${T.ageLab.slice(0,7).map((l,i)=>`<div class="g" style="margin-bottom:.7em"><span>${l=='70 et +'?'70 ans et plus':l.replace('-',' à ')+' ans'}</span><div>${P.map((p,j)=>`<i><b style="width:${p[i]/m*78}%;background:${coul[j]}"></b><em>${pc(p[i])}</em></i>`).join('')}</div></div>`).join('')}</section>`})());
 const F=T.F.map((x,k)=>({x,k,a:(A.S.f[k]||[0,0,0]),b:(B.S.f[k]||[0,0,0])})).filter(e=>e.a[0]+e.b[0]).sort((p,q)=>q.a[0]/A.S.p+q.b[0]/B.S.p-p.a[0]/A.S.p-p.b[0]/B.S.p);
 const p3=`<h2 class="big">Les fédérations</h2><section>${tableau(['Fédération',`${A.bref}<br>licences`,'pour<br>1&nbsp;000 hab.',`${B.bref}<br>licences`,'pour<br>1&nbsp;000 hab.','Yvelines, pour 1&nbsp;000 hab.','Clubs'],F.map(e=>[lienF(e.x),`<b>${n(e.a[0])}</b>`,tx(e.a[0]/A.S.p*1000),`<b>${n(e.b[0])}</b>`,tx(e.b[0]/B.S.p*1000),tx((Y.f[e.k]||[0])[0]/Y.p*1000),`${n(e.a[2])} / ${n(e.b[2])}`]),25,'fédérations')}<p class="note" style="margin-top:.5em">Classées selon les licences pour 1 000 habitants dans les deux territoires. Clubs : ${A.nom} / ${B.nom}, sans les établissements professionnels, nombreux en équitation.</p></section>`;
 const fm=C.fam.map(([x,t])=>{const s=new Set(t.map(z=>T.typ.indexOf(z))),f=X.map(z=>z[2].filter(e=>s.has(e[3])).length);return [esc(x),`<b>${n(f[0])}</b>`,tx(f[0]/A.S.p*R),`<b>${n(f[1])}</b>`,tx(f[1]/B.S.p*R),tx(f[2]/Y.p*R)]});
 const part=Z.filter(z=>z.t.t=='e'&&z.o.part).map(z=>z.nom);
 const p4=`<h2 class="big">Les équipements</h2><section>${tab('e',['Famille',`${A.bref}<br>nombre`,'pour<br>10&nbsp;000 hab.',`${B.bref}<br>nombre`,'pour<br>10&nbsp;000 hab.','Yvelines, pour 10&nbsp;000 hab.'],fm)}</section><p class="note"><b>Lecture :</b> les licences sont celles des habitants, qui peuvent pratiquer dans un club d’une autre commune. Les taux rapportent les licences de 2023 à la population du référentiel 2026. Les équipements sont déclarés par leurs propriétaires : une salle ou des travaux peuvent manquer.${part.length?` ${part.join(' et ')} : communes des Yvelines seulement.`:''} <b>Sources :</b> ${SOURCE} ; ${DES} ; ${POPUL}. ${FIN}</p>`;
 return pages([p1+puces('Ce que les chiffres font ressortir',N),p2,p3,p4],`${A.nom} et ${B.nom}`,`Comparaison de deux territoires, ${edition()}`)}

/* Ouverture de chaque outil : texte, carte et liste (accueil.js). */
const usages=(t,L,note)=>`<section class="a"><h2>${t}</h2><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>${note?`<p style="margin:.8em 0 0"><b>À savoir :</b> ${note}</p>`:''}</section>`;
const ligne=(h,t,s,v)=>`<li><a href="${h}"><span>${t}${s?`<small>${s}</small>`:''}</span><em>${v}</em></a></li>`;
let sansClubs; // par fédération : communes qui ont un club (K), licences ailleurs (S)
function accueilClubs(){
 sansClubs=sansClubs||Object.keys(D.f).filter(c=>!HORS(c)).map(c=>{const f=D.f[c],K=new Set([...f.c.map(x=>x[0]),...Object.keys(C.pro[c]||{}).map(Number)]),V=new Map(f.l.filter(x=>!K.has(x[0])).map(x=>[x[0],x[1]+x[2]]));return{c,n:f.n,K,V,S:sum([...V.values()])}});
 const N=T.communes.map(c=>sansClubs.filter(x=>x.K.has(c.i)).length),B=[2,5,10,20],haut=L=>L.filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([x,v])=>ligne('?o=clubs&f='+x.c,esc(x.n),'',n(v))).join('');
 return{texte:'<p class="lead">Où habitent les licenciés d’une fédération, et où n’ont-ils pas de club sur place ? La fiche montre ces communes, la distance jusqu’au club le plus proche et les équipements de la discipline.</p><p>Tapez ci-dessus un sport ou le nom d’une fédération, par exemple «\u00a0judo\u00a0» ou «\u00a0escalade\u00a0». Vous pouvez aussi partir de la carte.</p>',
  titre:'Combien de fédérations ont un club dans chaque commune ?',legende:['1 ou 2 fédérations','3 à 5','6 à 10','11 à 20','plus de 20'],classe:c=>N[c.i]?B.filter(x=>N[c.i]>x).length:-1,
  note:`Clubs et établissements professionnels affiliés en 2023, hors sport scolaire. Cliquez sur une commune pour voir les sports qui y ont des licenciés, mais pas de club. ${n(N.filter(x=>!x).length)} communes n’ont aucun club recensé\u00a0: elles restent sans couleur.`,
  bulle:c=>`${c.n} : ${N[c.i]?pl(N[c.i],'fédération avec un club','fédérations avec un club'):'aucun club recensé'}`,
  liste:c=>{if(!c)return ['Le plus de licences sans club sur place','Licences 2023 des habitants de communes où la fédération n’a pas de club. Cliquez pour ouvrir la fiche.',haut(sansClubs.map(x=>[x,x.S]))];
   const l=haut(sansClubs.map(x=>[x,x.V.get(c.i)||0]));return [esc(c.n),l?'Fédérations sans club dans la commune qui y comptent le plus de licences en 2023.':'Aucune licence recensée dans une fédération sans club sur place.',l]},
  apres:usages('À quoi sert cette fiche ?',['Repérer les communes où proposer un nouveau club, une section ou des séances.','Préparer un échange avec une commune, chiffres à l’appui.'],'un club est compté à l’adresse de son siège. Il peut avoir ses séances dans une commune indiquée sans club.')}}
function accueilGymnases(){
 const ty=T.typ.indexOf(C.fam[0][1][0]),g=T.eq.filter(e=>e[3]==ty),k=[0,1,2,3].map(j=>g.filter(e=>classe(e)==j).length),de=c=>g.filter(e=>e[4]==c.i);
 return{texte:'<p class="lead">Quel âge ont les gymnases d’une intercommunalité, et combien de licenciés se les partagent ? La fiche rassemble leur date de mise en service, les travaux connus et le nombre de licences par gymnase, puis les autres familles d’équipements.</p><p>Tapez ci-dessus le nom d’une intercommunalité ou d’une de ses communes, par exemple «\u00a0rambouillet\u00a0». Vous pouvez aussi partir de la carte.</p>',
  titre:`Les ${n(g.length)} gymnases des Yvelines, selon leur âge`,legende:legende(CLASSES.map(([t,c],j)=>[c,`${t} (${n(k[j])})`,1])),classe:()=>-1,
  points:[...g].sort((a,b)=>classe(b)-classe(a)).map(e=>[e[0],e[1],CLASSES[classe(e)][2]=='pc'?'pc ':CLASSES[classe(e)][2],3.6]),
  note:'Un point par salle multisports recensée. Cliquez sur une commune pour voir ses gymnases. «\u00a0Sans travaux connus\u00a0» ne veut pas dire «\u00a0jamais rénové\u00a0»\u00a0: des travaux ont pu ne pas être déclarés.',
  bulle:c=>`${c.n} : ${pl(de(c).length,'gymnase','gymnases')}`,
  liste:c=>{if(!c)return ['Les intercommunalités','Nombre de gymnases, dans les communes des Yvelines seulement. Cliquez pour ouvrir le dossier.',T.epci.map(e=>{const s=new Set(e.m);return[e,g.filter(x=>s.has(x[4]))]}).sort((a,b)=>b[1].length-a[1].length).map(([e,q])=>ligne('?o=gymnases&e=e'+e.c,esc(court(e.n)),q.length?`${n(q.filter(vieux).length)} d’avant 1985`:'',n(q.length))).join('')];
   const L=de(c).sort((a,b)=>a[5].localeCompare(b[5],'fr'));return [esc(c.n),L.length?`${pl(L.length,'gymnase recensé','gymnases recensés')}, avec la date de mise en service.`:'Aucun gymnase recensé dans cette commune.',L.map(e=>{const [a,t]=annee(e);return `<li><div class="fixe"><span>${esc(e[5])}${t?`<small>Travaux : ${esc(periode(t).toLowerCase())}</small>`:''}</span><em>${esc(a||periode(T.per[e[9]]))}</em></div></li>`}).join('')]},
  actions:c=>{const e=T.epci[c.e];return `<p style="margin-top:.8em"><a href="?o=gymnases&e=e${e.c}">Dossier gymnases : ${esc(court(e.n))}</a></p>`},
  apres:usages('À quoi sert ce dossier ?',['Préparer un rendez-vous avec une intercommunalité ou une commune sur les créneaux et les salles.','Repérer les gymnases anciens, et ceux dont il faut vérifier l’état sur place.','Comparer la situation d’une intercommunalité à celle du reste du département.'])}}
function accueilComparer(){
 const t=c=>c.Q/c.p*R,v=T.communes.map(t).sort((a,b)=>a-b),b=[.2,.4,.6,.8].map(q=>v[Math.floor(q*(v.length-1))]),pris=trouve(choix.a||choix.b),deja=pris&&esc(propre(objet(pris).n)),P=[...T.communes].sort((x,y)=>y.p-x.p).slice(1,19); // sans Versailles, bien plus peuplée que les autres
 return{texte:`<p class="lead">Comment se situe une commune ou une intercommunalité face à une autre ? La fiche met côte à côte les licences, les clubs, les âges et les équipements, avec la moyenne des Yvelines comme repère.</p><p>${deja?`<b>Déjà choisi : ${deja}.</b> Choisissez l’autre territoire, ci-dessus ou sur la carte.`:'Tapez ci-dessus le nom de deux territoires, par exemple «\u00a0poissy\u00a0» et «\u00a0plaisir\u00a0», ou choisissez-les sur la carte.'}</p>`,
  titre:'Les équipements sportifs, rapportés à la population',legende:b.map((x,i)=>i?`${n(b[i-1])} à ${n(x)}`:`jusqu’à ${n(x)}`).concat(`plus de ${n(b[3])}`),classe:c=>c.Q?b.filter(x=>t(c)>x).length:-1,
  note:'Équipements recensés pour 10 000 habitants, en décembre 2026. Dans les petites communes, quelques équipements suffisent à donner un taux élevé. Cliquez sur une commune pour la choisir.',
  bulle:c=>`${c.n} : ${pl(c.Q,'équipement','équipements')}, soit ${n(t(c))} pour 10 000 habitants`,
  liste:c=>{if(!c)return ['Des communes de taille proche','Cliquez sur une paire pour ouvrir la comparaison.',P.map((x,i)=>i%2?'':ligne(`?o=comparer&a=c${x.c}&b=c${P[i+1].c}`,`${esc(x.n)} et ${esc(P[i+1].n)}`,`${n(x.p)} et ${n(P[i+1].p)} habitants`,'')).join('')];
   const f=(a,x)=>`<li><div class="fixe"><span>${a}</span><em>${x}</em></div></li>`;return [esc(c.n),`Commune de l’intercommunalité ${esc(court(T.epci[c.e].n))}.`,f('Habitants',n(c.p))+f('Licences en 2023',n(c.L))+f('Clubs affiliés en 2023',n(c.K))+f('Équipements sportifs',n(c.Q))]},
  actions:c=>{const e=T.epci[c.e],x=(w,l)=>w==choix.a||w==choix.b?'':`<button type="button" class="btn" data-terr="${w}" style="width:100%;margin-top:10px;padding:8px 14px">${l}</button>`;return x('c'+c.c,`Choisir ${esc(c.n)}`)+x('e'+e.c,`Choisir ${esc(court(e.n))}`)},
  apres:usages('À quoi sert cette comparaison ?',['Situer une commune face à une voisine ou à une commune de même taille.','Appuyer une demande d’équipement ou de créneaux par des chiffres.'],'en dessous de 100 licences, les pourcentages sont fragiles.')}}

/* Choix de l'outil et recherche, gardés dans l'adresse. Même champ que « Trouver mon club » et « Trouver mon comité sportif ». */
const trouve=v=>{const t=(v||'')[0],i=t=='c'||t=='e'?(t=='c'?T.communes:T.epci).findIndex(x=>x.c==v.slice(1)):-1;return i<0?null:{t,i}};
const cle=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const FAMILLE={'Olympique':'Fédération olympique','Délégataire non-olympique':'Fédération de discipline','Affinitaire':'Fédération affinitaire ou multisports','Para-sport':'Para-sport'};
// Listes de recherche, { v : valeur dans l'adresse, n : nom, s : précision, t : autres mots, d : disciplines }
let ADH={comites:{}};const LISTES={};
function listes(){const abc=(a,b)=>court(a.n).localeCompare(court(b.n),'fr');
 LISTES.f=Object.entries(D.f).filter(([c])=>!HORS(c)).map(([c,f])=>({v:c,n:f.n,s:FAMILLE[f.g]+(ADH.comites[c]?' · Comité adhérent au CDOS 78':''),t:FAMILLE[f.g],d:(f.ds||[]).map(i=>D.sp[i])})).sort(abc);
 LISTES.e=T.epci.map(e=>({v:'e'+e.c,n:propre(e.n),s:`Intercommunalité · ${pl(e.m.length,'commune','communes')}${e.part?' des Yvelines':''}`,t:'epci '+e.m.map(i=>T.communes[i].n).join(' | ')})).sort(abc);
 LISTES.t=[...LISTES.e.map(x=>({...x,t:'epci'})),...T.communes.map(c=>({v:'c'+c.c,n:c.n,s:`Commune · ${n(c.p)} habitants`,t:propre(T.epci[c.e].n)})).sort(abc)]}
const OUTILS={
 clubs:{champs:[['f','Chercher une fédération','Sport ou fédération','f']],vide:'Aucune fédération ne correspond. Essayez un autre nom de sport.',
  accueil:accueilClubs,fiche:([f])=>sansClub(f)},
 gymnases:{champs:[['e','Chercher une intercommunalité (EPCI)','Intercommunalité ou commune','e']],vide:'Aucune intercommunalité ne correspond. Essayez le nom d’une de ses communes.',
  accueil:accueilGymnases,fiche:([e])=>gymnases(trouve(e).i)},
 comparer:{champs:[['a','Premier territoire','Commune ou intercommunalité','t'],['b','Deuxième territoire','Commune ou intercommunalité','t']],vide:'Aucun territoire des Yvelines ne correspond.',
  accueil:accueilComparer,fiche:([a,b])=>comparer(trouve(a),trouve(b))}};
let outil,choix={}; // choix : valeur retenue pour chaque champ

// Champ vide : toute la liste. Sinon, les noms qui commencent par la recherche, puis les autres noms, les autres mots, les disciplines.
function resultats(L,texte){const q=cle(texte),m=q.split(' ').filter(Boolean),a=(s,x)=>(' '+cle(s)).includes(' '+x);if(!m.length)return L.map(x=>({...x,d:''}));
 return L.map(x=>{const nom=m.every(y=>a(x.n,y)),d=(x.d||[]).find(s=>m.every(y=>a(s,y))),t=(x.t||'').split(' | ').find(s=>m.every(y=>a(s,y)));
  return {...x,d:nom?'':d||'',r:nom?(cle(court(x.n)).startsWith(q)||cle(x.n).startsWith(q)?0:1):d?2:t?3:m.every(y=>a([x.n,x.t].join(' '),y))?4:9}}).filter(x=>x.r<9).sort((x,y)=>x.r-y.r)}
function champ([id,titre,aide,liste]){
 const o=document.createElement('div');o.className='cher';
 o.innerHTML=`<label for="${id}">${titre}</label><input type="search" id="${id}" placeholder="${aide}" autocomplete="off" aria-controls="res-${id}"><div class="res" id="res-${id}" hidden></div>`;
 const q=o.querySelector('input'),r=o.querySelector('.res'),L=LISTES[liste],nom=()=>(L.find(x=>x.v==choix[id])||{n:''}).n;q.value=nom();
 const chercher=(texte=q.value)=>{const R=resultats(L,texte);r.innerHTML=R.map(x=>`<button type="button" data-v="${x.v}">${esc(x.n)}<small>${x.d?esc(x.d):esc(x.s)}</small></button>`).join('')||`<p>${OUTILS[outil].vide}</p>`;r.hidden=false;r.scrollTop=0;return R};
 const choisir=v=>{choix[id]=v;q.value=nom();r.hidden=true;adresse();montrer();const suivant=OUTILS[outil].champs.find(([i])=>!choix[i]);if(suivant)$(suivant[0]).focus();else scrollTo(0,0)};
 q.addEventListener('input',()=>chercher());q.addEventListener('focus',()=>{q.select();if(!choix[id])chercher()});
 q.addEventListener('keydown',e=>{if(e.key=='Enter'&&q.value.trim()){const R=chercher();if(R.length)choisir(R[0].v)}if(e.key=='ArrowDown'){e.preventDefault();if(r.hidden)chercher(q.value==nom()?'':undefined);r.querySelector('button')?.focus()}});
 r.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choisir(b.dataset.v)});
 r.addEventListener('keydown',e=>{const b=document.activeElement;if(e.key=='ArrowDown'){e.preventDefault();b.nextElementSibling?.focus()}if(e.key=='ArrowUp'){e.preventDefault();(b.previousElementSibling||q).focus()}});
 return o}
const fermer=sauf=>document.querySelectorAll('.res').forEach(r=>{if(r.parentNode!=sauf)r.hidden=true});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&document.querySelector('.res:not([hidden])')){e.preventDefault();fermer()}});document.addEventListener('click',e=>fermer(e.target.closest('.cher')));document.addEventListener('focusin',e=>fermer(e.target.closest('.cher')));
const adresse=()=>history.replaceState(null,'','?o='+outil+OUTILS[outil].champs.map(([i])=>choix[i]?`&${i}=${choix[i]}`:'').join(''));
function ouvrir(){
 const u=new URLSearchParams(location.search);outil=OUTILS[u.get('o')]?u.get('o'):'clubs';choix={};
 document.querySelectorAll('.outils a').forEach(a=>a.getAttribute('href')=='?o='+outil?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 OUTILS[outil].champs.forEach(([i,,,l])=>{if(LISTES[l].some(x=>x.v==u.get(i)))choix[i]=u.get(i)});
 $('ch').replaceChildren(...OUTILS[outil].champs.map(champ));montrer()}
function montrer(){
 const o=OUTILS[outil],v=o.champs.map(([i])=>choix[i]),double=v.length>1&&v[0]&&v[0]==v[1],pret=v.every(Boolean)&&!double;
 $('av').textContent=double?'Choisissez deux territoires différents.':'';$('imp').disabled=!pret;
 $('out').innerHTML=pret?o.fiche(v):'';if(!pret){const m=$('av').textContent;ouverture(o.accueil())();$('av').textContent=m}
 const t=$('out').querySelector('h1');document.title=t?t.textContent+', outils pour les comités':'Outils pour les comités sportifs des Yvelines (78)';fonds()}
document.querySelectorAll('.outils a').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();history.pushState(null,'',a.getAttribute('href'));ouvrir()}));
// Ouverture : une ligne de la liste ouvre sa fiche, un bouton retient un territoire à comparer.
$('out').addEventListener('click',e=>{const a=e.target.closest('.pan a[href^="?o="]'),b=e.target.closest('[data-terr]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();history.pushState(null,'',a.getAttribute('href'));ouvrir();scrollTo(0,0)}
 if(b){choix[choix.a?'b':'a']=b.dataset.terr;adresse();ouvrir();scrollTo(0,0)}});
addEventListener('popstate',()=>T&&C&&ouvrir());
Promise.all([charger(),fetch('comites.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),fetch('adherents.json').then(r=>r.json()).catch(()=>ADH)]).then(([,c,a])=>{C=c;ADH=a;Y=total(T.communes);
 T.communes.forEach(o=>{const q=cadre([o]);o.ctr=[-(q[1]+q[3])/2/KY,(q[0]+q[2])/2/KX]});listes();
 $('intro').textContent=`${n(LISTES.f.length)} fédérations, ${n(T.epci.length)} intercommunalités et ${n(T.communes.length)} communes des Yvelines`;
 ouvrir()}).catch(e=>{console.error(e);$('av').textContent='Les données n’ont pas pu être chargées. Rechargez la page.'});
