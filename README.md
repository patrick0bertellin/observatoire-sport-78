# Atlas du sport en Yvelines

Application en ligne : https://atlas-yvelines.cdos78.fr/

Application web statique (HTML + Leaflet) qui cartographie, pour les 259 communes et 11 EPCI des Yvelines :

- les 4 713 équipements sportifs du Recensement des équipements sportifs (RES, ministère des Sports), listés par commune ;
- les licences et clubs 2023 (INJEP – MEDES), par commune, EPCI et fédération ;
- des indicateurs (licences pour 100 habitants, part de femmes, équipements et clubs pour 10 000 habitants…).

La page `evolution.html` retrace les licences annuelles du département de 2016 à 2025, par fédération, et la pyramide des âges 2025 (INJEP – MEDES, Data.Sports ; années 2016 à 2021 en partie estimées, méthode en bas de page).

La page `fiche.html` donne une fiche téléchargeable en PDF par fédération (`fiche.html?f=117` pour le judo) : licences, âges, clubs, communes, équipements et haut niveau. La page « Les clubs » donne des moyennes et le détail par commune (aucune source publique ne donne l’effectif de chaque club) ; la liste des clubs vient de l’annuaire du CNOSF, classé par discipline. Elle lit `fiches.json`, construit à partir de `data.json` et `evolution.html` par `python3 outils/construire-fiches.py`, et interroge en direct l'API publique data.sports.gouv.fr pour les comparaisons nationales et les clubs. Relancer le script après toute mise à jour de ces deux fichiers. Les relevés du haut niveau et des équipements hors Yvelines sont dans le script.

Les logos des fédérations sont dans `federations/<code>.webp` (98 sur 109, relevés dans l’annuaire du CNOSF le 26 décembre 2026, propriété de chaque fédération). Pour en ajouter ou en retirer un, modifier ce dossier puis relancer le script. Sans fichier, la fiche n’affiche pas de logo.

`adherents.json` donne, pour chaque comité adhérent au CDOS 78, les clubs, les licences et les licences féminines transmis avec l’adhésion. La page `adherents.html` les présente tous ; chaque fiche Comité Sportif montre ceux de son comité à côté du recensement. Le fichier est fabriqué par `python3 outils/lire-adhesions.py fichier.xlsx` à partir du fichier Excel du CDOS, qui ne doit jamais entrer dans le dépôt : il contient des noms, des e-mails et des règlements. Un nombre impossible, ou plus de deux fois supérieur ou inférieur au recensement, est écarté et affiché « à vérifier », sauf si la fiche d’adhésion le confirme : il porte alors un astérisque (listes `CORRECTIONS` et `CONFIRMES` du script). Les coordonnées des comités, adhérents ou non, sont tenues à la main dans `outils/comites-contacts.csv` (sources : fiches d’adhésion, annuaire du CDOS de juin 2026, sites des comités ; en cas de désaccord, la fiche d’adhésion l’emporte) ; celles des non-adhérents vont dans `contacts`, à part de `comites`. S’y ajoutent le nom du président et son e-mail (`email_president`) quand il diffère de celui du comité et qu’il figure déjà dans l’annuaire public de cdos78.fr. Jamais de téléphone d’une personne ni d’adresse qui pourrait être un domicile. Une demande de retrait se traite en vidant ces deux colonnes, puis en relançant le script.

La page `territoire.html` donne une fiche téléchargeable en PDF par commune (`?c=78646`) ou par EPCI (`?e=200059889`) : licences, comparaisons, fédérations, âges, clubs et équipements. La page `club.html` donne une fiche par club de l’annuaire du CNOSF (`?c=127599`) : adresse, site web, disciplines, fédérations correspondantes, clubs et équipements à moins de 5 km. Les deux lisent `data.json` et `fiches.json`. Le nombre de licenciés par club n’est pas public et n’est pas estimé.

La page `trouver.html` (« Trouver mon sport ») aide les pratiquants : clubs les plus proches d’une commune par discipline (`?c=78498&s=Judo`, ou toutes les Yvelines sans commune), Maisons Sport-Santé (`?q=sante`), clubs handisport ou adapté (`?q=handi`) et équipements déclarés accessibles (`?q=acces`). Elle lit `data.json`, `fiches.json` et `pratiquants.json`, ce dernier construit par `python3 outils/construire-pratiquants.py`, à relancer après une mise à jour de `data.json`. Un équipement est retenu si l’aire de jeu et les cheminements sont tous deux déclarés accessibles ; la mention générale de l’installation, trop large (83 % des équipements), n’est pas utilisée.

La page `comites.html` réunit trois outils pour les comités, avec leur code dans `comites.js` : les communes sans club par fédération (`?o=clubs&f=117`), le dossier gymnases par EPCI (`?o=gymnases&e=e200059889`) et la comparaison de deux territoires (`?o=comparer&a=c78646&b=e200059889`). Elle lit `data.json`, `fiches.json` et `comites.json`. Ce dernier (années de mise en service et de travaux des équipements, établissements professionnels affiliés, familles d’équipements) est construit par `python3 outils/construire-comites.py`, à relancer après toute mise à jour de `data.json`. Les textes sont des constats chiffrés, sans recommandation.

Les sportifs de haut niveau par club viennent des listes ministérielles 2026 (portail-sportif.fr, relevé du 28 décembre 2026). `outils/haut-niveau-clubs.csv` donne le nombre d’inscrits par club, discipline et catégorie ; ne pas y ajouter de nom, d’année de naissance ni de date de fin de droits. Relancer ensuite `python3 outils/construire-fiches.py`, qui contrôle les totaux par fédération et par catégorie.

Les sites web des clubs sont tenus à la main dans `outils/sites-clubs.csv` (identifiant de l’annuaire, adresse, source) : l’annuaire du CNOSF ne les donne pas. Ils viennent du Journal officiel des associations, du répertoire national des associations (seulement si l’association autorise la publication) et d’OpenStreetMap (© contributeurs OpenStreetMap, ODbL), et ont été ouverts un par un le 26 décembre 2026. Pour en ajouter un, compléter le fichier puis relancer `python3 outils/construire-fiches.py`.

La page `avis.html` (« Votre avis », lien en bas de chaque page) envoie les remarques des visiteurs au CDOS par e-mail. Le site étant statique, l’envoi passe par `outils/avis-envoi.gs`, un programme Google Apps Script installé dans le compte Google qui reçoit les messages ; son adresse publique est la constante `ENVOI` de la page. L’adresse e-mail de réception n’est écrite ni dans la page ni dans le programme : ne pas l’ajouter au dépôt, qui est public.

Les styles et fonctions communs aux trois fiches sont dans `fiche.css` et `commun.js`. Les textes, la carte et la liste affichés à l’ouverture de « Trouver mon club », « Trouver mon comité sportif » et « Outils pour les comités » sont dans `accueil.js` et `accueil.css`, avec le contenu propre à chaque page dans sa fonction `accueil` (trois fonctions dans `comites.js`). Le bandeau de toutes les pages est défini dans `bandeau.css` : Trouver mon sport, Trouver mon club, Trouver mon comité sportif, puis « Aide » et « À propos » sur la carte, ou « L’atlas », qui ramène à la carte, sur les autres pages. Hors de la carte, « Aide » est à côté du titre de la page. La fiche commune ou EPCI et l’évolution des licences s’ouvrent depuis le panneau à droite de la carte. `version.js` recharge une page restée ouverte quand une version plus récente est en ligne.

Le bas de page (© CDOS 78, `mentions-legales.html`, `confidentialite.html`) est repris sur toutes les pages, avec son style dans `bandeau.css`. Mettre la politique de confidentialité à jour si le site appelle un nouveau service extérieur, enregistre autre chose dans le navigateur ou ajoute un formulaire.

Fréquentation : chaque page charge `https://outils.cdos78.fr/suivi/?mesure`, un outil du CDOS séparé de ce dépôt et hébergé sur outils.cdos78.fr, qui compte les pages vues sans cookie. Toute nouvelle page doit reprendre cette ligne, à la suite de `version.js`. Le bouton de refus (`data-mesure`) est dans `confidentialite.html`. Si l’outil ne répond pas, le site fonctionne normalement.

Référencement : chaque page a son titre, sa description et les balises de partage dans son HTML. Sur `fiche.html`, `territoire.html` et `club.html`, la fonction `referencer` de `commun.js` donne à chaque fiche son propre titre et son adresse officielle (`canonical`) : ne pas ajouter de balise `canonical` dans le HTML de ces trois pages. `sitemap.xml` liste toutes les adresses pour Google ; le relancer avec `python3 outils/construire-plan-du-site.py` après une mise à jour des données ou l’ajout d’une page. `partage.png` est l’image affichée quand un lien est partagé, `icone.png` celle de l’onglet et des résultats de Google. Dans `index.html`, ne pas retirer la balise `google-site-verification` : elle prouve à Google Search Console que le site appartient au CDOS.

Pages lisibles sans JavaScript : `communes/<nom>/` (259 communes) et `sports/<nom>/` (les sports dont l’annuaire du CNOSF donne des clubs), avec une liste dans chaque dossier. Elles servent aux moteurs de recherche et renvoient vers les fiches de l’atlas. Elles sont fabriquées par `python3 outils/construire-pages.py`, à relancer après toute mise à jour de `data.json`, `fiches.json` ou `adherents.json`, puis suivi de `python3 outils/construire-plan-du-site.py`. Ne pas les modifier à la main. Elles ne donnent ni l’adresse des clubs, ni le nom ou l’e-mail des présidents de comité. Les fiches commune et comité désignent ces pages comme adresse officielle.

Fichiers : `index.html` (l'application) et `data.json` (les données préparées). Aucune base ni serveur : hébergement possible sur GitHub Pages.

## Sources

- RES : API equipements.sports.gouv.fr, jeu `data-es`, département 78 (extraction du 14/12/2026)
- INJEP : données géocodées licences et clubs 2023 (data.gouv.fr)
- Maisons Sport-Santé : data.sports.gouv.fr, jeu `maisons-sport-sante-mss-2026-nettoye` (publié en août 2026)
- Accessibilité des équipements : `data-es`, relevé du 27 décembre 2026
- Population municipale et EPCI au 1er janvier 2026 : `@etalab/decoupage-administratif` 6.1
- Contours communaux : gregoiredavid/france-geojson (simplifiés)
- Fond de carte (carte et fiches commune, EPCI et club) : OpenStreetMap

## PDF des fiches

« Télécharger la fiche » fabrique le PDF dans le navigateur (`pdf/pdf.js`), sans service extérieur, à partir des règles d’impression de `fiche.css`. Le dossier `pdf/` contient aussi jsPDF 4.2.1 (licence MIT) et la police Montserrat (licence OFL), réduite aux caractères latins.
