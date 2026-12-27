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

/* Choix de l'outil et des territoires, gardés dans l'adresse */
const trouve=v=>{const t=(v||'')[0],i=t=='c'||t=='e'?(t=='c'?T.communes:T.epci).findIndex(x=>x.c==v.slice(1)):-1;return i<0?null:{t,i}};
const cleT=t=>t.t+objet(t).c;
const choix=(id,t,o)=>`<label for="${id}">${t}<select id="${id}">${o}</select></label>`;
const options=(t,L)=>[...L].sort((a,b)=>court(a.n).localeCompare(court(b.n),'fr')).map(x=>`<option value="${t}${x.c}">${esc(propre(x.n))}</option>`).join('');
function ouvrir(){
 const u=new URLSearchParams(location.search),o=['gymnases','comparer'].includes(u.get('o'))?u.get('o'):'clubs';
 document.querySelectorAll('.outils a').forEach(a=>a.getAttribute('href')=='?o='+o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const tous=`<optgroup label="Intercommunalités (EPCI)">${options('e',T.epci)}</optgroup><optgroup label="Communes">${options('c',T.communes)}</optgroup>`;
 $('ch').innerHTML=o=='clubs'?choix('f','Choisir une fédération',Object.entries(D.f).filter(([c])=>!HORS(c)).sort((a,b)=>a[1].n.localeCompare(b[1].n,'fr')).map(([c,f])=>`<option value="${c}">${esc(f.n)}</option>`).join('')):o=='gymnases'?choix('e','Choisir une intercommunalité (EPCI)',options('e',T.epci)):choix('a','Premier territoire',tous)+choix('b','Deuxième territoire',tous);
 // valeurs de l'adresse, ou un premier exemple
 const g=[...T.communes].sort((a,b)=>b.p-a.p),def={f:'117',e:'e200059889',a:'c'+g[0].c,b:'c'+g[1].c};
 $('ch').querySelectorAll('select').forEach(s=>{s.value=u.get(s.id)||'';if(!s.value)s.value=def[s.id];s.onchange=()=>{history.replaceState(null,'','?o='+o+[...$('ch').querySelectorAll('select')].map(x=>`&${x.id}=${x.value}`).join(''));montrer(o)}});
 montrer(o)}
function montrer(o){
 const v=i=>$(i).value;let h='',m='';
 if(o=='clubs')h=sansClub(v('f'));
 else if(o=='gymnases')h=gymnases(trouve(v('e')).i);
 else if(v('a')==v('b'))m='Choisissez deux territoires différents.';
 else h=comparer(trouve(v('a')),trouve(v('b')));
 $('av').textContent=m;$('imp').disabled=!h;$('out').innerHTML=h;const t=$('out').querySelector('h1');document.title=(t?t.textContent+', ':'')+'outils pour les comités';fonds()}
document.querySelectorAll('.outils a').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();history.pushState(null,'',a.getAttribute('href'));ouvrir()}));
addEventListener('popstate',()=>T&&C&&ouvrir());
Promise.all([charger(),fetch('comites.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()})]).then(([,c])=>{C=c;Y=total(T.communes);
 T.communes.forEach(o=>{const q=cadre([o]);o.ctr=[-(q[1]+q[3])/2/KY,(q[0]+q[2])/2/KX]});
 ouvrir()}).catch(e=>{console.error(e);$('av').textContent='Les données n’ont pas pu être chargées. Rechargez la page.'});
