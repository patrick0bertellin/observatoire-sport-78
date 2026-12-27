// Ajoute aux données du site les informations transmises par les clubs et validées par le
// CDOS 78 (complements.json, format décrit dans README.md). T = data.json et D = fiches.json,
// l'un ou l'autre pouvant manquer : les clubs y sont rangés dans le même ordre.
window.completer = async (T, D) => {
  const lu = await fetch('complements.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(e => { console.warn('complements.json', e); return {}; });
  const cle = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const communes = (T || D).communes, ids = T ? T.clubsC.map(k => k[6]) : D.cl.map(k => k[3]);
  // rang d'une discipline dans la liste sp, ajoutée si elle est nouvelle
  const rang = (sp, nom) => { const i = sp.findIndex(x => cle(x) === cle(nom)); return i < 0 ? sp.push(nom) - 1 : i; };
  const valides = {};
  for (const [id, x] of Object.entries(lu)) {
    let i = ids.indexOf(id);
    const c = x.commune ? communes.findIndex(k => cle(k.n) === cle(x.commune)) : -1;
    if (x.commune && c < 0 || i < 0 && !(x.nom && x.adresse && c >= 0 && x.lat && x.lon) || x.site && !/^https?:\/\//.test(x.site)) {
      console.warn('complements.json : entrée ignorée', id); continue;
    }
    if (i < 0) { // club absent de l'annuaire du CNOSF
      i = ids.push(id) - 1;
      if (T) T.clubsC.push([x.lat, x.lon, [], c, x.nom, x.adresse, id]);
      if (D) D.cl.push([x.nom, c, [], id]);
    }
    if (T) {
      const k = T.clubsC[i];
      if (x.nom) k[4] = x.nom;
      if (x.adresse) k[5] = x.adresse;
      if (c >= 0) k[3] = c;
      if (x.lat && x.lon) { k[0] = x.lat; k[1] = x.lon; }
      if (x.disciplines) k[2] = x.disciplines.map(d => rang(T.sp, d));
    }
    if (D) {
      const k = D.cl[i];
      if (x.nom) k[0] = x.nom;
      if (c >= 0) k[1] = c;
      if (x.site) k[4] = x.site;
      if (x.disciplines) {
        k[2] = x.disciplines.map(d => rang(D.sp, d));
        for (const f of Object.values(D.f)) if (f.cs) { // clubs rattachés à chaque fédération
          f.cs = f.cs.filter(j => j !== i);
          if (f.ds.some(s => k[2].includes(s))) f.cs.push(i);
        }
      }
    }
    valides[id] = x;
  }
  return valides;
};
