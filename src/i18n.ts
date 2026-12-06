import { PAGE_FOLIOS } from './lib/folios'

export type Lang = 'fr' | 'en'

export type Copy = typeof FR

/**
 * Every visitor-, client- and admin-facing string lives here, in FR and EN.
 * Decided 2026-12-06 (was: three patterns, see git history): one file means
 * `typeof FR` is the parity contract for all copy, and `npm run lint:copy`
 * (scripts/copy-lint.mjs, Vale) can check every string. VOICE.md has the
 * rules. Older pages still carry `COPY = { fr, en }` objects, `Bi` data
 * items and inline `lang === 'fr' ? … : …` text; they're being moved here
 * in batches. Don't add new ones.
 */
const FR = {
  langCode: 'fr-CA',
  langSwitchLabel: 'EN',
  langSwitchHref: '/en',

  skipToContent: 'Aller au contenu principal',
  langNavLabel: 'Choix de langue',
  brandHomeLabel: 'marc.portal, accueil',
  nav: {
    menu: 'Menu',
    signIn: 'Connexion',
    signOut: 'Déconnexion',
    mySessions: 'Mes demandes',
    adminConsole: 'Console',
    viewAsUser: 'Voir comme visiteur',
    exitPreview: 'Quitter aperçu',
    sections: {
      projects: 'Projets',
      how: 'Comment ça marche',
      pricing: 'Prix',
      vibe: 'Je fais / Je fais pas',
      about: 'À propos',
    },
  },

  brandTitle: '№ 01 · Marc, dev québécois',
  // Title swapped in when the tab loses focus (visibilitychange → hidden).
  // Restored on refocus. Echoes the napperon "fait main" voice — a tiny
  // wave at visitors who have tab-parked us. Home-only.
  tabAway: '👋 reviens-moi · Marc',
  metaDescription:
    "Marc, dev québécois. Le soir et la fin de semaine, j'aide les gens à régler des problèmes du quotidien avec du code. Tout est async, sans meetings, à ton rythme.",

  hero: {
    // The h1: what Marc does and the entry price, in the first line. A
    // stranger walk on a phone (2026-12) found the old opener (the chore
    // paragraph below) never said what's on offer above the fold. The price
    // is Tier 1 (TIER_TOTAL_CENTS[1] in src/lib/pricing.ts), pinned by
    // pricingParity.test.ts. Plain space before "$": Hero renders it through
    // frPunct() so "750 $" can't split across lines.
    headline: 'Je te bâtis une petite app qui règle ta corvée de la semaine. À partir de 750 $.',
    // Empathy lede under the headline. The closer is split out so the
    // component can give it italic + sage emphasis — the eye should land
    // on it before reaching the CTA.
    body: "Une tâche ennuyeuse qui revient chaque semaine, pas un enjeu national, mais c'est assez agaçant pour mériter mieux.",
    closer: 'Raconte-moi la tienne.',
    // Who, plus the free option. The build + price moved up into the h1.
    who: 'Je suis Marc, dev. Tu aimes mieux le faire toi-même ? Je te montre comment, gratuitement.',
    cta: 'Décris ton problème →',
    ctaWaitlist: 'Rejoindre la liste d’attente →',
    ctaLoggedIn: 'Démarrer une nouvelle demande →',
    mySessionsLink: 'Voir mes demandes',
    // Live count of open build slots (the cap is 2). Loading state shows the
    // neutral label until /api/capacity answers, so the pill never flashes a
    // wrong number.
    slotOpen: (n: number) =>
      (n > 1 ? `${n} places ouvertes` : '1 place ouverte') + ' pour l’instant',
    slotOpenLoading: 'Ouvert aux projets',
    slotFull: 'plein, liste d’attente ouverte',
  },

  how: {
    eyebrow: 'Quatre étapes',
    title: 'Comment ça marche',
    fullJourneyCta: 'Voir le parcours complet (les 12 étapes) →',
    journeyCard: {
      // Plain space before "?" — HomeDrillCard renders eyebrows through
      // frPunct(), which nowraps the pair (a literal NBSP wouldn't survive
      // the build; see project memory project_build_strips_nbsp).
      eyebrow: 'envie de tout voir ?',
      title: 'Le parcours complet, étape par étape',
      body: 'Les 4 grands moments ci-dessus se décomposent en 12 étapes concrètes. Le détail : qui fait quoi, en combien de temps, à quel moment.',
      stats: [
        { val: '6 / 12', label: 'étapes que tu fais' },
        { val: '≈ 20 min', label: 'ton temps total' },
        { val: '0', label: 'appels téléphoniques' },
      ],
      cta: 'Voir les 12 étapes →',
    },
    steps: [
      {
        num: '01',
        title: 'Tu décris ton problème',
        body: "Tu remplis un formulaire guidé. Aucun appel à planifier. Ça se sauvegarde tout seul à mesure, alors tu peux fermer l'onglet et revenir quand tu veux.",
      },
      {
        num: '02',
        title: 'Je te réponds en 72 h',
        body: 'Oui, non, ou « raconte-moi plus ». Je lis chaque formulaire moi-même. Pas d’IA entre toi et moi.',
      },
      {
        num: '03',
        title: 'Tu suis le travail en direct',
        body: "Une démo cliquable dès la deuxième journée. L'avancée s'écrit direct dans le portail, donc pas besoin d'une réunion de statut pour suivre.",
      },
      {
        num: '04',
        title: 'Je livre',
        body: 'Le projet devient une page publique, avec une ronde de retouches incluse dans le prix. Tu peux cacher les noms et les chiffres si tu veux.',
      },
    ],
  },

  featured: {
    eyebrow: 'projets livrés',
    title: 'Ce que je livre, en vrai',
    sub: 'Derrière chaque carte, un projet en production que tu peux aller tester là, maintenant : du vrai code qui règle un vrai problème pour du vrai monde.',
    seeAll: 'Voir tous les projets →',
    galleryCard: {
      eyebrow: 'envie de tout voir ?',
      title: 'La galerie complète, tous les projets',
      body: 'Au-delà des trois cartes ci-dessus, la galerie filtre par niveau et par statut. Chaque carte ouvre le détail du projet avec la dernière version en ligne.',
      cta: 'Voir tous les projets →',
    },
    inviteCard: {
      title: 'Ton projet pourrait être ici',
      cta: 'Lance ton projet →',
    },
    loading: 'Chargement…',
    openBuild: 'Essayer l’app ↗',
    untitled: 'Projet sans titre',
    currentBuildLabel: 'Version en ligne',
    noBuildYet: 'Pas encore de version en ligne',
    tierPrefix: 'Niveau',
    emptyTitle: 'Le premier projet atterrit ici très bientôt.',
    emptyBody:
      'Pas encore de projet publié, la galerie est neuve. Tu peux quand même découvrir comment ça marche, ou m’écrire via le portail pour ouvrir le premier dossier.',
    emptyCta: 'Décris ton problème →',
    errorTitle: 'Impossible de charger les projets pour le moment.',
    errorBody: 'Tu peux toujours ouvrir la galerie complète, ou écrire via le portail.',
  },

  featuredTestimonials: {
    eyebrow: 'preuves sociales',
    title: 'Du monde qui a travaillé avec moi',
    sub: 'Témoignages courts, soumis par les vrais collaborateurs. Je relis, je peux resserrer la formulation, mais le contenu reste leur voix.',
    writeOne: 'Tu as travaillé avec moi ? Écris un témoignage →',
    galleryCard: {
      eyebrow: 'tu veux tout lire ?',
      title: 'Tous les témoignages, sur une seule page',
      body: 'La liste complète vit sur /vouches : chronologique, sans filtre, avec le nom et le lien de chaque personne.',
      cta: 'Voir tous les témoignages →',
    },
  },

  vibe: {
    eyebrow: 'attrape mon vibe',
    title: 'Ce que je fais, ce que je fais pas',
    body: 'Lis cette liste avant de remplir le formulaire. Si ça matche, on va bien s’entendre. Sinon, pas de drame, y a plein d’autres devs qui font autre chose.',
    do: {
      title: 'Je fais',
      items: [
        'Idées plates du quotidien : facture, formulaire, suivi',
        'Automatisation de tout genre',
        'Coordination de petites équipes ou de bénévoles',
        'Portfolios, sites découvertes',
      ],
    },
    dont: {
      title: 'Je fais pas',
      items: [
        'Appels, réunions, vidéos planifiées',
        'Correctifs urgents ou soutien 24/7',
        'Changer le plan en plein milieu du projet',
        'Du travail qui mène nulle part',
      ],
    },
  },

  bringAnything: {
    eyebrow: 'aucune idée trop petite',
    title: 'Apporte-moi n’importe quoi',
    body: 'Petites, bizarres, à moitié formées : envoie-les toutes. Le tri, c’est mon job. Le tien, c’est de décrire ce qui te trotte dans la tête.',
    examplesTitle: "Genre d'idées que je prends",
    scrollHint: 'glisse pour en voir plus →',
    exampleGroups: [
      {
        label: 'Niveau 0 · Gratuit',
        items: [
          'La rotation de déneigement de l’entrée partagée : à qui la pelle cette semaine',
          'Le « qui apporte quoi » d’un potluck de famille, sans compte à créer',
          'Un compteur « jours sans… » : cigarette, scroll, sucre, peu importe',
          'Une roue qui tranche « on mange quoi ce soir » une fois pour toutes',
        ],
      },
      {
        label: 'Niveau 1 · 750 $',
        items: [
          'Un formulaire web qui rentre direct dans ton chiffrier, sans rien retaper',
          'Le menu de ton food truck avec les allergènes, un code QR collé sur le comptoir',
          'Un site une-page pour les 30 ans de ton/ta partenaire, avec un mot de chaque ami',
          'Une page mémorial avec photos pour ton chat décédé',
        ],
      },
      {
        label: 'Niveau 2 · 1 800 $',
        items: [
          'Tes notes vocales du truck → un brouillon de facture qui t’attend le dimanche matin',
          'Un tableau de bord familial : soupers de la semaine, anniversaires, qui a l’auto',
          'Le tour de collation et de covoiturage de l’équipe de soccer, qui texte le parent en devoir',
          'Un suivi de stock pour ta business de marché : ce qu’il reste, une alerte quand c’est bas',
        ],
      },
      {
        label: 'Niveau 3 · 3 600 $',
        items: [
          'Un outil de réservation et de suivi clients pour ton studio : trois employés se connectent, chacun voit sa journée',
          'Un cahier de leçons pour ta prof de musique : les élèves se connectent, les rappels de paiement partent tout seuls',
          'Un tableau de quarts avec demandes d’échange, que toute l’équipe gère sur son téléphone',
          'Un capteur qui allume une lumière quand le sous-sol prend l’eau (le hardware démarre ici)',
        ],
      },
      {
        label: 'Niveau 4 · 7 500 $+',
        items: [
          'Un portail de membres pour une coop : rôles, paiements, calendrier partagé',
          'L’inscription d’une ligue de hockey mineur : parents, coachs, arbitres, chacun son accès',
          'Le portail parents d’une garderie : présences, photos, facturation, salle du personnel',
          'Une place de marché qui relie les producteurs d’ici aux restos du coin',
        ],
      },
    ],
    reassure:
      'Trop petit pour mes prix ? Je te montre comment le faire toi-même (Niveau 0, gratuit). Le reste, on en parle.',
    cta: 'Décris ton idée →',
  },

  pricing: {
    recoLabel: 'Le bon point de départ',
    eyebrow: 'prix publics',
    title: 'Combien ça coûte',
    body: 'Les prix sont affichés d’avance : pas de « sur demande ». Chaque niveau renvoie à des projets réels du même calibre. Tu vois ce que ça donne avant de soumettre.',
    asOf: 'Prix publics, en vigueur depuis 2026-06-01.',
    disclaimer:
      'Le prix est figé avant qu’on commence ; si ça déborde, c’est sur moi. Taxes en sus si applicable.',
    custodianNote:
      'Après la livraison, je peux garder ton site en ligne et à jour, ou te transférer les comptes pour que tu gères toi-même.',
    custodianNoteHeading: 'Et après la livraison ?',
    custodianNoteCta: 'Comment ça finit →',
    rescueNoteHeading: 'Tu as déjà quelque chose ?',
    rescueNote:
      'Une app générée par une IA qui plante, un site laissé en plan, du vieux code que personne ne veut toucher. Je regarde ce qu’il a, puis je le répare ou je le refais à neuf.',
    rescueNoteCta: 'Décrire ce que tu as →',
    hardwareNoteHeading: 'Ça implique du hardware ?',
    hardwareNote:
      'Tout ce qui touche un objet physique (un capteur, un Raspberry Pi, un écran au mur) démarre au Niveau 3. Les pièces, le montage et les tests sur place vont au-delà d’un projet purement logiciel.',
    communityNoteHeading:
      'C’est pour un organisme sans but lucratif (OBNL) ou un projet communautaire ?',
    communityNote:
      'Vingt pour cent de moins sur chacun des niveaux payants (1 à 4). Je l’applique moi-même quand je lis ta demande, fait que t’as pas de coupon à entrer. Le devis écrit à 250 $ et le forfait annuel « Je m’en occupe » restent au prix régulier.',
    communityPromoLabel: '−20 %',
    communityPromoBody:
      'Organismes sans but lucratif (OBNL) et projets communautaires, sur les niveaux 1 à 4.',
    communityChip: '−20 % OBNL',
    moreInfoLabel: 'Plus de détails',
    tiers: [
      {
        name: 'Niveau 0',
        price: 'Gratuit',
        scope:
          'Ton problème est trop petit pour engager un dev. Je te redirige vers un patron (modèle prêt-à-utiliser) ou un template no-code.',
        example:
          'Ex. la rotation de déneigement de l’entrée partagée, ou le potluck de la famille : un patron, et tu pars avec.',
        after: 'aucun paiement',
      },
      {
        name: 'Niveau 1',
        price: '750 $',
        scope:
          "Un livrable précis (un formulaire, une petite page) qui marche sans compte d'utilisateur. Hébergé, mis en ligne, payé en un seul versement au démarrage.",
        example: 'Ex. un formulaire web qui rentre direct dans ton chiffrier, sans rien retaper.',
        after: 'un seul paiement',
      },
      {
        name: 'Niveau 2',
        price: '1 800 $',
        scope:
          'Un petit outil. Quelques écrans, des données, peut-être une connexion. Payé en deux versements égaux : 900 $ au démarrage, 900 $ à la livraison.',
        example:
          'Ex. tes notes vocales du truck transformées en brouillon de facture le dimanche matin.',
        after: '2 paiements de 900 $',
        anchor: true,
      },
      {
        name: 'Niveau 3',
        price: '3 600 $',
        scope:
          'Un outil qui dure. Vrai modèle de données, une connexion, plusieurs utilisateurs. Payé en 2 ou 3 versements, fixés avant qu’on commence.',
        example:
          'Ex. un outil de réservation et de suivi clients pour ton studio : trois employés se connectent, chacun voit sa journée.',
        after: '2 ou 3 paiements',
      },
      {
        name: 'Niveau 4',
        price: 'à partir de 7 500 $',
        scope:
          'Une plateforme. Plus gros, multi-rôles. Sur devis, une fois que j’ai lu ta demande. L’échéancier de paiement fait partie du devis.',
        example:
          'Ex. un portail de membres pour une coop : rôles, paiements, calendrier partagé, tout au même endroit.',
        after: 'sur devis',
      },
    ],
  },

  cta: {
    eyebrow: 'prêt ?',
    title: 'Décris ton problème',
    body: "Compte gratuit. Aucun call. Je lis chaque formulaire moi-même et je te réponds en 72 h. Oui, non, « j'ai plus de questions » ou « raconte-moi plus ».",
    button: 'Crée ton compte et décris ton problème →',
    buttonLoggedIn: 'Démarrer une nouvelle demande →',
    micro:
      'Si je suis plein, tu peux quand même créer un compte et te mettre sur la liste d’attente.',
  },

  stickyCta: {
    label: 'Décris ton problème',
    short: 'Décris →',
    ariaLabel: 'Décris ton problème, ouvrir le formulaire',
    // Swapped in once the visitor scrolls past most of the page — same
    // destination, different mood.
    farLabel: 'Presque rendu →',
    dismissLabel: 'Cacher',
    pebbleAriaLabel: 'Décris ton problème, reprendre le formulaire',
  },

  themeToggle: {
    label: 'Thème',
    day: 'Jour',
    night: 'Nuit',
  },
  accentToggle: {
    label: 'Couleur',
    sage: 'Sauge',
    violet: 'Violet',
  },

  napkin: {
    eyebrow: 'sur un napperon',
    title: 'Dessine-moi le problème',
    instruction: "Une boîte, deux flèches, un mot, n'importe quoi qui aide à comprendre.",
    descLabel: 'En une phrase, c’est quoi ?',
    descPlaceholder: 'Ex. « Mon café veut savoir qui prend quels quarts. »',
    loadingCanvas: 'Chargement du tableau blanc…',
    homeTeaser: 'Tu préfères dessiner ? Le napperon est dans le formulaire →',
    formTeaser: 'Les mots ne suffisent pas ? Dessine-le →',
    formReopen: 'Croquis joint, voir ou modifier →',
    formHide: 'Masquer le croquis',
    formRemove: 'Retirer le croquis',
    pillView: 'Voir le dessin',
    sceneOpen: 'Ouvrir le croquis interactif →',
    sceneHide: 'Masquer le croquis interactif',
    editOpen: 'Refaire le croquis ↻',
    editSave: 'Enregistrer',
    editSaving: 'Enregistrement…',
    editCancel: 'Annuler',
    editError: "Le croquis n'a pas pu être enregistré. Réessaie.",
    replayPlay: 'Rejouer le tracé ▶',
    replayDrawing: 'Tracé en cours…',
    sceneError: "Le tableau blanc ne s'est pas ouvert.",
    imageUnavailable: 'Le croquis n’est pas disponible.',
  },

  media: {
    voice: {
      record: 'Enregistrer une note vocale',
      recording: 'Enregistrement',
      stop: 'Arrêter',
      rerecord: 'Refaire',
      cancel: 'Annuler',
      retry: 'Réessayer',
      working: 'Un instant…',
      error:
        "Le micro n'a pas répondu. Vérifie la permission du navigateur, ou écris-le simplement.",
    },
    compose: {
      voiceTrigger: '🎙 Note vocale',
      sketchTrigger: '✎ Croquis',
      voiceConsent:
        'Utilise ton micro. Le clip est joint à ce message et transcrit pour rester cherchable.',
      voiceAttach: 'Joindre la note vocale',
      sketchAttach: 'Joindre le croquis',
      sketchCancel: 'Annuler le croquis',
      sketchHint:
        "Un gribouillage en dit souvent plus long qu'un paragraphe. Il se joint direct à ton message.",
      voiceChip: 'Note vocale',
      sketchChip: 'Croquis',
      processing: 'Ajout…',
    },
    thread: {
      voiceLabel: 'Note vocale',
      transcriptLabel: 'Transcription',
      transcriptPending: 'Transcription indisponible.',
      sketchLabel: 'Croquis',
      sketchOpen: 'Ouvrir le croquis',
      sketchClose: 'Masquer le croquis',
      sketchLoadError: 'Le croquis n’a pas pu charger.',
      sketchRetry: 'Réessayer',
    },
    intake: {
      voiceTeaser: 'Tu préfères le dire à voix haute ? Enregistre une note vocale →',
      voiceReopen: 'Note vocale enregistrée, revoir →',
      voiceHide: 'Masquer la note vocale',
      voiceRemove: 'Retirer la note vocale',
      voiceConsent:
        'Utilise ton micro. Le clip est transcrit sur Cloudflare puis aussitôt supprimé. Seul le texte ci-dessous est gardé avec ta demande.',
      voiceUse: 'Transcrire',
      title: 'Dis-moi le problème à voix haute',
      transcriptLabel: 'Ce que j’ai entendu (corrige au besoin)',
      transcriptPlaceholder: 'Tes mots transcrits apparaissent ici…',
    },
  },

  projectsFilter: {
    tierLabel: 'Niveau',
    statusLabel: 'État',
    all: 'Tout',
    clear: 'Réinitialiser',
    emptyAfterFilter: 'Aucun projet ne correspond. Essaie un autre filtre.',
    statusLabels: {
      draft: 'brouillon',
      triage: 'triage',
      active: 'en cours',
      shipped: 'livré',
      rejected: 'refusé',
    },
  },

  inlineTeaser: {
    eyebrow: 'commence ici',
    title: "Choisis ton type de problème, je m'occupe du reste",
    sub: 'Un clic et tu sautes l’étape « type de problème » dans le formulaire. Tu peux changer d’idée plus tard.',
    types: {
      paperasse: 'Paperasse à automatiser',
      suivi: 'Suivi (clients, inventaire, projets)',
      coordination: 'Coordination (équipe, bénévoles, voisinage)',
      autre: 'Autre, décris-moi ça librement',
      rescue: 'Réparer un truc qui existe déjà',
    },
    cta: 'Continuer →',
    moreTypes: 'autre chose ?',
  },

  faq: {
    eyebrow: 'questions fréquentes',
    title: 'Ça revient souvent',
    expandAll: 'Tout ouvrir',
    collapseAll: 'Tout fermer',
    // Stable slugs shared across FR + EN so /share/?#faq-price works in
    // either language. Order must match `items` below.
    slugs: ['price', 'diy-ai', 'timeline', 'result', 'unclear', 'ownership', 'bring-own'] as const,
    items: [
      {
        q: 'Le prix annoncé, c’est vraiment ça ?',
        a: 'Oui. Le Niveau 0 est à 0 $ et sert à se voir si on est compatibles. Les niveaux 1 à 3 ont un prix forfaitaire avant de commencer, et on ne sort pas du forfait sans en reparler ensemble. Pas de facture surprise. Le reçu officiel vient de Stripe : c’est normal, c’est mon processeur de paiement.',
      },
      {
        q: 'Je pourrais pas juste le faire moi-même avec un générateur d’app IA?',
        a: 'Pour un problème de Niveau 0, probablement que oui, et je te pointe vers un outil ou un template gratuitement. C’est exactement à ça que sert le Niveau 0.</p><p>Pour le reste, construire n’a jamais été la partie difficile. Un générateur IA a besoin que tu saches exactement quoi lui demander, et la plupart des gens ne le savent pas encore. Il te sort une démo rapide, puis te laisse pris avec le login qui marche à moitié, les données qui se perdent, l’hébergement, le nom de domaine. Ce que tu paies, c’est un prix fixe, un outil qui tient le coup pour de vrai, et un nom responsable quand quelque chose brise des mois plus tard. Déjà pris avec une app IA à moitié faite ? Ça, c’est un <a href="/intake">sauvetage</a> : je regarde ce qui cloche et je te dis franchement si ça se répare. Si ton idée est assez petite pour que rien de ça ne te dérange, prends le générateur, je te le dirai franchement.',
      },
      {
        q: 'Et si ça prend plus de temps que prévu ?',
        a: 'Si je dépasse, c’est sur moi : la même règle qui vit sous la grille de prix. Si la portée change en cours de route (tu ajoutes des choses), on s’arrête, on regarde, et on décide ensemble : ajuster le devis ou couper.',
      },
      {
        q: 'Et si je n’aime pas le résultat ?',
        a: 'Tu vois une démo testable à chaque étape, pas juste à la fin. Si à mi-chemin tu réalises que ça ne convient pas, on arrête. Je facture le travail fait à ce jour, pas un cent de plus. Aucun engagement à finir.',
      },
      {
        q: 'Je ne sais pas exactement ce que je veux. C’est ok ?',
        a: 'C’est même attendu. Décris comme il te vient, dans tes mots, sans te filtrer. Si ça sonne trop petit, trop bizarre, ou pas assez « professionnel », écris-le pareil. C’est moi qui décide ce qui rentre. Mon job c’est de poser les bonnes questions et de te montrer une version concrète sur laquelle tu peux réagir.',
      },
      {
        q: 'À qui appartient le code à la fin ?',
        a: 'À toi, dans tous les cas. Deux modes : « Tout à toi » (le code, le domaine et les comptes sont à ton nom dès le jour 1) ou « Je m’en occupe » (c’est moi qui garde les accès, et je te les transfère sur demande, sans frais, en environ une semaine). Aucun des deux ne te coince. <a href="/handoff">Voir comment ça finit →</a>',
      },
      {
        q: 'Je peux apporter mes propres designs ou maquettes ?',
        a: 'Avec plaisir. Figma, Sketch, dessin sur napperon, tout est bienvenu. Sinon, je propose une direction visuelle simple et on l’ajuste ensemble.',
      },
    ],
  },

  about: {
    eyebrow: 'qui je suis',
    title: 'À propos',
    body: 'Ça fait une dizaine d’années que je code. Un emploi de jour à temps plein (37,5 h/sem), une famille à la maison, et l’envie de dépanner les petites entreprises et les gens autour de moi sans qu’il faille passer par une agence. Le portail, c’est ce qui rend ça possible, pour toi comme pour moi.',
    body2:
      'C’est un gars qui décide, avec juste assez d’automatisation pour la logistique. C’est petit exprès, pour que ça rentre dans mes soirées sans gruger les tiennes.',
    portraitAlt: 'Marc',
    githubLabel: 'GitHub',
  },

  footer: {
    contact: {
      pre: 'Contact : ',
      link: 'pose une question',
      mid: ' ou ',
      link2: 'démarre une demande',
      post: '.',
    },
    share: {
      pre: 'Partage marc.portal',
      copy: 'copier le lien',
      copied: 'Lien copié ✓',
      nativeText:
        'Marc, dev québécois. Le soir, j’aide à régler des petits problèmes du quotidien avec du code.',
    },
    legal: 'Hébergé au Canada · Loi 25 · OQLF',
    copyright: '© Marc 2026',
    mapLabel: 'Carte du site',
    // Leads with the visible label so the accessible name contains it
    // (WCAG 2.5.3, blocking since axe 4.14).
    otherLangAria: 'EN, read this site in English',
  },

  // Home-page scroll chrome. The rail's per-section labels stay in
  // SectionRail's ITEMS list (pattern #3, data paired with its renderer).
  sectionRail: {
    navLabel: 'Index de la page',
  },
  scrollProgress: {
    stamp: 'LU',
  },

  // Feature-colour links into /carte?feature=X (FeatureDot, FeatureFolioLink,
  // PageMast folio). Shared chrome, so DICT rather than three COPY blocks.
  featureMapLink: {
    dot: (feature: string) => `Filtrer la carte du site sur « ${feature} »`,
    folio: (feature: string) => `Filtrer la carte du site sur ${feature}`,
    mast: (folio: string, feature: string) => `${folio}, filtrer la carte du site sur ${feature}`,
  },

  // Runbook renderer (AdminRunbook tabs + public Template page). Step
  // content itself lives in lib/runbook/track*.ts as Bi data.
  runbook: {
    progress: (done: number, total: number) => `${done} / ${total} fait`,
    viewLabel: 'Vue',
    summary: 'Résumé',
    detail: 'Détaillé',
    markDone: (title: string) => `Marquer « ${title} » comme fait`,
    dependsOn: (step: string) => `Dépend de l’étape ${step}`,
    collapse: '— Replier',
    expand: '+ Détails',
    why: 'Pourquoi',
    how: 'Comment',
    gotcha: 'À surveiller',
    verify: 'Vérifier',
    parallel: {
      lede: 'Deux pistes parallèles. Cocher une étape dev (A) « débloque » l’étape visiteur (B) qui en dépend — les rangées rouges sont des bris silencieux à venir.',
      sharedView: 'Vue partagée',
      collapseAll: 'Tout replier',
      expandAll: 'Tout déplier',
    },
  },

  pullQuote: {
    body: 'Je vais toujours te dire la vérité sur ton projet, même quand la réponse c’est « garde ton argent ».',
    attribution: 'Marc',
  },

  engagement: {
    statusBarLabel: "Étape de l'engagement",
    demoNotice: 'EXEMPLE · engagement en cours',
    startedOn: 'commencé le',
    backHome: "← Retour à l'accueil",
    stages: {
      triage: 'Triage',
      planning: 'Plan',
      building: 'Construction',
      review: 'Revue',
      shipped: 'Livré',
    },
    preview: {
      title: 'Aperçu testable',
      iframeTitle: 'Aperçu en direct du livrable',
      notDeployedYet:
        "Pas encore déployé. L'aperçu apparaîtra ici dès le jour 5 (engagement type Niveau 2).",
    },
    thread: {
      title: "Le fil de l'engagement",
      body: 'Toute la communication tient ici, en ordre chronologique. Personne n’a à fouiller ses courriels ou à planifier une rencontre pour savoir où on en est.',
      label: 'Messages chronologiques entre Marc et le client',
      authors: { marc: 'Marc', client: 'Client', system: 'Système' },
      types: {
        update: 'mise à jour',
        decision: 'décision',
        question: 'question',
        system: 'système',
      },
    },
    notFound: {
      title: 'Engagement introuvable',
      body: "Cette URL ne correspond à aucun engagement public. Si tu es un client, vérifie ton lien. Sinon, retour à l'accueil.",
    },
  },

  tier0: {
    pageTitle: 'Niveau 0 · outils gratuits pour problèmes plus petits',
    metaDescription:
      "Patrons gratuits pour les problèmes du quotidien trop petits pour engager un dev : rotation de pelletage, RSVP, suivi d'heures, prêts entre voisins.",
    backHome: "← Retour à l'accueil",
    folio: (n: string) => `№ ${n} — libre-service`,
    stampLabel: 'GRATUIT',
    stampSub: 'AUCUN COMPTE',
    eyebrow: 'Niveau 0 · auto-service · gratuit',
    title: 'Ton problème est trop petit pour engager un dev. Voici comment le régler toi-même',
    intro:
      "Pas de honte. Si ton budget est sous 750 $ et que ton problème ressemble à l'un de ces cas, voici la recette. Tu n'as rien à acheter et tu n'as pas besoin de moi.",
    problemLabel: 'Le problème',
    recipeLabel: 'La recette',
    growBack:
      "Si un de ces patrons ne suffit plus, c'est que ton problème a grandi. Bonne nouvelle, c'est probablement Niveau 1 ou 2 maintenant. Décris-moi ça.",
    intakeCta: 'Mon problème a grandi → ouvrir le formulaire',
    communityNote: 'OBNL ou projet communautaire ?',
    communityNoteBody: 'Les niveaux payants sont à −20 % (voir la grille de prix).',
    communityNoteLink: 'Voir les prix communautaires →',
  },

  intake: {
    pageTitle: 'Décris ton problème · formulaire',
    metaDescription:
      "Formulaire d'intake (demande de projet) pour Marc. Async, à ton rythme. Sauvegarde automatique. Réponse en 72 h.",
    backHome: "← Retour à l'accueil",
    mast: {
      eyebrow: 'Demande de session',
      title: 'Tu décris un problème',
      lead: 'Ce n’est pas un formulaire de contact. Le remplir ouvre une vraie session de travail : un fil privé où on amène ton problème de l’idée brute à une réponse claire. Rien n’est envoyé tant que tu ne soumets pas, et chaque champ se sauvegarde tout seul.',
    },
    draftPrompt: {
      title: 'Un brouillon est sauvegardé',
      body: 'Tu as commencé une demande sur cet appareil. Tu peux reprendre où tu étais ou repartir de zéro.',
      continueBtn: 'Reprendre le brouillon',
      freshBtn: 'Recommencer à zéro',
      summary: (savedAt: string) => `Dernière modification : ${savedAt}.`,
    },
    capacity: {
      atCap:
        'Mes deux projets actifs sont pleins en ce moment. Tu peux quand même soumettre, je garde ta place dans la file et je t’écris dès qu’un projet se libère.',
    },
    steps: {
      vibe: 'On se comprend',
      account: 'Compte',
      type: 'Type',
      form: 'Détails',
      confirmation: 'Reçu',
    },
    vibe: {
      eyebrow: 'avant tout',
      confirm: "J'ai lu, ça matche, je continue.",
      // Quirky swap-in shown after the visitor ticks the box — same
      // checkbox, warmer text. Non-blocking: the CTA always works.
      ackThanks: "✓ Merci d'avoir lu, tu as compris l'esprit.",
      cta: 'Continuer →',
    },
    account: {
      eyebrow: 'compte gratuit',
      title: "J'ai besoin d'une adresse courriel",
      body: "C'est tout. Pas de mot de passe pendant que tu remplis. Si tu reviens plus tard, je t'envoie un lien de connexion par courriel pour reprendre. Pas de compte à créer, pas de mot de passe à inventer. Le brouillon se sauvegarde tout seul à chaque champ.",
      emailLabel: 'Courriel',
      nameLabel: 'Ton prénom (optionnel)',
      namePlaceholder: 'Marie',
      hint: 'Je lis chaque formulaire moi-même. Aucun spam, aucune revente.',
      autosaveNote: '✓ Pas de pression, ton brouillon t’attend si tu reviens.',
      // Honest fallback when the browser blocks localStorage (navigation
      // privée, stockage bloqué) : promettre un brouillon qui ne peut pas
      // persister serait un mensonge.
      autosaveOff:
        'Ton navigateur bloque la sauvegarde locale : garde l’onglet ouvert jusqu’à l’envoi.',
      ctaDisabledHint: 'Entre un courriel valide pour continuer.',
      cta: 'Continuer →',
      alreadyHaveAccount: 'Tu as déjà un compte ?',
      signIn: 'Connecte-toi →',
      signedInAsEyebrow: 'compte connecté',
      signedInAsTitle: 'Connecté en tant que',
      signedInAsBody:
        'Cette demande sera rattachée à ton compte. Tu pourras la rouvrir et la modifier dans tes sessions.',
      signedInAsCta: 'Continuer avec ce compte →',
      signedInAsSwitch: 'Utiliser une autre adresse',
    },
    typePicker: {
      eyebrow: 'quel genre de problème',
      title: 'Quel genre de problème ?',
      body: 'Choisis celui qui se rapproche le plus. Si rien ne colle, prends « autre » : je vais le lire et te rediriger au besoin.',
    },
    form: {
      eyebrow: 'le détail',
      autosaved: '✓ Sauvegardé automatiquement à chaque champ',
      autosaveOff:
        'Ton navigateur bloque la sauvegarde locale : garde l’onglet ouvert jusqu’à l’envoi.',
      back: '← Changer de type',
      continue: 'Soumettre →',
      needsInput: 'Écris quelques mots, fais un croquis ou laisse une note vocale pour soumettre.',
    },
    confirmation: {
      stamp: 'REÇU',
      savePdf: '↓ Sauver le dossier en PDF',
      handoffModeLabel: 'Préférence de gestion',
      eyebrowAccepted: 'reçu',
      eyebrowWaitlist: "reçu · liste d'attente",
      titleAccepted: "Merci, c'est reçu.",
      titleWaitlist: "Merci, tu es sur la liste d'attente.",
      bodyAccepted: "Je lis chaque formulaire moi-même. Pas d'IA entre toi et moi.",
      bodyWaitlist:
        'Mes deux projets actifs sont pleins en ce moment, c’est mon plafond pour protéger ma famille. Ta demande est sauvegardée et garde sa place dans la file. Je t’écris dès qu’un projet se libère, en général quelques semaines.',
      sla: 'Je te réponds en 72 h, par courriel : oui, non, ou « raconte-moi plus ».',
      summaryTitle: "Ce que tu m'as envoyé",
      summaryTitleAdmin: 'Ce que le client a envoyé',
      summaryEmail: 'Courriel',
      summaryName: 'Prénom',
      summaryType: 'Type de problème',
      summarySubmittedAt: 'Soumis le',
      summaryAnswers: 'Tes réponses',
      summaryAnswersAdmin: 'Ses réponses',
      startOver: 'Recommencer un nouveau formulaire',
      submitting: 'Envoi en cours…',
      submitError:
        'Hmm, problème de connexion en envoyant ta demande. Ton brouillon est sauvegardé, réessaie dans un instant.',
      sessionLinkLabel: 'Voir ta session →',
      sessionLinkHint: 'Ta demande est enregistrée. Tu peux la suivre et y répondre ici.',
      sessionEditHint:
        'Tu peux modifier tes réponses à tout moment depuis ton portail (« Mes sessions »).',
      magicLinkSentTitle: 'Vérifie ton courriel pour finaliser',
      magicLinkSentBody: (email: string) =>
        `Je t’ai envoyé un lien de connexion à ${email}. Ouvre-le pour accéder à ta session. Il expire dans 30 minutes.`,
      magicLinkAgain: 'Pas reçu ? Renvoyer le lien',
      magicLinkResent: 'Lien renvoyé — vérifie ton courriel.',
      magicLinkResendError: 'Ça n’a pas pu s’envoyer. Réessaie dans un instant.',
      parkedStripHint: 'Ton formulaire est en attente, il démarre dès ta connexion.',
    },
  },

  sessionAdvancements: {
    heading: 'Avancées du build',
    titleFor: (name: string) => `${name} : l’histoire du projet`,
    subtitle:
      'Les étapes de ce projet, de la première démo à aujourd’hui. Chaque entrée est un vrai build que tu peux ouvrir et essayer.',
    loading: 'Chargement…',
    empty: 'Aucune avancée publiée pour l’instant.',
    // Distinct from `empty` — a fetch failure isn't "nothing posted yet",
    // it's "we don't know". Reusing the empty-state copy here would tell a
    // visitor with real advancements that there simply aren't any.
    loadError: 'Impossible de charger les avancées.',
    currentLabel: 'Build actuel',
    formEyebrow: 'Publier une avancée',
    formLabel: 'Titre',
    formLabelPlaceholder: 'Rev 1 · première démo testable',
    formBody: 'Description',
    formBodyPlaceholder: 'Ce qui a changé dans ce build, ce qu’il y a à tester.',
    formIframePath: 'Chemin de l’iframe (optionnel)',
    formIframePathPlaceholder: '/me, /projects, etc.',
    formIframePathHint:
      'Site-relatif (commence par /). Vide = racine du déploiement. Sert à pointer l’iframe sur la page la plus pertinente.',
    formBuildUrl: 'URL du build (optionnel)',
    formBuildUrlPlaceholder: 'https://marcportal.com/projects',
    formBuildUrlHint:
      'Pour un build hébergé ailleurs (autre repo, autre projet Cloudflare). Vide = stamping automatique au prochain déploiement du portail.',
    formFlags: 'Visibilité',
    flagAllowedForPublic: 'Visible publiquement',
    flagShowInConversation: 'Afficher dans la conversation',
    flagShowAsCurrentBuild: 'Épingler comme « build actuel »',
    flagPhonePreview: 'Aperçu format téléphone sur la carte',
    formSubmit: 'Publier',
    formSubmitting: 'Publication…',
    formStampHint:
      'Le lien Cloudflare et le commit sont ajoutés automatiquement au prochain déploiement.',
    formError: 'Échec, réessaie.',
    retry: 'Réessayer',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    doneEditing: 'Terminer',
    editEntry: 'Modifier',
    deleteEntry: 'Supprimer',
    confirmDelete: (label: string) => `Supprimer l’avancée « ${label} » ? Action irréversible.`,
    pillPublic: 'public',
    pillInThread: 'thread',
    pillPendingStamp: 'en attente du build',
    viewBuild: 'Voir ce build →',
    hideBuild: 'Cacher l’aperçu',
    openInNewTab: 'Ouvrir dans un onglet ↗',
    buildHint:
      'Aperçu réel du déploiement à cette étape (Cloudflare Pages). Si l’aperçu reste vide, ouvre-le dans un onglet.',
    commitLabel: 'commit',
    iframeTitle: 'Aperçu du build',
    timelineLabel: 'Avancée publiée',
    shareHeading: 'Lien public partageable',
    shareCopy: 'Copier le lien',
    shareCopied: 'Copié ✓',
    shareCta: 'Partager',
    shareCtaHint: 'Voir l’aperçu qui s’affichera dans Slack, iMessage, etc.',
    shareModalTitle: 'Partage ce projet',
    shareModalSub:
      'Voici l’aperçu qui s’affichera quand tu colleras ce lien dans Slack, iMessage, etc.',
    sharePreviewAlt: 'Aperçu du carton de partage',
    shareClose: 'Fermer',
    shareNative: 'Partager…',
    scrubber: {
      title: 'Remonter le projet',
      eyebrow: 'machine à remonter',
      sub: 'Chaque étape rouvre le build de cette époque. Glisse, ou laisse jouer.',
      prev: 'Précédent',
      next: 'Suivant',
      play: 'Lecture',
      pause: 'Pause',
      stepLabel: (i: number, total: number) => `Étape ${i} sur ${total}`,
      ariaTrack: 'Frise des étapes',
      keyboardHint: 'Flèches ← / → pour naviguer, Espace pour lecture/pause.',
    },
    testimonials: {
      eyebrow: 'témoignages',
      heading: 'Mots de gens qui ont touché ce projet',
      empty: 'Pas encore de témoignages pour ce projet.',
      ctaTitle: 'Tu as touché à ce projet ?',
      ctaBody: 'Si je t’ai aidé sur ce projet précis, dis-le en quelques phrases, ça paraîtra ici.',
      ctaButton: 'Écrire un témoignage →',
    },
  },

  projects: {
    folio: (n: string) => `№ ${n} — la galerie`,
    stampLabel: 'LIVRÉ',
    eyebrow: 'projets',
    // « en cours » is only true while something is in progress; the page picks
    // the heading from the data (see Projects.tsx).
    heading: 'Projets en cours',
    headingShipped: 'Projets livrés',
    headingAll: 'Projets',
    intro: 'Les projets que je publie, chacun bien vivant, avec son dernier build accessible.',
    loading: 'Chargement…',
    empty: 'Rien de publié pour le moment. Reviens bientôt.',
    error: 'Impossible de charger les projets.',
    retry: 'Réessayer',
    untitled: 'Projet sans titre',
    currentBuildLabel: 'Version en ligne',
    noBuildYet: 'Pas encore de version en ligne',
    openCta: 'Voir les avancées →',
    openBuild: 'Essayer l’app ↗',
    tierPrefix: 'Niveau',
    placeholderEyebrow: 'ton projet ici',
    placeholderHeading: 'Une place t’attend',
    placeholderIntro: 'Peu importe le niveau, un point de départ.',
    placeholderT0Cta: 'Voir Niveau 0 →',
    placeholderIntakeCta: 'Démarrer ma demande →',
  },

  showcaseAdmin: {
    sectionHeading: 'Projets en vitrine',
    sectionHint:
      'Quand tu actives la vitrine, cette session apparaît sur /projects avec le titre et le sous-titre que tu donnes ici.',
    enabledLabel: 'Publier comme projet sur /projects',
    titleLabel: 'Titre du projet (optionnel)',
    titlePlaceholder: 'Truck Notes · voix → facture',
    taglineLabel: 'Sous-titre court (optionnel)',
    taglinePlaceholder: 'Notes vocales du truck → brouillon de facture le dimanche.',
    titleEnLabel: 'Titre anglais (optionnel)',
    titleEnPlaceholder: 'Truck Notes · voice → invoice',
    taglineEnLabel: 'Sous-titre anglais (optionnel)',
    taglineEnPlaceholder: 'Truck voice notes, a draft invoice by Sunday morning.',
    enHint: 'La galerie /en lit ces champs. Vides, elle retombe sur le français.',
    tierLabel: 'Niveau',
    tierHint:
      'Étiquette de la carte dans la galerie publique. Ne change aucun prix: le Niveau qui pilote le bouton « Payer » est dans « Niveau et tarification », plus haut.',
    tierOptionNone: 'Non classé',
    tierOption0: 'Niveau 0 · auto-service',
    tierOption1: 'Niveau 1 · 750 $',
    tierOption2: 'Niveau 2 · 1 800 $',
    tierOption3: 'Niveau 3 · 3 600 $',
    tierOption4: 'Niveau 4 · 7 500 $+',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    saveError: 'Échec, réessaie.',
    saved: 'Enregistré ✓',
    galleryLink: 'Voir la galerie →',
    previewHeading: 'Aperçu du carton de partage',
    previewHint:
      'Voici ce qu’afficheront Slack, iMessage, etc. quand quelqu’un colle le lien de cette session. L’aperçu reflète la version *publiée*. Enregistre pour le voir bouger.',
    previewDisabledHint:
      'Active la vitrine et enregistre : l’aperçu apparaîtra ici une fois la session publiée.',
    previewOpenInTab: 'Ouvrir le PNG',
  },

  adminShowcaseOverview: {
    eyebrow: 'vitrine · vue d’ensemble',
    title: 'Toutes les vitrines, d’un coup d’œil',
    sub: 'Vérifie la cohérence visuelle des cartes sociales avant qu’elles ne sortent. Titre trop long, sous-titre manquant, tier non assigné : tout est repéré ici.',
    loading: 'Chargement…',
    empty:
      'Aucune session en vitrine pour l’instant. Active la vitrine sur une session pour la voir apparaître ici.',
    error: 'Impossible de charger les vitrines.',
    retry: 'Réessayer',
    editLink: 'Éditer →',
    openShare: 'Voir la page partage ↗',
    countSingular: '1 vitrine',
    countPlural: (n: number) => `${n} vitrines`,
    countWarnings: (n: number) => (n === 1 ? '1 alerte' : `${n} alertes`),
    warnings: {
      noTitle: 'Pas de titre',
      noTagline: 'Pas de sous-titre',
      noTier: 'Pas de niveau',
      titleLong: 'Titre long (>60 car.)',
    },
  },

  journey: {
    pageTitle: 'Le parcours complet, de l’idée au paiement',
    metaDescription:
      'Le parcours complet, étape par étape : de ta première visite jusqu’au projet livré et payé. 12 étapes. Tu en fais la moitié. Ton temps total : ~20 minutes.',
    backHome: '← Retour à l’accueil',
    folio: (n: string) => `№ ${n} — le parcours`,
    stampLabel: 'XII ÉTAPES',
    stampSub: 'TOI · MOI · NOUS',
    cartoucheKind: 'CARTE',
    cartoucheTitle: 'le parcours',
    eyebrow: 'le parcours complet',
    title: 'De la première visite au projet livré et payé',
    sub: 'Chaque étape détaillée : qui fait le geste, à quel moment, combien de temps ça prend.',
    statYou: 'tes gestes',
    statYouVal: '6',
    statYouUnit: 'sur 12 étapes',
    statTime: 'ton temps total',
    statTimeVal: '≈ 20',
    statTimeUnit: 'minutes',
    statCalls: 'tes appels téléphoniques',
    statCallsVal: '0',
    statCallsUnit: 'jamais',
    actor: { you: 'ton geste', me: 'mon geste', both: 'ensemble' },
    legendTitle: 'Légende',
    legendYou: 'toi',
    legendMe: 'moi (Marc)',
    legendBoth: 'nous deux',
    phases: [
      {
        roman: 'I',
        name: 'Découverte',
        sub: 'tu lis, tu décides si ça matche',
        steps: [
          {
            num: '01',
            actor: 'you',
            duration: '30 s',
            where: 'page publique',
            title: 'Tu arrives sur le site',
            body: 'Pas de compte requis. Tu lis la vibe, les prix publics, les projets en cours. Si rien ne matche, tu repars. Pas de frais, pas de drame.',
          },
          {
            num: '02',
            actor: 'you',
            duration: '5–10 min',
            where: 'portail',
            title: 'Tu décris ton problème',
            body: 'Formulaire guidé : ton prénom et ton courriel d’abord, puis ton problème. Pas un call. Sauvegarde automatique : tu pars manger, tu reviens, ton brouillon est là. Tu peux même dessiner un croquis si les mots manquent.',
          },
          {
            num: '03',
            actor: 'you',
            duration: '1 clic',
            where: 'ton courriel',
            title: 'Le lien de connexion arrive dans ta boîte',
            body: 'Après « Soumettre ». Aucun mot de passe à inventer : le lien crée ton compte gratuit en un clic et te ramène au bon endroit.',
          },
        ],
      },
      {
        roman: 'II',
        name: 'Triage',
        sub: 'je lis, je décide, je te reviens',
        steps: [
          {
            num: '04',
            actor: 'me',
            duration: '≤ 72 h',
            where: 'async',
            title: 'Je lis ce que tu as écrit',
            body: 'Pas d’IA entre toi et moi. Je lis chaque formulaire moi-même, en français ou en anglais. Dans ta langue, je réponds dans ta langue.',
          },
          {
            num: '05',
            actor: 'me',
            duration: 'async',
            where: 'fil de session',
            // frPunct() keeps ":" and the « » glued to their words
            // at render time (a literal U+00A0 does not survive the build).
            title: 'Je réponds : oui, non, ou « raconte-moi plus »',
            body: 'Si c’est oui, un devis ferme s’écrit dans ton portail. Si c’est non, je te redirige vers un patron Niveau 0 gratuit, ou vers un dev qui matche mieux. Entre les deux, je pose mes questions.',
          },
        ],
      },
      {
        roman: 'III',
        name: 'Build',
        sub: 'on bâtit ensemble, en direct',
        steps: [
          {
            num: '06',
            actor: 'you',
            duration: '1 min',
            where: 'Stripe',
            title: 'Tu paies le démarrage',
            body: 'Niveau 1 : 750 $ en plein. Niveau 2 : 900 $ de dépôt (le solde à la livraison). Niveaux 3-4 : premier versement (Niveau 4 sur devis). Reçu officiel automatique par Stripe.',
          },
          {
            num: '07',
            actor: 'me',
            duration: 'dès le jour 2',
            where: 'portail',
            title: 'Démo testable en continu',
            body: 'Je push chaque jour. Tu cliques quand tu veux voir où on en est. Pas besoin d’attendre une réunion de mise à jour. Il n’y en a pas.',
          },
          {
            num: '08',
            actor: 'you',
            duration: 'à ton rythme',
            where: 'fil de session',
            title: 'Tu suis, tu commentes, tu corriges le tir',
            body: 'Tout vit dans le fil de session. Tu écris quand tu veux. Je vois, je réponds, j’ajuste. Pas de courriels perdus, pas de Slack à installer.',
          },
        ],
      },
      {
        roman: 'IV',
        name: 'Livraison',
        sub: 'je livre, tu payes, on choisit la suite',
        steps: [
          {
            num: '09',
            actor: 'me',
            duration: 'à la livraison',
            where: 'portail',
            title: 'Je livre, ton projet devient une page publique',
            body: 'Le build vit en ligne. Option : cacher tes données commerciales (noms de clients, chiffres) avant publication. Toi seul décides ce qui est public.',
          },
          {
            num: '10',
            actor: 'you',
            duration: '1 min',
            where: 'Stripe',
            title: 'Tu paies le solde',
            body: 'Niveau 2 : les 900 $ qui restent. Niveaux 3-4 : le versement suivant. Reçu officiel Stripe : c’est ce qui sort sur ta compta.',
          },
          {
            num: '11',
            actor: 'both',
            duration: '7 jours',
            where: 'portail',
            title: 'Une ronde de retouches incluse (Niveau 2+)',
            body: 'Tu testes en vrai pendant une semaine. Tu reviens avec une liste de petits ajustements. Je polis. Inclus dans le prix.',
          },
          {
            num: '12',
            actor: 'you',
            duration: 'à toi de choisir',
            where: 'page Mon compte',
            title: 'Handoff ou mode Dépositaire',
            body: 'Tu prends tout à ton nom (repo, domaine, comptes) OU tu me laisses garder les clés : Veille (120 $/an) ou Entretien (400 $/an, avec 2 h/an de retouches). Annulable n’importe quand, avec bascule automatique vers « Tout à toi ».',
          },
        ],
      },
    ],
    outro: {
      title: 'C’est tout.',
      body: 'La plupart de tes gestes prennent une minute. Tout le reste se passe pendant que tu fais autre chose. C’est ça, le contrat.',
      cta: 'Décris ton problème →',
    },
  },

  vouches: {
    pageTitle: 'Recommandations',
    folio: (n: string) => `№ ${n} — témoignages`,
    stampLabel: 'VOUCHÉ',
    stampSub: 'PAR DES VRAIS',
    eyebrow: 'témoignages',
    heading: 'Quelques mots de gens qui ont travaillé avec moi',
    lead: 'Le portail est rapide à essayer ; ces témoignages aident à savoir si on va cliquer ensemble.',
    empty: 'Pas encore de témoignages publiés. Reviens dans quelques semaines.',
    // Distinct from errorBoundary.body (the app-wide "this page didn't
    // load" copy) — the rest of /vouches renders fine, only this list
    // failed. A generic full-page error would overstate the damage.
    loadError: 'La liste des témoignages n’a pas pu charger.',
    retry: 'Réessayer',
    relationshipLabels: {
      client: 'Client',
      colleague: 'Collègue',
      friend: 'Ami·e',
      other: 'Autre',
    },
    submitCta: 'Écrire un témoignage →',
    submit: {
      pageTitle: 'Écrire un témoignage',
      // frPunct() keeps the "?" glued to "moi" at render time
      // (a literal U+00A0 does not survive the build).
      heading: 'Tu as déjà travaillé avec moi ? Dis-le en quelques phrases.',
      lead: 'Court, honnête, à ta voix. Je relis avant que ça paraisse : coquilles, longueur, ton. Ton courriel reste en privé : c’est seulement pour pouvoir te recontacter si je dois ajuster un mot.',
      forProjectPrefix: 'Tu témoignes à propos du projet ',
      forProjectLink: 'ouvrir le projet',
      forProjectSuffix: ', il sera affiché sur sa page une fois approuvé.',
      privacy:
        'Ton nom et tes mots seront visibles publiquement. Ton courriel ne sera jamais affiché.',
      successHeading: 'Reçu. Merci.',
      successBody:
        'Je relis dans les prochains jours. Si c’est bon tel quel, ça paraît sans autre étape. Si je veux resserrer un mot, je t’écris.',
      submitAnother: 'Soumettre un autre témoignage',
      backHome: '← Retour à l’accueil',
      backToProject: '← Retour au projet',
      fields: {
        nameLabel: 'Ton nom',
        namePlaceholder: 'Alex Tremblay',
        emailLabel: 'Ton courriel (privé)',
        emailPlaceholder: 'alex@exemple.com',
        emailHint: 'Pour te recontacter si je dois ajuster. Jamais affiché.',
        relationshipLabel: 'Comment on se connaît',
        bodyLabel: 'Ton mot',
        bodyPlaceholder:
          "Ce qu'on a fait ensemble, ce que ça a changé, comment c'était de travailler avec moi…",
        bodyHint: '30 à 600 caractères.',
        linkLabel: 'Lien (optionnel)',
        linkPlaceholder: 'https://tonsite.ca',
        linkHint: 'Ton site, LinkedIn, GitHub, affiché à côté de ton nom.',
      },
      submitButton: 'Envoyer',
      submitting: 'Envoi…',
      errors: {
        rateLimit: 'Trop d’envois récents, réessaie dans une heure.',
        invalidName: 'Nom invalide : 2 à 80 caractères.',
        invalidEmail: 'Courriel invalide.',
        invalidRelationship: 'Choisis une option.',
        invalidBody: 'Le mot doit faire entre 30 et 600 caractères.',
        invalidLink: 'Le lien doit commencer par http(s):// et faire moins de 200 caractères.',
        generic: 'Quelque chose a planté. Réessaie ?',
      },
    },
  },

  notFound: {
    stamp: 'PAS LÀ',
    title: 'Cette page n’existe pas',
    body: 'Le lien que tu as suivi pointe sur quelque chose qui n’existe pas. Probablement une vieille URL.',
    homeCta: '← Retour à l’accueil',
    intakeCta: 'Démarrer une demande →',
    mapEyebrow: 'un coin de la carte',
    mapHere: 'tu es ici… en fait non',
    mapHome: 'L’accueil',
    mapProjects: 'Les projets',
    mapAtlas: 'La carte du site',
  },

  errorBoundary: {
    stamp: 'RATÉ',
    title: 'Quelque chose a planté',
    body: 'Cette page n’a pas chargé. C’est probablement un changement déployé pendant que tu naviguais. Rafraîchis ; si ça persiste, écris-moi.',
    refreshCta: 'Rafraîchir',
    homeCta: '← Retour à l’accueil',
  },
  // Handoff page (moved from Handoff.tsx COPY, copy-lint dry run).
  handoff: {
    pageTitle: 'Comment ça finit',
    folio: `№ ${PAGE_FOLIOS.handoff} · comment ça finit`,
    stampLabel: 'PASSATION',
    stampSub: 'SANS PIÈGE',
    checklistLink:
      'Voir la liste de vérification détaillée (commandes, comptes, étape par étape) →',
    metaDescription:
      "Deux modes au moment de la livraison : Tout à toi, ou Je m'en occupe. Tu peux changer de mode n'importe quand.",
    backHome: "← Retour à l'accueil",
    eyebrow: 'comment ça finit',
    title: "Tu n'es jamais pris au piège",
    lead: "À la livraison, tu choisis un des deux modes : je continue de m'occuper de ton site, ou tu prends tout en main. Tu peux changer d'idée n'importe quand.",
    asOf: 'En vigueur : 2026-06-01.',

    modes: {
      title: 'Les deux modes',
      sub: 'Mêmes livrables, mêmes garanties. Seule change la question de qui détient les clés.',
      items: [
        {
          name: "Je m'en occupe",
          id: 'je-men-occupe',
          eyebrow: 'mode par défaut · recommandé',
          lead: "Je garde les clés et j'opère ton site. Tu peux reprendre la garde quand tu veux.",
          bullets: [
            'Je détiens repo, domaine et comptes en mon nom (en dépositaire)',
            'Je gère DNS, renouvellements de domaine, certificats, mises à jour de sécurité',
            'Resend (SPF, DKIM, DMARC), Cloudflare Pages, exports D1 : à mon nom, sous ma responsabilité',
            'Deux forfaits annuels : Veille (surveillance, correctifs de sécurité, mises à jour des dépendances) ou Entretien (tout Veille, plus 2 h/an de retouches et la file prioritaire)',
            'Les changements plus gros : 75 $/h, seulement après ton OK',
            'Renouvellement annuel ; si non renouvelé, bascule automatique vers « Tout à toi »',
          ],
          cost: 'Veille 120 $/an · Entretien 400 $/an (domaine + ops inclus)',
          autonomy:
            "Tu peux basculer vers « Tout à toi » n'importe quand, gratuit, en environ une semaine. Aucun frais de sortie, aucune question.",
        },
        {
          name: 'Tout à toi',
          id: 'tout-a-toi',
          eyebrow: 'à la place du dépositaire',
          lead: 'Tu reprends tout à ton nom à la livraison. Pour les gens déjà à l’aise avec leur stack.',
          bullets: [
            'Le repo GitHub passe sous ton compte (ou celui de ton entreprise)',
            'Le domaine est enregistré à ton nom chez le registrar de ton choix',
            'Le compte Cloudflare (hébergement) et Resend (courriels) sont à toi',
            'Tu gères DNS, renouvellements, certificats, secrets. Je n’assure plus le service',
          ],
          skillsIntro:
            'Avant de pouvoir confirmer ce mode à la livraison, tu attestes savoir gérer les six points ci-dessous. Le mode dépositaire existe parce que ces tâches sont fastidieuses. Si tu coches sans les connaître, ton site peut casser sans avertissement, et je ne le dépannerai pas gratuitement.',
          skillsHeading: 'Tu sais gérer :',
          skills: [
            'Enregistrements DNS (A, CNAME, MX, TXT) chez mon registrar',
            'Déploiements Cloudflare Pages (env, domaine, rollback)',
            'Migrations et exports D1 (SQLite, secrets de connexion)',
            'Resend (SPF, DKIM, DMARC) pour mon domaine',
            'Rotation des clés API et secrets HMAC',
            'Admin GitHub (collaborateurs, branches, déploiements)',
          ],
          cost: 'Gratuit. Réservé aux gens autonomes côté ops.',
          autonomy:
            "Tu peux migrer ou tout reprendre à n'importe quel moment, sans question. Rien à dénouer.",
        },
      ],
    },

    assets: {
      title: 'Ce qui te revient',
      sub: 'La liste exacte de ce qui t’est transféré. C’est pareil dans les deux modes : seul change le moment où ça t’atterrit dans les mains.',
      items: [
        {
          h: 'Le code',
          p: 'Repo Git complet (GitHub), historique inclus. Transféré à ton compte ou cloné dans le tien.',
        },
        {
          h: 'Le nom de domaine',
          p: 'Enregistré chez OVH, Namecheap ou le registrar que tu choisis. Tu détiens le code de transfert.',
        },
        {
          h: "L'hébergement",
          p: 'Cloudflare Pages : soit le projet est transféré à ton compte Cloudflare, soit je te fournis les instructions pour rebâtir le déploiement chez toi.',
        },
        {
          h: 'La base de données',
          p: 'Cloudflare D1 : export complet au format SQLite, livré chiffré. Tu peux la rebrancher sur un nouveau déploiement en une commande.',
        },
        {
          h: 'Le service de courriels',
          p: 'Resend : accès au compte transféré, enregistrements SPF/DKIM documentés pour ton domaine.',
        },
        {
          h: 'Les secrets',
          p: "Toutes les clés (HMAC, jetons d'API) sont régénérées à la livraison. Tu pars avec des secrets neufs et je n'ai plus accès.",
        },
        {
          h: 'La documentation',
          p: 'Un README de 2 pages : comment déployer, comment ajouter un champ, qui contacter pour quoi. Plus le tag git `v1.0-handoff`.',
        },
      ],
    },

    ritual: {
      title: 'Le rituel de transfert',
      sub: 'À quoi ressemble la journée de livraison : court, concret, sans surprise.',
      steps: [
        {
          h: '1. Confirmation (1 semaine avant)',
          p: "Je t'écris : on confirme le mode (« Tout à toi » ou « Je m'en occupe »), tu me donnes le compte cible (GitHub, registrar, Cloudflare) si on bascule en « Tout à toi ».",
        },
        {
          h: '2. Session de 30 minutes',
          p: 'Un appel court (ou par écrit, à ton choix) : on passe la liste de vérification ensemble, élément par élément. Tu signes une acceptation simple.',
        },
        {
          h: '3. Tag final',
          p: 'Je marque le commit final avec `v1.0-handoff` et ton nom. Le repère reste pour de bon dans l’historique git.',
        },
        {
          h: '4. Courriel récap',
          p: "Tu reçois un courriel avec tous les identifiants, liens et procédures. Tout ce qu'il te faut pour continuer seul (ou avec un autre dev).",
        },
        {
          h: '5. Garantie de 90 jours',
          p: "Pendant 90 jours après la livraison, je règle gratuitement tout bogue introduit par mon code. Au-delà, c'est au tarif horaire, et seulement si tu en redemandes.",
        },
      ],
    },

    dormancy: {
      title: 'Et si je deviens injoignable?',
      body: "C'est la situation à laquelle « Je m'en occupe » doit résister. Si je ne réponds pas à un courriel dans les 30 jours, une procédure publiée te permet de prendre la pleine propriété toi-même, unilatéralement. La page « Liste de vérification du transfert » contient la procédure exacte (tu peux l'imprimer). Tu n'as rien à demander à personne.",
    },

    faqs: {
      title: 'Questions courantes',
      items: [
        {
          q: "Et si je choisis « Je m'en occupe » et je ne paie pas le renouvellement?",
          a: "Le mode bascule vers « Tout à toi » et ton site continue de rouler. Je transfère les comptes à ton nom, je t'envoie les instructions, et c'est fini, comme si tu avais choisi « Tout à toi » dès le début.",
        },
        {
          q: 'Les forfaits annuels couvrent quoi exactement?',
          a: "Ça dépend du forfait. Veille (120 $/an) couvre le coût du domaine (~15 $/an, au prix coûtant), le monitoring de santé du site, les correctifs de sécurité et les mises à jour des dépendances. Entretien (400 $/an) ajoute 2 heures de petites retouches par année (changer un texte, ajuster une couleur, ajouter un champ simple) et la file prioritaire. Au-delà, je facture 75 $/h, et on s'entend avant que je commence.",
        },
        {
          q: 'Est-ce que je peux changer de mode plus tard?',
          a: "Oui, dans les deux sens, gratuitement. Le mode est confirmé à la livraison mais ce n'est pas un contrat à vie.",
        },
        {
          q: 'Et si tu vends ta pratique ou tu arrêtes?',
          a: "Mon engagement : si j'arrête ce projet parallèle, je passe tous les clients « Je m'en occupe » en « Tout à toi » avant de fermer, sans frais. Je n'ai pas l'intention de vendre. C'est une pratique solo qui n'existe pas sans moi.",
        },
      ],
    },

    cta: {
      title: 'Tu peux décider à la fin',
      body: 'Le mode se choisit à la livraison, pas maintenant, et tu peux toujours le changer. Décris ton problème ; on verra le reste ensemble.',
      intakeCta: 'Ouvrir le formulaire →',
      pricingCta: 'Voir les prix',
      journeyCta: 'Voir le parcours complet (les 12 étapes) →',
    },
  },
}

const EN: Copy = {
  langCode: 'en-CA',
  langSwitchLabel: 'FR',
  langSwitchHref: '/',

  skipToContent: 'Skip to main content',
  langNavLabel: 'Language selection',
  brandHomeLabel: 'marc.portal, home',
  nav: {
    menu: 'Menu',
    signIn: 'Sign in',
    signOut: 'Sign out',
    mySessions: 'My requests',
    adminConsole: 'Console',
    viewAsUser: 'View as user',
    exitPreview: 'Exit preview',
    sections: {
      projects: 'Projects',
      how: 'How it works',
      pricing: 'Pricing',
      vibe: "What I do / don't",
      about: 'About',
    },
  },

  brandTitle: '№ 01 · Marc, Québécois dev',
  tabAway: '👋 come back · Marc',
  metaDescription:
    'Marc, a Québécois dev. Evenings and weekends, I help people solve everyday problems with code. Everything runs async, no meetings, at your pace.',

  hero: {
    headline: 'I build small apps that take a weekly chore off your hands. From $750.',
    body: "You've got a thing that nags you every week. Not the end of the world, but stubborn enough to deserve fixing.",
    closer: 'Tell me about it.',
    who: 'I’m Marc, a developer. Rather tackle it yourself? I’ll walk you through it, free.',
    cta: 'Describe your problem →',
    ctaWaitlist: 'Join the waitlist →',
    ctaLoggedIn: 'Tell me about your problem →',
    mySessionsLink: 'View my requests',
    // Live count of open build slots (the cap is 2). Loading state shows the
    // neutral label until /api/capacity answers, so the pill never flashes a
    // wrong number.
    slotOpen: (n: number) => (n > 1 ? `${n} slots open` : '1 slot open') + ' right now',
    slotOpenLoading: 'Open for projects',
    slotFull: 'currently full, waitlist open',
  },

  how: {
    eyebrow: 'Four steps',
    title: 'How it works',
    fullJourneyCta: 'See the full journey (all 12 steps) →',
    journeyCard: {
      eyebrow: 'want to see the whole thing?',
      title: 'The full journey, step by step',
      body: 'The 4 big moments above break down into 12 concrete steps. The detail: who does what, in how much time, at what point.',
      stats: [
        { val: '6 / 12', label: 'steps on your side' },
        { val: '≈ 20 min', label: 'your total time' },
        { val: '0', label: 'phone calls' },
      ],
      cta: 'See all 12 steps →',
    },
    steps: [
      {
        num: '01',
        title: 'You describe your problem',
        body: 'You fill out a guided form. No call to schedule. It saves itself as you go, so you can close the tab and come back to a saved draft whenever you like.',
      },
      {
        num: '02',
        title: 'I reply within 72h',
        body: "Yes, no, or 'tell me more.' I read every form myself. No AI between you and me.",
      },
      {
        num: '03',
        title: 'You watch the work live',
        body: "A clickable demo by day two. Progress is written straight into the portal, so there's no status meeting to schedule.",
      },
      {
        num: '04',
        title: 'I ship',
        body: 'The project becomes a public page, with one round of polish included in the price. You can hide the names and the numbers if you want.',
      },
    ],
  },

  featured: {
    eyebrow: 'shipped work',
    title: 'What I ship',
    sub: 'Behind each card, a real project in production you can go test right now: production code doing a real job for real people.',
    seeAll: 'See all projects →',
    galleryCard: {
      eyebrow: 'want to see everything?',
      title: 'The full gallery, every project',
      body: 'Beyond the three cards above, the gallery filters by tier and by status. Each card opens the project detail with the live version embedded.',
      cta: 'See all projects →',
    },
    inviteCard: {
      title: 'Your project could be here',
      cta: 'Start your project →',
    },
    loading: 'Loading…',
    openBuild: 'Try the app ↗',
    untitled: 'Untitled project',
    currentBuildLabel: 'Live version',
    noBuildYet: 'No live version yet',
    tierPrefix: 'Tier',
    emptyTitle: 'The first project lands here very soon.',
    emptyBody:
      'No published projects yet, the gallery is new. You can still see how it works, or open the first one through the portal.',
    emptyCta: 'Describe your problem →',
    errorTitle: 'Can’t load the projects right now.',
    errorBody: 'You can still open the full gallery, or write through the portal.',
  },

  featuredTestimonials: {
    eyebrow: 'social proof',
    title: 'People who’ve worked with me',
    sub: 'Short vouches, submitted by actual collaborators. I read before they ship and may tighten the wording, but the substance is their voice.',
    writeOne: 'Worked with me? Write a vouch →',
    galleryCard: {
      eyebrow: 'want to read everything?',
      title: 'All vouches, on one page',
      body: 'The full list lives on /vouches: chronological, unfiltered, with each person’s name and link.',
      cta: 'See all vouches →',
    },
  },

  vibe: {
    eyebrow: 'catch the vibe',
    title: 'What I do, what I don’t',
    body: "Read this before filling out the form. If it matches, we'll get along. If not, no drama. There are plenty of other devs who do other things.",
    do: {
      title: 'I do',
      items: [
        'Boring everyday ideas: invoices, forms, tracking',
        'Automation of any kind',
        'Coordination for small teams or volunteers',
        'Portfolios, discovery sites',
      ],
    },
    dont: {
      title: "I don't",
      items: [
        'Calls, meetings, scheduled video',
        'Urgent bug fixes or 24/7 support',
        'Changing the plan halfway through',
        'Work that goes nowhere',
      ],
    },
  },

  bringAnything: {
    eyebrow: 'no idea too small',
    title: 'Bring me anything',
    body: 'Small, weird, half-formed: send them all. Sorting is my job. Yours is describing what’s been rattling around in your head.',
    examplesTitle: 'The kind of ideas I take',
    scrollHint: 'drag to see more →',
    exampleGroups: [
      {
        label: 'Tier 0 · Free',
        items: [
          'The shared-driveway snow rotation: whose turn to shovel this week',
          'A family potluck "who’s bringing what" signup, no account to create',
          'A "days without…" counter: cigarettes, doomscrolling, sugar, whatever',
          'A wheel that settles "what’s for supper" once and for all',
        ],
      },
      {
        label: 'Tier 1 · $750',
        items: [
          'A web form that drops straight into your spreadsheet, no retyping',
          'Your food-truck menu with allergens, a QR code stuck on the counter',
          "A one-page site for your partner's 30th, with a note from each friend",
          'A memorial page with photos for your cat who passed',
        ],
      },
      {
        label: 'Tier 2 · $1,800',
        items: [
          'Your truck voice-notes → a draft invoice waiting for you Sunday morning',
          "A household dashboard: the week's dinners, birthdays, who's got the car",
          'The soccer team’s snack and carpool rotation, texting the parent whose turn it is',
          "A stock tracker for your market stall: what's left, an alert when it runs low",
        ],
      },
      {
        label: 'Tier 3 · $3,600',
        items: [
          'A booking and client-tracking tool for your studio: three staff log in, each sees their own day',
          'A lesson book for your music teacher: students log in, payment reminders go out on their own',
          'A shift board with swap requests, the whole team runs it from their phones',
          'A sensor that flips a light on when the basement takes on water (hardware starts here)',
        ],
      },
      {
        label: 'Tier 4 · $7,500+',
        items: [
          'A members portal for a co-op: roles, payments, shared calendar',
          "A minor hockey league's registration: parents, coaches, refs, each with their own access",
          "A daycare's parent portal: attendance, photos, billing, a staff room",
          'A marketplace linking local producers to the restaurants nearby',
        ],
      },
    ],
    reassure:
      'Too small for my pricing? I’ll show you how to do it yourself (Tier 0, free). Anything else, we talk it through.',
    cta: 'Describe your idea →',
  },

  pricing: {
    recoLabel: 'The sweet spot',
    eyebrow: 'public pricing',
    title: 'What it costs',
    body: 'Prices are listed up front: no “request a quote.” Each tier (price level) links to actual past projects of the same level. You see what it looks like before you submit.',
    asOf: 'Public prices, effective 2026-06-01.',
    disclaimer:
      'The price is locked before we start; if it spills over, that’s on me. Taxes extra where applicable.',
    custodianNote:
      'After delivery, I can keep the site online and up to date, or hand the accounts over so you manage it yourself.',
    custodianNoteHeading: 'After delivery, then what?',
    custodianNoteCta: 'How it ends →',
    rescueNoteHeading: 'Already have something?',
    rescueNote:
      'An AI-generated app that keeps crashing, a site left half-done, old code nobody wants to touch. I look at what’s wrong, then fix it or bring it up to date.',
    rescueNoteCta: 'Describe what you have →',
    hardwareNoteHeading: 'Bringing hardware into it?',
    hardwareNote:
      'Anything involving a physical device (a sensor, a Raspberry Pi, a screen on the wall) starts at Tier 3. The parts, the wiring and the on-site testing put it past a pure-software job.',
    communityNoteHeading: 'For a non-profit organization (NPO) or a community project?',
    communityNote:
      'Twenty percent off any paid tier (1–4). I take it off myself when I read your request, so there’s no coupon to hunt for. The $250 written quote and the yearly “I handle it” plan stay at full price.',
    communityPromoLabel: '−20%',
    communityPromoBody: 'Non-profit organizations (NPOs) and community projects, on tiers 1–4.',
    communityChip: '−20% NPO',
    moreInfoLabel: 'More details',
    tiers: [
      {
        name: 'Tier 0',
        price: 'Free',
        scope:
          'Your problem is too small to hire a dev. I redirect you to a similar pattern (a ready-made recipe) or a no-code template.',
        example:
          'e.g. the shared-driveway snow rotation, or a family potluck signup: pick a recipe, you’re done.',
        after: 'no payment',
      },
      {
        name: 'Tier 1',
        price: '$750',
        scope:
          'One clear deliverable (a form, a small page) that runs without a login. Hosted, handed over, paid as a single payment at the start.',
        example: 'e.g. a web form that drops straight into your spreadsheet, no retyping.',
        after: 'one payment',
      },
      {
        name: 'Tier 2',
        price: '$1,800',
        scope:
          'A small tool. A few screens, some data, maybe one login. Paid in two equal payments: $900 to start, $900 at delivery.',
        example: 'e.g. your truck voice-notes turned into a Sunday-morning draft invoice.',
        after: '2 payments of $900',
        anchor: true,
      },
      {
        name: 'Tier 3',
        price: '$3,600',
        scope:
          'A tool that lasts. A real data model, a login, multiple users. Paid in 2 or 3 payments, fixed before we start.',
        example:
          'e.g. a booking and client-tracking tool for your studio: three staff log in, each sees their own day.',
        after: '2 or 3 payments',
      },
      {
        name: 'Tier 4',
        price: 'from $7,500',
        scope:
          'A platform. Bigger, multi-role. Quoted once I’ve read your request. The payment schedule is part of the quote.',
        example:
          'e.g. a member portal for a co-op: roles, payments, a shared calendar, all in one place.',
        after: 'quoted',
      },
    ],
  },

  cta: {
    eyebrow: 'ready?',
    title: 'Describe your problem',
    body: "Free account. No call. I read every form myself and reply within 72h: yes, no, or 'tell me more.'",
    button: 'Create your account and describe your problem →',
    buttonLoggedIn: 'Tell me about your problem →',
    micro: "If I'm full, you can still create an account and join the waitlist.",
  },

  stickyCta: {
    label: 'Describe your problem',
    short: 'Describe →',
    ariaLabel: 'Describe your problem, open the form',
    farLabel: 'Almost there →',
    dismissLabel: 'Hide',
    pebbleAriaLabel: 'Describe your problem, back to the form',
  },

  themeToggle: {
    label: 'Theme',
    day: 'Day',
    night: 'Night',
  },
  accentToggle: {
    label: 'Accent',
    sage: 'Sage',
    violet: 'Violet',
  },

  napkin: {
    eyebrow: 'on a napkin',
    title: 'Sketch me the problem',
    instruction: 'A box, two arrows, a word, anything that helps me understand.',
    descLabel: 'In one sentence, what is it?',
    descPlaceholder: "e.g. 'My café wants to know who works which shifts.'",
    loadingCanvas: 'Loading the whiteboard…',
    homeTeaser: 'Prefer to draw? The napkin lives in the form →',
    formTeaser: 'Words not landing? Sketch it →',
    formReopen: 'Sketch attached, view or edit →',
    formHide: 'Hide the sketch',
    formRemove: 'Remove the sketch',
    pillView: 'View sketch',
    sceneOpen: 'Open the interactive sketch →',
    sceneHide: 'Hide the interactive sketch',
    editOpen: 'Redo the sketch ↻',
    editSave: 'Save',
    editSaving: 'Saving…',
    editCancel: 'Cancel',
    editError: "Couldn't save the sketch. Try again.",
    replayPlay: 'Replay the sketch ▶',
    replayDrawing: 'Drawing…',
    sceneError: "The whiteboard didn't open.",
    imageUnavailable: 'Sketch unavailable.',
  },

  media: {
    voice: {
      record: 'Record a voice note',
      recording: 'Recording',
      stop: 'Stop',
      rerecord: 'Re-record',
      cancel: 'Cancel',
      retry: 'Try again',
      working: 'One sec…',
      error:
        "Couldn't reach the microphone. Check the browser permission, or just type it instead.",
    },
    compose: {
      voiceTrigger: '🎙 Voice note',
      sketchTrigger: '✎ Sketch',
      voiceConsent:
        'Uses your microphone. The clip is attached to this message and transcribed so it stays searchable.',
      voiceAttach: 'Attach voice note',
      sketchAttach: 'Attach sketch',
      sketchCancel: 'Cancel sketch',
      sketchHint:
        'A quick scribble often says more than a paragraph. It attaches straight to your message.',
      voiceChip: 'Voice note',
      sketchChip: 'Sketch',
      processing: 'Adding…',
    },
    thread: {
      voiceLabel: 'Voice note',
      transcriptLabel: 'Transcript',
      transcriptPending: 'Transcript unavailable.',
      sketchLabel: 'Sketch',
      sketchOpen: 'Open the sketch',
      sketchClose: 'Hide the sketch',
      sketchLoadError: "The sketch couldn't load.",
      sketchRetry: 'Try again',
    },
    intake: {
      voiceTeaser: 'Rather say it out loud? Record a voice note →',
      voiceReopen: 'Voice note recorded, review →',
      voiceHide: 'Hide the voice note',
      voiceRemove: 'Remove the voice note',
      voiceConsent:
        'Uses your microphone. The clip is transcribed on Cloudflare and immediately discarded. Only the text below is kept with your request.',
      voiceUse: 'Transcribe it',
      title: 'Say the problem out loud',
      transcriptLabel: 'What I heard (edit if needed)',
      transcriptPlaceholder: 'Your transcribed words appear here…',
    },
  },

  projectsFilter: {
    tierLabel: 'Tier',
    statusLabel: 'Status',
    all: 'All',
    clear: 'Reset',
    emptyAfterFilter: 'No projects match. Try another filter.',
    statusLabels: {
      draft: 'draft',
      triage: 'triage',
      active: 'active',
      shipped: 'shipped',
      // "declined" is the single EN word for this state everywhere a
      // visitor can see it (SessionWhatsNext, AdminToday, MyData agree) —
      // the enum stays `rejected` in the DB, the label does not.
      rejected: 'declined',
    },
  },

  inlineTeaser: {
    eyebrow: 'start here',
    title: "Pick the kind of problem, I'll take it from there",
    sub: "One click and you'll skip the 'project type' step in the form. You can change your mind later.",
    types: {
      paperasse: 'Paperwork to automate',
      suivi: 'Tracking (clients, inventory, projects)',
      coordination: 'Coordination (team, volunteers, neighbours)',
      autre: 'Other, describe it in your own words',
      rescue: 'Fix something that already exists',
    },
    cta: 'Continue →',
    moreTypes: 'something else?',
  },

  faq: {
    eyebrow: 'frequently asked',
    title: 'Questions that come up',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    // Stable slugs shared with FR so /#faq-price works in either language.
    // Order must match `items` below.
    slugs: ['price', 'diy-ai', 'timeline', 'result', 'unclear', 'ownership', 'bring-own'] as const,
    items: [
      {
        q: 'Is the price really that price?',
        a: "Yes. Tier 0 is $0 and exists so we can see if we're a fit. Tiers 1–3 are fixed-price quoted before we start, and I won't go past the quote without a conversation first. No surprise invoice. The official receipt comes from Stripe: that's normal, it's my payment processor.",
      },
      {
        q: "Couldn't I just build this myself with an AI app builder?",
        a: "For a Tier 0 problem, you probably can, and I'll point you to a builder or a template for free, which is what Tier 0 is for.</p><p>For anything bigger, the building was never the hard part. An AI builder needs you to know exactly what to ask it, and most people don't yet. It gets you a quick demo, then leaves you stuck on the login that half-works, the data that goes missing, the hosting, the domain. What you pay me for is a fixed price, a data model that holds up when it's really used, and a name that's accountable when something breaks months later. Already stuck with a half-working AI build? That's a <a href=\"/en/intake\">rescue</a>: I look at it and tell you straight whether it's worth fixing. If your idea is small enough that none of that bites, use the builder, I'll tell you so honestly.",
      },
      {
        q: 'What if it takes longer than expected?',
        a: "If I run over, that's on me: same rule that lives under the pricing grid. If what you want changes mid-flight (you're adding new things), we pause, look at it, and decide together: adjust the quote or cut.",
      },
      {
        q: "What if I don't like the result?",
        a: "You see a testable demo at every step, not just at the end. If halfway through you realize it's not what you wanted, we stop. I bill for the work done to date, not a penny more. No obligation to finish.",
      },
      {
        q: "I don't know exactly what I want. Is that ok?",
        a: 'It\'s expected. Describe it the way it comes, in your own words. Don\'t pre-filter. If it sounds too small, too weird, or not "professional enough," write it anyway. I decide what fits. My job is to ask the right questions and put a concrete version in front of you to react to.',
      },
      {
        q: 'Who owns the code at the end?',
        a: "Yours either way. Two modes: 'All yours' (the code, the domain and the accounts are in your name from day 1) or 'I handle it' (I keep the logins and hand them over whenever you ask, free, in about a week). Neither traps you. <a href=\"/en/handoff\">See how it ends →</a>",
      },
      {
        q: 'Can I bring my own designs or mockups?',
        a: 'Please do. Figma, Sketch, napkin sketch, all welcome. Otherwise, I propose a simple visual direction and we adjust together.',
      },
    ],
  },

  about: {
    eyebrow: 'who I am',
    title: 'About',
    body: "I've been a dev for about ten years. Full-time day job (37.5h/week), a family, and a desire to help small businesses and people around me simplify their lives without paying an agency. The portal is what makes that possible, for both of us.",
    body2:
      'It’s one person making the calls, with just enough automation to handle the logistics. It stays small on purpose, so it fits in my evenings without taking over yours.',
    portraitAlt: 'Marc',
    githubLabel: 'GitHub',
  },

  footer: {
    contact: {
      pre: 'Contact: ',
      link: 'ask a question',
      mid: ' or ',
      link2: 'start a request',
      post: '.',
    },
    share: {
      pre: 'Share marc.portal',
      copy: 'copy link',
      copied: 'Link copied ✓',
      nativeText: 'Marc, Québécois dev. Evenings, I help solve everyday problems with code.',
    },
    legal: 'Hosted in Canada · Bill 25 · OQLF',
    copyright: '© Marc 2026',
    mapLabel: 'Site map',
    otherLangAria: 'FR, lire ce site en français',
  },

  sectionRail: {
    navLabel: 'Page index',
  },
  scrollProgress: {
    stamp: 'READ',
  },

  featureMapLink: {
    dot: (feature: string) => `Filter the site map to “${feature}”`,
    folio: (feature: string) => `Filter the site map to ${feature}`,
    mast: (folio: string, feature: string) => `${folio}, filter the site map to ${feature}`,
  },

  runbook: {
    progress: (done: number, total: number) => `${done} of ${total} done`,
    viewLabel: 'View',
    summary: 'Summary',
    detail: 'Detailed',
    markDone: (title: string) => `Mark “${title}” done`,
    dependsOn: (step: string) => `Depends on step ${step}`,
    collapse: '— Collapse',
    expand: '+ Details',
    why: 'Why',
    how: 'How',
    gotcha: 'Gotcha',
    verify: 'Verify',
    parallel: {
      lede: 'Two parallel tracks. Checking a dev step (A) “unblocks” the visitor step (B) that depends on it — red rows are silent breakage waiting to happen.',
      sharedView: 'Shared view',
      collapseAll: 'Collapse all',
      expandAll: 'Expand all',
    },
  },

  pullQuote: {
    body: 'I’ll always be straight with you about your project, even when the answer is “save your cash.”',
    attribution: 'Marc',
  },

  engagement: {
    statusBarLabel: 'Engagement stage',
    demoNotice: 'EXAMPLE · engagement in progress',
    startedOn: 'started on',
    backHome: '← Back home',
    stages: {
      triage: 'Triage',
      planning: 'Plan',
      building: 'Build',
      review: 'Review',
      shipped: 'Shipped',
    },
    preview: {
      title: 'Testable preview',
      iframeTitle: 'Live preview of the deliverable',
      notDeployedYet:
        'Not deployed yet. The preview appears here from day 5 (typical Tier 2 engagement).',
    },
    thread: {
      title: 'Engagement thread',
      body: 'All the communication holds here, in chronological order. Nobody has to dig through email or book a meeting to find out where things stand.',
      label: 'Chronological messages between Marc and the client',
      authors: { marc: 'Marc', client: 'Client', system: 'System' },
      types: {
        update: 'update',
        decision: 'decision',
        question: 'question',
        system: 'system',
      },
    },
    notFound: {
      title: 'Engagement not found',
      body: "This URL doesn't match any public engagement. If you're a client, check your link. Otherwise, back to home.",
    },
  },

  tier0: {
    pageTitle: 'Tier 0 · free tools for smaller problems',
    metaDescription:
      'Free patterns for everyday problems too small to hire a dev: snow rotation, RSVP, hours tracking, neighbour lending.',
    backHome: '← Back home',
    folio: (n: string) => `№ ${n} — self-serve`,
    stampLabel: 'FREE',
    stampSub: 'NO ACCOUNT',
    eyebrow: 'Tier 0 · self-service · free',
    title: "Your problem is too small to hire a dev. Here's how to handle it yourself",
    intro:
      "No shame. If your budget is under $750 and your problem looks like one of these cases, here's the recipe. You don't need to buy anything and you don't need me.",
    problemLabel: 'The problem',
    recipeLabel: 'The recipe',
    growBack:
      "If one of these patterns isn't enough anymore, your problem grew. Good news: it's probably Tier 1 or 2 now. Tell me about it.",
    intakeCta: 'My problem grew → open the form',
    communityNote: 'Nonprofit or community project?',
    communityNoteBody: 'The paid tiers are 20% off (see the pricing grid).',
    communityNoteLink: 'See community pricing →',
  },

  intake: {
    pageTitle: 'Describe your problem · form',
    metaDescription:
      "Intake (project request) form for Marc's side-practice. Async, at your pace. Auto-save. Reply within 72h.",
    backHome: '← Back home',
    mast: {
      eyebrow: 'Session intake',
      title: 'You’re describing a problem',
      lead: 'This isn’t a contact form. Filling it out opens a working session: a private thread where we take your problem from rough idea to a clear answer. Nothing sends until you submit, and every field autosaves as you type.',
    },
    draftPrompt: {
      title: 'A draft is saved',
      body: 'You started a request on this device. Pick up where you left off, or start over.',
      continueBtn: 'Continue draft',
      freshBtn: 'Start fresh',
      summary: (savedAt: string) => `Last edited: ${savedAt}.`,
    },
    capacity: {
      atCap:
        "Both build slots are full right now. You can still submit; I'll keep your place in the queue and reply as soon as a build wraps up.",
    },
    steps: {
      vibe: 'We agree',
      account: 'Account',
      type: 'Type',
      form: 'Details',
      confirmation: 'Received',
    },
    vibe: {
      eyebrow: 'first things first',
      confirm: "I've read it, it matches, I want to continue.",
      // Quirky swap-in shown after the visitor ticks the box — same
      // checkbox, warmer text. Non-blocking: the CTA always works.
      ackThanks: '✓ Thanks for reading, you got the vibe.',
      cta: 'Continue →',
    },
    account: {
      eyebrow: 'free account',
      title: 'I just need an email',
      body: "That's it. No password while you fill the form. If you come back later, I'll send a sign-in link by email to resume. No account to create, no password to invent. Your draft auto-saves on every field.",
      emailLabel: 'Email',
      nameLabel: 'First name (optional)',
      namePlaceholder: 'Marie',
      hint: 'Marc reads every form himself. No spam, no resale.',
      autosaveNote: '✓ No pressure, your draft will be here if you come back.',
      autosaveOff: 'Your browser blocks local saving: keep this tab open until you submit.',
      ctaDisabledHint: 'Enter a valid email to continue.',
      cta: 'Continue →',
      alreadyHaveAccount: 'Already have an account?',
      signIn: 'Sign in →',
      signedInAsEyebrow: 'signed-in account',
      signedInAsTitle: 'Signed in as',
      signedInAsBody:
        "This request will be tied to your account. You'll be able to reopen and edit it in your requests.",
      signedInAsCta: 'Continue with this account →',
      signedInAsSwitch: 'Use a different email',
    },
    typePicker: {
      eyebrow: 'what kind of problem',
      title: 'What kind of problem?',
      body: "Pick the closest one. If nothing matches, choose 'other': Marc reads it personally and reroutes if needed.",
    },
    form: {
      eyebrow: 'the details',
      autosaved: '✓ Auto-saved on every field',
      autosaveOff: 'Your browser blocks local saving: keep this tab open until you submit.',
      back: '← Change type',
      continue: 'Submit →',
      needsInput: 'Write a few words, sketch it, or leave a voice note to submit.',
    },
    confirmation: {
      stamp: 'RECEIVED',
      savePdf: '↓ Save the brief as PDF',
      handoffModeLabel: 'Management preference',
      eyebrowAccepted: 'received',
      eyebrowWaitlist: 'received · waitlist',
      titleAccepted: "Thanks, it's received.",
      titleWaitlist: "Thanks, you're on the waitlist.",
      bodyAccepted: 'I read every form myself. No AI between you and me.',
      bodyWaitlist:
        "Both my build slots are full right now, which is my cap, to protect my family time. Your request is saved and holds its place in the queue. I'll write as soon as a build wraps up, usually a few weeks.",
      sla: "I reply within 72 h, by email: yes, no, or 'tell me more.'",
      summaryTitle: 'What you sent me',
      summaryTitleAdmin: 'What the client sent',
      summaryEmail: 'Email',
      summaryName: 'First name',
      summaryType: 'Problem type',
      summarySubmittedAt: 'Submitted on',
      summaryAnswers: 'Your answers',
      summaryAnswersAdmin: 'Their answers',
      startOver: 'Start a new form',
      submitting: 'Sending…',
      submitError:
        'Connection hiccup while sending your request. Your draft is saved, try again in a moment.',
      sessionLinkLabel: 'See your session →',
      sessionLinkHint: 'Your request is saved. You can follow it and reply here.',
      sessionEditHint: 'You can edit your answers anytime from your portal ("My sessions").',
      magicLinkSentTitle: 'Check your email to finish',
      magicLinkSentBody: (email: string) =>
        `I sent a sign-in link to ${email}. Open it to access your session. It expires in 30 minutes.`,
      magicLinkAgain: "Didn't get it? Resend the link",
      magicLinkResent: 'Link resent — check your email.',
      magicLinkResendError: "That didn't send. Try again in a moment.",
      parkedStripHint: 'Your form is parked, it kicks off as soon as you sign in.',
    },
  },

  sessionAdvancements: {
    heading: 'Build advancements',
    titleFor: (name: string) => `${name}: the project story`,
    subtitle:
      'The steps of this project, from the first demo to today. Each entry is a real build you can open and try.',
    loading: 'Loading…',
    empty: 'No advancements posted yet.',
    loadError: "Couldn't load the advancements.",
    currentLabel: 'Current build',
    formEyebrow: 'Post an advancement',
    formLabel: 'Title',
    formLabelPlaceholder: 'Rev 1 · first testable demo',
    formBody: 'Description',
    formBodyPlaceholder: "What changed in this build, what's worth poking at.",
    formIframePath: 'Iframe path (optional)',
    formIframePathPlaceholder: '/me, /projects, etc.',
    formIframePathHint:
      'Site-relative (starts with /). Empty = deploy root. Used to focus the iframe on the most relevant page.',
    formBuildUrl: 'Build URL (optional)',
    formBuildUrlPlaceholder: 'https://marcportal.com/projects',
    formBuildUrlHint:
      'For a build hosted elsewhere (different repo or Cloudflare project). Empty = auto-stamp on the portal’s next deploy.',
    formFlags: 'Visibility',
    flagAllowedForPublic: 'Visible publicly',
    flagShowInConversation: 'Show in the conversation',
    flagShowAsCurrentBuild: 'Pin as "current build"',
    flagPhonePreview: 'Phone-shaped preview on the card',
    formSubmit: 'Post',
    formSubmitting: 'Posting…',
    formStampHint: 'The Cloudflare URL and commit are added automatically on the next deploy.',
    formError: 'Failed, try again.',
    retry: 'Try again',
    save: 'Save',
    saving: 'Saving…',
    doneEditing: 'Done',
    editEntry: 'Edit',
    deleteEntry: 'Delete',
    confirmDelete: (label: string) => `Delete advancement "${label}"? This can't be undone.`,
    pillPublic: 'public',
    pillInThread: 'thread',
    pillPendingStamp: 'awaiting build',
    viewBuild: 'View this build →',
    hideBuild: 'Hide preview',
    openInNewTab: 'Open in new tab ↗',
    buildHint:
      'Live preview of the deployment at this step (Cloudflare Pages). If the preview stays blank, open it in a new tab.',
    commitLabel: 'commit',
    iframeTitle: 'Build preview',
    timelineLabel: 'Advancement posted',
    shareHeading: 'Public share link',
    shareCopy: 'Copy link',
    shareCopied: 'Copied ✓',
    shareCta: 'Share',
    shareCtaHint: 'See the preview that will show up in Slack, iMessage, etc.',
    shareModalTitle: 'Share this project',
    shareModalSub:
      "Here's the preview people will see when this link is pasted into Slack, iMessage, etc.",
    sharePreviewAlt: 'Share card preview',
    shareClose: 'Close',
    shareNative: 'Share…',
    scrubber: {
      title: 'Rewind the project',
      eyebrow: 'time machine',
      sub: 'Each step reopens the build from that moment. Drag, or hit play.',
      prev: 'Previous',
      next: 'Next',
      play: 'Play',
      pause: 'Pause',
      stepLabel: (i: number, total: number) => `Step ${i} of ${total}`,
      ariaTrack: 'Step timeline',
      keyboardHint: 'Arrows ← / → to step, Space to play/pause.',
    },
    testimonials: {
      eyebrow: 'vouches',
      heading: 'Words from people who touched this project',
      empty: 'No vouches for this project yet.',
      ctaTitle: 'Did you touch this project?',
      ctaBody:
        'If Marc helped on this specific project, say it in a few sentences, it’ll appear here.',
      ctaButton: 'Write a vouch →',
    },
  },

  projects: {
    folio: (n: string) => `№ ${n} — the gallery`,
    stampLabel: 'SHIPPED',
    eyebrow: 'projects',
    heading: 'Projects in flight',
    headingShipped: 'Shipped projects',
    headingAll: 'Projects',
    intro:
      'The projects I’m publishing, each one alive, with its latest build open for inspection.',
    loading: 'Loading…',
    empty: 'Nothing published yet. Check back soon.',
    error: 'Failed to load projects.',
    retry: 'Try again',
    untitled: 'Untitled project',
    currentBuildLabel: 'Live version',
    noBuildYet: 'No live version yet',
    openCta: 'See the advancements →',
    openBuild: 'Try the app ↗',
    tierPrefix: 'Tier',
    placeholderEyebrow: 'your project here',
    placeholderHeading: 'A slot is waiting',
    placeholderIntro: 'At any tier, a starting line.',
    placeholderT0Cta: 'Browse Tier 0 →',
    placeholderIntakeCta: 'Start my request →',
  },

  showcaseAdmin: {
    sectionHeading: 'Showcased projects',
    sectionHint:
      'When you turn this on, this session appears on /projects with the title and tagline you set here.',
    enabledLabel: 'Publish as a project on /projects',
    titleLabel: 'Project title (optional)',
    titlePlaceholder: 'Truck Notes · voice → invoice',
    taglineLabel: 'Short tagline (optional)',
    taglinePlaceholder: 'Truck voice notes → draft invoice by Sunday morning.',
    titleEnLabel: 'English title (optional)',
    titleEnPlaceholder: 'Truck Notes · voice → invoice',
    taglineEnLabel: 'English tagline (optional)',
    taglineEnPlaceholder: 'Truck voice notes, a draft invoice by Sunday morning.',
    enHint: 'The /en gallery reads these. Left empty, it falls back to the French.',
    tierLabel: 'Tier',
    tierHint:
      'Label on the public gallery card. Changes no price: the tier that drives the "Pay" button is under "Tier & pricing", above.',
    tierOptionNone: 'Unclassified',
    tierOption0: 'Tier 0 · self-service',
    tierOption1: 'Tier 1 · $750',
    tierOption2: 'Tier 2 · $1,800',
    tierOption3: 'Tier 3 · $3,600',
    tierOption4: 'Tier 4 · $7,500+',
    save: 'Save',
    saving: 'Saving…',
    saveError: 'Failed, try again.',
    saved: 'Saved ✓',
    galleryLink: 'See the gallery →',
    previewHeading: 'Share-card preview',
    previewHint:
      "Here's what Slack, iMessage, etc. will show when someone pastes this session's link. The preview reflects the *published* version. Hit save to refresh it.",
    previewDisabledHint:
      'Turn on the showcase and save: the preview will appear here once the session is published.',
    previewOpenInTab: 'Open PNG',
  },

  adminShowcaseOverview: {
    eyebrow: 'showcase · overview',
    title: 'Every showcase, at a glance',
    sub: 'Brand-consistency check before cards go out into the world. Too-long titles, missing taglines, un-tiered sessions: all flagged here.',
    loading: 'Loading…',
    empty: "No showcased sessions yet. Turn on a session's showcase to see it appear here.",
    error: "Couldn't load the showcases.",
    retry: 'Try again',
    editLink: 'Edit →',
    openShare: 'Open share page ↗',
    countSingular: '1 showcase',
    countPlural: (n: number) => `${n} showcases`,
    countWarnings: (n: number) => (n === 1 ? '1 warning' : `${n} warnings`),
    warnings: {
      noTitle: 'No title',
      noTagline: 'No tagline',
      noTier: 'No tier',
      titleLong: 'Title long (>60 chars)',
    },
  },

  journey: {
    pageTitle: 'The full journey, from idea to paid',
    metaDescription:
      'The full journey, step by step: from your first visit to a shipped, paid project. 12 steps. You do half of them. Your total time: ~20 minutes.',
    backHome: '← Back home',
    folio: (n: string) => `№ ${n} — the journey`,
    stampLabel: 'XII STEPS',
    stampSub: 'YOU · ME · BOTH',
    cartoucheKind: 'CHART',
    cartoucheTitle: 'the voyage',
    eyebrow: 'the full journey',
    title: 'From your first visit to a shipped, paid project',
    sub: 'Every step in detail: who makes the move, when, and how long it takes.',
    statYou: 'your moves',
    statYouVal: '6',
    statYouUnit: 'out of 12 steps',
    statTime: 'your total time',
    statTimeVal: '≈ 20',
    statTimeUnit: 'minutes',
    statCalls: 'phone calls',
    statCallsVal: '0',
    statCallsUnit: 'ever',
    actor: { you: 'your move', me: 'my move', both: 'together' },
    legendTitle: 'Legend',
    legendYou: 'you',
    legendMe: 'me (Marc)',
    legendBoth: 'both of us',
    phases: [
      {
        roman: 'I',
        name: 'Discover',
        sub: 'you read, you decide if it fits',
        steps: [
          {
            num: '01',
            actor: 'you',
            duration: '30 s',
            where: 'public page',
            title: 'You land on the site',
            body: 'No account needed. Read the vibe, the public prices, the projects in progress. If nothing matches, you walk away. No charge, no drama.',
          },
          {
            num: '02',
            actor: 'you',
            duration: '5–10 min',
            where: 'portal',
            title: 'You describe your problem',
            body: 'Guided form: your first name and email first, then your problem. Not a call. Auto-save: eat dinner, come back, your draft is right where you left it. You can even sketch a napkin if words fall short.',
          },
          {
            num: '03',
            actor: 'you',
            duration: '1 click',
            where: 'your inbox',
            title: 'A sign-in link lands in your inbox',
            body: 'After you hit Submit. No password to invent: the link creates your free account in one click and drops you back where you were.',
          },
        ],
      },
      {
        roman: 'II',
        name: 'Triage',
        sub: 'I read, I decide, I write back',
        steps: [
          {
            num: '04',
            actor: 'me',
            duration: '≤ 72h',
            where: 'async',
            title: 'I read what you wrote',
            body: 'No AI between you and me. I read every form myself, in French or English. You write in your language, I reply in your language.',
          },
          {
            num: '05',
            actor: 'me',
            duration: 'async',
            where: 'session thread',
            title: 'I reply: yes, no, or "tell me more"',
            body: 'If yes, a fixed-price quote goes in your portal. If no, I redirect you to a free Tier 0 recipe, or to a dev who fits better. In between, I ask my questions.',
          },
        ],
      },
      {
        roman: 'III',
        name: 'Build',
        sub: 'we build together, in the open',
        steps: [
          {
            num: '06',
            actor: 'you',
            duration: '1 min',
            where: 'Stripe',
            title: 'You pay to start',
            body: 'Tier 1: $750 in full. Tier 2: $900 deposit (balance at delivery). Tiers 3-4: first installment (Tier 4 quoted). Official receipt auto-issued by Stripe.',
          },
          {
            num: '07',
            actor: 'me',
            duration: 'from day 2',
            where: 'portal',
            title: 'Testable demo, continuously',
            body: 'I push every day. You click whenever you want to see where we are. No status meeting to wait for. There aren’t any.',
          },
          {
            num: '08',
            actor: 'you',
            duration: 'at your pace',
            where: 'session thread',
            title: 'You watch, comment, course-correct',
            body: 'Everything lives in the session thread. You write when you want. I see it, I reply, I adjust. No lost emails, no Slack to install.',
          },
        ],
      },
      {
        roman: 'IV',
        name: 'Ship',
        sub: 'I deliver, you pay, we choose what’s next',
        steps: [
          {
            num: '09',
            actor: 'me',
            duration: 'at delivery',
            where: 'portal',
            title: 'I ship, and your project becomes a public page',
            body: 'The build goes live. Option: redact your commercial data (client names, numbers) before publishing. You alone decide what’s public.',
          },
          {
            num: '10',
            actor: 'you',
            duration: '1 min',
            where: 'Stripe',
            title: 'You pay the balance',
            body: 'Tier 2: the remaining $900. Tiers 3-4: the next installment. Official Stripe receipt: the one that shows up in your bookkeeping.',
          },
          {
            num: '11',
            actor: 'both',
            duration: '7 days',
            where: 'portal',
            title: 'One round of post-ship tweaks (Tier 2+)',
            body: 'You use it for real for a week. You come back with a small list. I polish. Included in the price.',
          },
          {
            num: '12',
            actor: 'you',
            duration: 'your call',
            where: 'My account page',
            title: 'Handoff or Custodian mode',
            body: 'Take everything in your name (repo, domain, accounts) OR let me hold the keys: Watch ($120/yr) or Care ($400/yr, with 2h/yr of tweaks). Cancel anytime, with an auto-flip to "All yours".',
          },
        ],
      },
    ],
    outro: {
      title: 'That’s it.',
      body: 'Most of your moves take a minute. Everything else happens while you do something else. That’s the deal.',
      cta: 'Describe your problem →',
    },
  },

  vouches: {
    pageTitle: 'Vouches',
    folio: (n: string) => `№ ${n} — testimonials`,
    stampLabel: 'VOUCHED',
    stampSub: 'BY REAL PEOPLE',
    eyebrow: 'testimonials',
    heading: 'A few words from people who worked with me',
    lead: 'The portal is quick to try; these vouches help you decide if the contact fits.',
    empty: 'No vouches published yet. Check back in a few weeks.',
    loadError: "The list of vouches couldn't load.",
    retry: 'Try again',
    relationshipLabels: {
      client: 'Client',
      colleague: 'Colleague',
      friend: 'Friend',
      other: 'Other',
    },
    submitCta: 'Write a vouch →',
    submit: {
      pageTitle: 'Write a vouch',
      heading: 'Worked with me before? Say it in a few sentences.',
      lead: "Short, honest, in your voice. I read before it ships: typos, length, tone. Your email stays private: it's only so I can reach back out if I need to tweak a word.",
      forProjectPrefix: 'You’re vouching about the project ',
      forProjectLink: 'open the project',
      forProjectSuffix: ', it’ll appear on the project page once approved.',
      privacy: 'Your name and your words will be public. Your email will never be displayed.',
      successHeading: 'Got it, thanks.',
      successBody:
        'I read in the next few days. If it’s good as-is, it ships without another step. If I want to tighten a word, I’ll email you.',
      submitAnother: 'Submit another vouch',
      backHome: '← Back home',
      backToProject: '← Back to project',
      fields: {
        nameLabel: 'Your name',
        namePlaceholder: 'Alex Smith',
        emailLabel: 'Your email (private)',
        emailPlaceholder: 'alex@example.com',
        emailHint: 'So I can reach back if I need to adjust. Never shown.',
        relationshipLabel: 'How we know each other',
        bodyLabel: 'Your words',
        bodyPlaceholder: 'What we shipped, what it changed, what it was like working with me…',
        bodyHint: '30 to 600 characters.',
        linkLabel: 'Link (optional)',
        linkPlaceholder: 'https://yoursite.com',
        linkHint: 'Your site, LinkedIn, GitHub, shown next to your name.',
      },
      submitButton: 'Send',
      submitting: 'Sending…',
      errors: {
        rateLimit: 'Too many recent submissions, try again in an hour.',
        invalidName: 'Invalid name: 2 to 80 characters.',
        invalidEmail: 'Invalid email.',
        invalidRelationship: 'Pick an option.',
        invalidBody: 'Your words must be 30 to 600 characters.',
        invalidLink: 'Link must start with http(s):// and be under 200 characters.',
        generic: 'Something broke. Try again?',
      },
    },
  },

  notFound: {
    stamp: 'NOT HERE',
    title: "This page doesn't exist",
    body: "The link you followed points at something that isn't here. Probably an old URL.",
    homeCta: '← Back home',
    intakeCta: 'Start a request →',
    mapEyebrow: 'a corner of the map',
    mapHere: 'you are here… actually, no',
    mapHome: 'Home',
    mapProjects: 'Projects',
    mapAtlas: 'The site map',
  },

  errorBoundary: {
    stamp: 'FUMBLED',
    title: 'Something went sideways',
    body: "This page didn't load. Most likely a deploy raced your navigation. Refresh; if it sticks, write to me.",
    refreshCta: 'Refresh',
    homeCta: '← Back home',
  },
  // Handoff page (moved from Handoff.tsx COPY, copy-lint dry run).
  handoff: {
    pageTitle: 'How it ends',
    folio: `№ ${PAGE_FOLIOS.handoff} · how it ends`,
    stampLabel: 'HANDOFF',
    stampSub: 'NO LOCK-IN',
    checklistLink: 'See the detailed checklist (commands, accounts, step by step) →',
    metaDescription:
      'Two modes at engagement close: All yours, or I handle it. You can switch between them anytime.',
    backHome: '← Back home',
    eyebrow: 'how it ends',
    title: 'You are never trapped',
    lead: 'At delivery, you pick one of two modes: I keep running your site, or you take everything over. You can change your mind anytime.',
    asOf: 'Effective: 2026-06-01.',

    modes: {
      title: 'The two modes',
      sub: 'Same deliverables, same guarantees. Only the question of who holds the keys changes.',
      items: [
        {
          name: 'I handle it',
          id: 'i-handle-it',
          eyebrow: 'default mode · recommended',
          lead: 'I hold the keys and operate your site. You can take them back anytime.',
          bullets: [
            'I hold repo, domain, and accounts in my name (as custodian)',
            'I manage DNS, domain renewals, TLS certificates, security updates',
            'Resend (SPF, DKIM, DMARC), Cloudflare Pages, D1 exports: in my name, on my hook',
            'Two annual plans: Watch (monitoring, security patches, dependency updates) or Care (everything in Watch, plus 2h/yr of tweaks and the priority queue)',
            'Bigger changes: $75/hr, only after you approve',
            "Annual renewal; if not renewed, auto-switch to 'All yours'",
          ],
          cost: 'Watch $120/yr · Care $400/yr (domain + ops included)',
          autonomy:
            "You can switch to 'All yours' anytime, free, in about a week. No exit fee, no questions.",
        },
        {
          name: 'All yours',
          id: 'all-yours',
          eyebrow: 'opt out of custodian',
          lead: 'You take everything at delivery. For people already comfortable with their stack.',
          bullets: [
            "The GitHub repo moves under your account (or your company's)",
            'The domain is registered in your name at the registrar of your choice',
            'Cloudflare (hosting) and Resend (email) accounts are yours',
            "You manage DNS, renewals, certificates and secrets. I'm no longer on the hook",
          ],
          skillsIntro:
            "Before you can confirm this mode at delivery, you confirm you can handle the six items below. Custodian mode exists because these tasks are tedious. If you tick the box without knowing them, your site can break without warning, and I won't fix it for free.",
          skillsHeading: 'You can handle:',
          skills: [
            'DNS records (A, CNAME, MX, TXT) at my registrar',
            'Cloudflare Pages deploys (env, domain, rollback)',
            'D1 migrations and exports (SQLite, connection secrets)',
            'Resend (SPF, DKIM, DMARC) for my domain',
            'Rotating API keys and HMAC secrets',
            'GitHub admin (collaborators, branches, deploys)',
          ],
          cost: 'Free. For people who already own the ops stack.',
          autonomy:
            'You can migrate or take everything over at any time, no questions asked. Nothing to untangle.',
        },
      ],
    },

    assets: {
      title: 'What you get',
      sub: "The exact list of what gets transferred to you. It's the same in both modes; only the timing changes.",
      items: [
        {
          h: 'The code',
          p: 'Full Git repo (GitHub), history included. Transferred to your account or cloned into it.',
        },
        {
          h: 'The domain name',
          p: 'Registered at OVH, Namecheap, or the registrar you pick. You hold the transfer code.',
        },
        {
          h: 'Hosting',
          p: 'Cloudflare Pages: either the project moves to your Cloudflare account, or I give you the instructions to rebuild the deployment in yours.',
        },
        {
          h: 'The database',
          p: 'Cloudflare D1: a full SQLite export, delivered encrypted. You can plug it into a new deployment with one command.',
        },
        {
          h: 'The email service',
          p: 'Resend: account access transferred, SPF/DKIM records documented for your domain.',
        },
        {
          h: 'The secrets',
          p: 'All keys (HMAC, API tokens) are regenerated at handoff. You leave with fresh secrets and I no longer have access.',
        },
        {
          h: 'The documentation',
          p: 'A 2-page README: how to deploy, how to add a field, who to contact for what. Plus the git tag `v1.0-handoff`.',
        },
      ],
    },

    ritual: {
      title: 'The handoff ritual',
      sub: 'What delivery day looks like: short, concrete, no surprises.',
      steps: [
        {
          h: '1. Confirmation (1 week out)',
          p: "I email you: we confirm the mode ('All yours' or 'I handle it'), you give me the target account (GitHub, registrar, Cloudflare) if switching to 'All yours'.",
        },
        {
          h: '2. 30-minute session',
          p: 'A short call (or written, your choice): we walk the checklist together, asset by asset. You sign a simple acceptance.',
        },
        {
          h: '3. Final tag',
          p: 'I tag the final commit `v1.0-handoff` with your name. The tag stays in the git history for good.',
        },
        {
          h: '4. Recap email',
          p: 'You receive an email with all credentials, links, and procedures. Everything you need to continue alone (or with another dev).',
        },
        {
          h: '5. 90-day warranty',
          p: "For 90 days after delivery, I fix any bug introduced by my code, free. After that, it's hourly, and only if you ask.",
        },
      ],
    },

    dormancy: {
      title: 'What if I become unreachable?',
      body: "This is the scenario 'I handle it' must survive. If I don't reply to an email within 30 days, a published procedure lets you take full ownership yourself, unilaterally. The 'Handoff checklist' page has the exact steps (printable), so you don't have to ask anyone.",
    },

    faqs: {
      title: 'Common questions',
      items: [
        {
          q: "What if I pick 'I handle it' and don't pay the renewal?",
          a: "The mode switches to 'All yours' and your site keeps running. I transfer the accounts into your name, I send the instructions, and we're done, as if you'd picked 'All yours' from the start.",
        },
        {
          q: 'What do the annual plans cover, exactly?',
          a: 'Depends on the plan. Watch ($120/yr) covers the domain cost (~$15/yr, pass-through), site health monitoring, security patches, and dependency updates. Care ($400/yr) adds 2 hours of small tweaks per year (change a text, adjust a color, add a simple field) and the priority queue. Beyond that, $75/hr, and we agree on it before I start.',
        },
        {
          q: 'Can I change modes later?',
          a: "Yes, both ways, free. The mode is confirmed at delivery but it's not a lifetime contract.",
        },
        {
          q: 'What if you sell or shut down the practice?',
          a: "My commitment: if I shut down this side business, I switch every 'I handle it' client to 'All yours' before closing, at no charge. I don't plan to sell. This is a solo practice and it doesn't exist without me.",
        },
      ],
    },

    cta: {
      title: 'You can decide at the end',
      body: "You pick the mode at delivery, not now, and you can always change it. Describe your problem; we'll sort the rest together.",
      intakeCta: 'Open the form →',
      pricingCta: 'See pricing',
      journeyCta: 'See the full journey (all 12 steps) →',
    },
  },
}

export const DICT: Record<Lang, Copy> = { fr: FR, en: EN }
