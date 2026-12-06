import { PAGE_FOLIOS } from './lib/folios'
import { formatDwell, formatDate } from './lib/format'
import { VOUCH_LIMITS } from './lib/vouchesApi'
import { QUESTION_LIMITS } from './lib/questionsApi'
import type { NodeKind } from './lib/map/types'
import type { SessionStatus } from './lib/sessionsApi'
import type { VouchRelationship, VouchStatus } from './lib/vouchesApi'
import type { FeatureId } from './lib/features'
import type { MagicLinkSuppressionReason } from './lib/authContext'

export type Lang = 'fr' | 'en'

export type Copy = typeof FR

// The handful of counts the screen-reader summary reads out after a
// tab-visible refresh. Used by adminToday.liveSummary; see the live region in AdminToday's header.
export type LiveCounts = {
  active: number
  triage: number
  unanswered: number
  overdue: number
  sla: number
}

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
    "Marc, dev québécois. Le soir et la fin de semaine, j'aide les gens à régler des problèmes du quotidien avec du code. Tout est async, sans réunions, à ton rythme.",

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
    collapse: 'Replier',
    expand: '+ Détails',
    why: 'Pourquoi',
    how: 'Comment',
    gotcha: 'À surveiller',
    verify: 'Vérifier',
    parallel: {
      lede: 'Deux pistes parallèles. Cocher une étape dev (A) « débloque » l’étape visiteur (B) qui en dépend. Les rangées rouges sont des bris silencieux à venir.',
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
    folio: (n: string) => `№ ${n} : libre-service`,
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
      hint: 'Je lis chaque formulaire moi-même. Aucun pourriel, aucune revente.',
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
      magicLinkResent: 'Lien renvoyé : vérifie ton courriel.',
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
    folio: (n: string) => `№ ${n} : la galerie`,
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
    folio: (n: string) => `№ ${n} : le parcours`,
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
    folio: (n: string) => `№ ${n} : témoignages`,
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
  // from src/components/EmailTestCard.tsx (COPY)
  emailTestCard: {
    title: 'Notifications courriel',
    desc: 'Envoie un exemple de chaque type de courriel à ton inbox, comme un visiteur les recevrait. Données synthétiques, aucune session réelle touchée.',
    langLabel: 'Langue du lot',
    fr: 'FR',
    en: 'EN',
    fire: 'Envoyer le lot',
    sending: 'Envoi en cours… (≈ 8 s)',
    done: (n: number, recipient: string) => `${n} envoyés à ${recipient}.`,
    fail: 'Échec. Voir la console.',
    miss: (n: number) => `(${n} non livré${n > 1 ? 's' : ''})`,
    failed: 'échec',
  },
  // from src/components/ProjectCardPreview.tsx (iframe title)
  projectCardPreview: {
    previewSuffix: 'aperçu',
  },
  // from src/components/FeatureContinue.tsx (COPY)
  featureContinue: {
    tourEyebrow: 'Continue le tour',
    tourHint:
      'Le site fait une boucle : six fonctionnalités, chacune reliée par sa couleur. Suis la pastille pour passer à la suivante.',
    metaEyebrow: 'Les coulisses',
    metaHint:
      'Les pages qui montrent comment le site est bâti et comment tes données sont protégées. Continue, ou reviens à la carte quand tu veux.',
    backHome: 'Retour à l’accueil',
  },
  // from src/components/FirstNameCard.tsx (COPY)
  /**
   * First-name card on /me. Optional field — visitors who don't set one
   * still receive emails (greeting falls back to "Bonjour" / "Hi"). Saved
   * on Enter or on blur; cleared by submitting an empty value.
   *
   * Visual match: same outer chrome as LangPrefCard so the two prefs read
   * as a stacked panel.
   */
  firstNameCard: {
    eyebrow: 'préférences',
    title: 'Comment je devrais t’appeler',
    description:
      'Ton prénom (ou l’équivalent). Je l’utilise dans les courriels. Optionnel. Tu peux laisser vide.',
    label: 'Prénom',
    placeholder: 'ex. Marc',
    loading: 'Chargement…',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    saved: 'Enregistré.',
    cleared: 'Effacé.',
    error: 'Pas pu enregistrer. Réessaie.',
    tooLong: '80 caractères max.',
  },
  // from src/components/intake/ProposalSheet.tsx (COPY)
  proposalSheet: {
    docTitle: 'Dossier de projet',
    preparedFor: 'Préparé pour',
    projectType: 'Type de projet',
    submitted: 'Soumis le',
    place: 'marc.portal · Québec',
    noAnswer: 'Pas de réponse',
  },
  // from src/components/intake/SessionStatusStrip.tsx (COPY)
  sessionStatusStrip: {
    label: 'Étape de la session',
    // « Reçue », pas « Brouillon »: see lib/statusLabel.ts.
    draft: 'Reçue',
    triage: 'Triage',
    active: 'En cours',
    shipped: 'Livré',
    rejected: 'Refusé',
  },
  // from src/components/intake/SessionTierStrip.tsx (COPY)
  sessionTierStrip: {
    label: 'Tier de la session',
    free: 'gratuit',
    quoted: 'sur devis',
    clear: 'Aucun',
  },
  // from src/components/LangPrefCard.tsx (COPY)
  /**
   * Language preference card. Controls which language the portal sends
   * notification emails in (sign-in link, status changes, vouches awaiting
   * moderation, etc.). Independent of the UI language toggle in the header —
   * that one switches the page you're looking at; this one switches the
   * language the inbox will speak to you in.
   *
   * Mounted on:
   *  - /me  (visitor account console)
   *  - /admin (operator console — affects Marc's notification emails)
   *
   * Visual: cream-paper tile matching the surrounding console. Optimistic
   * update: we set local state immediately and roll back on PATCH failure.
   */
  langPrefCard: {
    eyebrow: 'préférences',
    title: 'Langue des courriels',
    description:
      'Quelle langue je devrais parler dans ton inbox ? Tu peux changer d’idée quand tu veux.',
    fr: 'Français',
    frHint: 'Tutoiement, 1 800 $',
    en: 'English',
    enHint: 'Plain “you”, $1,800',
    loading: 'Chargement…',
    saving: 'Enregistrement…',
    saved: 'Préférence enregistrée.',
    error: 'Pas pu enregistrer. Réessaie.',
  },
  // from src/components/Map/FeatureIndex.tsx (COPY)
  featureIndex: {
    eyebrow: 'Filtre actif',
    pages: 'Pages',
    sections: 'Sections d’accueil',
    faq: 'FAQ',
    tabs: 'Dans une session',
    tabsHint: 'Onglets : visibles dans n’importe quelle session.',
    clear: 'Tout afficher',
    surface: 'surface',
    surfacePlural: 'surfaces',
    empty: 'Aucune surface publique pour cette couleur.',
  },
  // from src/components/Map/layers/AdminLayer.tsx (COPY)
  adminLayer: {
    locked: (sections: number, total: number) =>
      `Console opérateur : ${sections} sections, ${total} tuiles. Cachée en vue visiteur.`,
    signIn: 'Se connecter',
  },
  // from src/components/Map/layers/DataLayer.tsx (COPY)
  dataLayer: {
    mapLabel: 'Flux de données',
    listLabel: 'Flux de données (liste)',
  },
  // from src/components/Map/layers/JourneysLayer.tsx (COPY)
  // Fallback names for when no journey is selected (the visitor filter can
  // leave the journey list empty).
  journeysLayer: {
    mapLabel: 'Parcours',
    stepsLabel: 'Étapes du parcours',
  },
  // from src/components/Map/layers/PagesLayer.tsx (COPY)
  pagesLayer: {
    mapLabel: 'Carte des pages',
    listLabel: 'Carte des pages (liste)',
  },
  // from src/components/Map/layers/VisionLayer.tsx (COPY)
  visionLayer: {
    mapLabel: 'Carte d’ensemble',
    listLabel: 'Carte d’ensemble (liste)',
    // This hint always comes AFTER the visible text in a bubble's or card's
    // accessible name, never instead of it. WCAG 2.5.3 (label in name) wants
    // what's on screen inside the name, and axe 4.14 blocks on it: a card
    // showing "01" but labelled "1. …" was enough to fail.
    open: (featureLabel: string) =>
      `Ouvrir « ${featureLabel} » : voir chaque page et section de cette couleur`,
  },
  // from src/components/Map/MapLegend.tsx (LAYER_LABELS)
  mapLegend: {
    vision: 'Vue d’ensemble',
    pages: 'Pages',
    data: 'Flux de données',
    journeys: 'Parcours',
    admin: 'Admin',
    previewAsUser: 'Voir comme visiteur',
    exitPreview: 'Quitter aperçu',
    journey: 'Parcours :',
    groupLabel: 'Couche de la carte',
  },
  // from src/components/Map/WalkthroughFilm.tsx (COPY)
  walkthroughFilm: {
    eyebrow: 'VISITE GUIDÉE',
    title: 'Le parcours, en mouvement',
    sub: 'La même structure que la carte, mais jouée : de la page d’accueil à une vraie session. Choisis un chapitre ou regarde au complet.',
    play: 'Jouer la visite',
    back: '← Revenir à l’aperçu',
    iframeTitle: 'Visite guidée de marc.portal',
    posterAlt: 'Aperçu de la visite guidée',
    chaptersLabel: 'Chapitres de la visite',
  },
  // from src/components/OperatorNotesPanel.tsx (COPY)
  operatorNotesPanel: {
    heading: 'Notes opérateur',
    sub: 'Ton bloc-notes pour cette session. Le visiteur ne le voit jamais. À utiliser pour les rappels, le contexte hors-fil, les remarques que tu te laisses à toi-même.',
    placeholder: 'Ce qui t’est passé par la tête…',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    saved: 'Enregistré',
    clear: 'Vider',
    error: 'Échec de l’enregistrement. Réessayer.',
    loadError: 'Impossible de charger la note. Réessaie plus tard.',
    charLeft: (n: number) => `${n} caractères restants`,
    lastEdited: (s: string) => `Mis à jour ${s}`,
    loading: 'Chargement…',
  },
  // from src/components/PaymentActions.tsx (COPY)
  paymentActions: {
    // Project payment section.
    // Button-label amounts come from formatCadCents (lib/format) so the
    // button and the post-payment "Payé · X $" pill use the same
    // convention. OQLF: thin-space + dollar sign after.
    projectHeading: 'Paiement du projet',
    /** Tag shown next to the project heading when sessions.community_discount
     *  is on. The amounts themselves already reflect the 20% off (the server
     *  applies it). The tag is just the "why is this lower than the tier
     *  price" cue. */
    communityTag: 'tarif communautaire · 20 %',
    /** Anchor line under the discounted amount: "Régulier 1 800 $ · −20 %".
     *  Lets the visitor verify the math without leaving the page (no
     *  Stripe-Coupon receipt line; the server sends a single reduced
     *  line-item, so this is the one place the original total surfaces). */
    communityAnchor: (regular: string) => `Régulier ${regular} · −20 %`,
    payInstallment: (idx: number, of: number, amount: string) =>
      of > 1 ? `Payer le versement ${idx}/${of} (${amount}) →` : `Payer (${amount}) →`,
    installmentHint:
      'Disponible maintenant si tu veux régler d’avance. Sinon, je t’écris. Pas pressé.',
    quotePending:
      'Devis Niveau 4 en attente: je poste le montant dans le fil ci-dessous (et je t’écris par courriel) sous 72 h.',
    scopingPaid: 'Rapport de cadrage payé : 250 $ crédités sur ton build.',
    scopingOffer:
      'Tu veux un cadrage écrit et un devis ferme avant de t’engager ? Le rapport de cadrage est à 250 $, entièrement crédité sur ton build si tu embarques.',
    payScoping: 'Payer le rapport de cadrage (250 $) →',
    askFirst: 'Question avant de payer ? Écris-moi ↓',
    paid: 'Payé ✓',
    paidAmount: (amount: string) => `Payé · ${amount}`,
    partiallyRefunded: (amount: string) => `Remboursement partiel : ${amount}`,
    fullyRefunded: (amount: string) => `Remboursé · ${amount}`,
    checkoutPending: 'Ouverture du paiement…',
    refundRequestLabel: 'Demander un remboursement →',
    refundRequestHint:
      'Pas de bouton libre-service: je traite chaque demande à la main. Écris-moi, je te réponds sous 2 jours ouvrables.',
    refundRequestSubject: (sid: string) => `Demande de remboursement : session ${sid}`,
    refundRequestBody: (sid: string, paidAmount: string) =>
      `Bonjour Marc,\n\nJ'aimerais discuter d'un remboursement pour la demande ${sid} (montant payé : ${paidAmount}).\n\nMotif : [à compléter]\n\nMerci.`,

    // Custodian section — the recommended default at delivery. Two annual
    // plans (Watch / Care); bigger changes are billed hourly ($75/h).
    custodianHeading: 'Mode dépositaire',
    custodianRecommended: 'recommandé',
    custodianActive: 'mode actuel',
    custodianPastDueLabel: 'paiement en retard',
    custodianEnded: 'terminé',
    custodianDetailsLink: 'Voir les détails ↗',
    custodianPitch:
      'Mode par défaut à la livraison. Je garde les clés (repo, domaine, Cloudflare, Resend) et je garde le site en ligne. Deux forfaits annuels : Veille (120 $/an. Surveillance, correctifs de sécurité, mises à jour des dépendances) ou Entretien (400 $/an. Tout Veille, plus 2 h/an de retouches et la file prioritaire). Les changements plus gros se facturent à 75 $/h. Annulable à tout moment. Bascule automatique vers « Tout à toi ».',
    custodianActiveBody:
      'Je détiens repo, domaine et comptes en mon nom. Renouvellement annuel automatique. Tu peux annuler ou modifier le mode de paiement via le portail Stripe.',
    custodianPastDueBody:
      'Stripe n’a pas réussi à débiter ta carte. Mets à jour le mode de paiement avant la fin de la période de grâce, sinon ton mode bascule automatiquement vers « Tout à toi ».',
    custodianEndedBody:
      'Ton abonnement dépositaire a pris fin. Tu es maintenant en mode « Tout à toi ». Tout est à ton nom. Tu peux reprendre un forfait à tout moment.',
    payWatch: 'Activer Veille (120 $/an) →',
    payCare: 'Activer Entretien (400 $/an) →',
    manageSub: 'Gérer l’abonnement ↗',
    manageSubPastDue: 'Mettre à jour le paiement ↗',

    // "Tout à toi" — an explicit opt-out. The visitor must tick a skills
    // checklist before they can confirm.
    toutAToiHeading: 'Tout à toi',
    toutAToiOptOut: 'à la place du dépositaire',
    toutAToiCurrent: 'mode actuel',
    toutAToiEndedByCancel: 'mode actuel (abonnement annulé)',
    toutAToiPitch:
      'À la place du dépositaire. Pour les visiteurs déjà à l’aise avec leur stack. Tout passe à ton nom à la livraison. Tu reprends la garde du repo, du domaine, du compte Cloudflare, et de Resend. Je n’assure plus le service.',
    toutAToiAckIntro:
      'Avant de confirmer, coche la case ci-dessous. Le mode dépositaire existe précisément parce que ces tâches sont fastidieuses ; si tu coches sans les connaître, tu prends le risque d’un site qui casse silencieusement et que je ne dépannerai pas gratuitement.',
    toutAToiSkillsHeading: 'Je sais gérer :',
    toutAToiSkills: [
      'Enregistrements DNS (A, CNAME, MX, TXT) chez mon registrar',
      'Déploiements Cloudflare Pages (env, domaine, rollback)',
      'Migrations et exports D1 (SQLite, secrets de connexion)',
      'Resend (SPF, DKIM, DMARC) pour mon domaine',
      'Rotation des clés API et secrets HMAC',
      'Admin GitHub (collaborateurs, branches, déploiements)',
    ],
    toutAToiAckCheckbox:
      'Je confirme. Je prends la responsabilité des outils. Marc ne gère plus rien après la livraison.',
    toutAToiConfirm: 'Confirmer « Tout à toi »',
    toutAToiAcking: 'Confirmation…',
    toutAToiAckedOn: (date: string) => `Confirmé le ${date}`,
    toutAToiAckedBody:
      'Tu as pris la responsabilité des outils. Je te transfère les comptes à la livraison, et au-delà c’est à toi.',
    toutAToiSwitchToCustodian: 'Activer le mode dépositaire à la place →',
    toutAToiAckError: 'Échec. Réessaie. La décision peut aussi être prise plus tard.',

    // Test mode banner
    testModeBadge: 'MODE TEST',
    testModeBody:
      'Aucun vrai débit. Pour tester un paiement : carte 4242 4242 4242 4242, n’importe quelle date future (ex. 12/30), n’importe quel CVC (ex. 123), n’importe quel code postal (ex. H1A 1A1).',

    // Fetch/checkout failures. 503 (Stripe pas configuré) et 404 (rien à
    // payer sur cette session) restent silencieux — c'est un état "rien à
    // montrer" légitime, pas une panne. Ceci ne couvre que les vraies pannes
    // transitoires (réseau, 5xx).
    summaryError: 'Le résumé de paiement a pas pu charger.',
    summaryRetry: 'Réessayer',
    checkoutErrorGeneric: 'Le paiement a pas pu s’ouvrir. Réessaie.',
  },
  // from src/components/session/HandoffPreference.tsx (COPY)
  // Single-use copy, so it lives here rather than in i18n.ts (house pattern 2).
  // Plain words on purpose: this used to be intake step 4 and asked a
  // food-truck owner about DNS, Cloudflare and Resend right before « Soumettre ».
  // It now appears once I've said yes and a price is on the table.
  handoffPreference: {
    label: 'Qui s’occupe de l’hébergement après la livraison ?',
    hint: 'L’hébergement, le nom de domaine et les courriels : les petits tuyaux qui font tenir le site. Rien à décider tout de suite, et « Tout à toi » demande une confirmation à la livraison.',
    learnMore: 'Voir comment ça finit →',
    optionJe: 'Je m’en occupe pour toi (forfait annuel, recommandé)',
    optionTout: 'Je te remets tout et tu t’en occupes',
    optionParle: 'On en parle plus tard',
    saving: 'Enregistrement…',
  },
  // from src/components/SessionWhatsNext.tsx (COPY)
  sessionWhatsNext: {
    triagePlain:
      'Je lis ta demande et je te réponds, par courriel et dans le fil : oui, non, ou « raconte-moi plus ».',
    triageWithSla: (w: string) =>
      `Je te réponds ${w} : oui, non, ou « raconte-moi plus ». Tu reçois aussi un courriel quand c’est posté.`,
    slaOverdue: 'bientôt (un peu en retard)',
    rejected:
      'J’ai dit non à cette demande, et la raison est dans le fil. Tu peux m’en envoyer une nouvelle quand tu veux.',
    shippedAllYoursAcked:
      'Projet livré. Tu as confirmé « Tout à toi » : je te transfère les comptes. Tu peux toujours activer le mode dépositaire plus tard si besoin.',
    shippedCustodianActive:
      'Projet livré. Mode dépositaire actif: j’opère le site. Gère l’abonnement via le portail Stripe ci-dessous.',
    shippedCustodianPastDue:
      'Projet livré. Mode dépositaire actif mais Stripe n’a pas pu débiter ta carte. Mets à jour le paiement via le portail Stripe ci-dessous avant la fin de la période de grâce.',
    activeNoTier:
      'J’ai accepté ton projet et je le dimensionne. Tu verras le prix et le bouton « Payer » ici quand c’est prêt, et par courriel aussi.',
    activeTier0:
      'Je t’ai redirigé vers un patron ou un gabarit (Niveau 0). Les détails sont dans le fil ci-dessous, et il n’y a rien à payer.',
    activeLoading: 'J’ai accepté ton projet. Chargement des détails de paiement…',
    activeQuotePending:
      'J’ai accepté ton projet en Niveau 4. Je poste le devis dans le fil ci-dessous (et je t’écris par courriel) sous 72 h.',
    activeUnpaid: (of: number): string =>
      of > 1
        ? 'J’ai accepté ton projet. Paie le premier versement ci-dessous pour démarrer.'
        : 'J’ai accepté ton projet. Paie ci-dessous pour démarrer.',
    activePartlyPaid: (paid: number, of: number) =>
      `Versement ${paid} sur ${of} payé, j’avance le build. Le prochain est disponible ci-dessous quand tu veux.`,
    activePaid:
      'Projet entièrement payé. Je finalise. La livraison s’en vient, et je t’écris par courriel.',
  },
  // from src/components/StudioSign.tsx (COPY)
  studioSign: {
    eyebrow: "L'atelier de Marc",
    open: 'Ouvert aux projets',
    waitlist: 'Sur liste d’attente',
    resting: 'Québec · travail async',
    home: "Retour en haut de l'accueil",
  },
  // from src/lib/admin/hubSections.ts (SECTION_LABELS)
  hubSections: {
    working: 'Surfaces de travail',
    brand: 'Carte de marque',
    diag: 'Diagnostics',
    external: 'Tableaux externes',
  },
  // from src/lib/statusLabel.ts (STATUS_LABEL)
  /** The `draft` row status means "submitted, waiting for my reply": a session
   *  row only exists once the visitor pressed Soumettre (the unsent form lives
   *  in the intake autosave, not in sessions). Showing « Brouillon » / DRAFT
   *  after the Reçu card told them "c'est reçu" read as "you never sent it", so
   *  the client-facing word is « Reçue ». The DB enum stays `draft`. */
  statusLabel: {
    draft: 'reçue',
    triage: 'en triage',
    active: 'en cours',
    shipped: 'livrée',
    rejected: 'refusée',
  },
  // from src/pages/Admin.tsx (COPY)
  admin: {
    navLabel: 'Navigation admin',
    titleSuffix: 'Réglages',
    appearance: 'Apparence',
    team: 'Équipe',
    billing: 'Facturation',
    fleet: 'Flotte',
    audit: 'Journal',
    showcase: 'Vitrine',
    runbook: 'Runbook',
    today: 'Aujourd’hui',
    hub: 'Console',
    inbox: 'Boîte de réception',
    vouches: 'Témoignages',
    custodians: 'Dépositaires',
    trash: 'Corbeille',
    backToApp: '← Retour à l’app',
    operator: 'Opérateur',
    owner: 'Propriétaire',
    loading: 'Chargement…',
    menuOpen: 'Menu ↓',
    menuClose: 'Menu ↑',
    menuAria: 'Ouvrir le menu admin',
  },
  // from src/pages/AdminAudit.tsx (COPY)
  adminAudit: {
    eyebrow: 'journal',
    title: 'Journal des actions',
    sub: 'Historique de chaque action d’opérateur, pour ta mémoire et pour la sécurité.',
    error: 'Hmm, on n’a pas pu charger le journal.',
    retry: 'Réessayer',
    forbidden: 'Cette page est réservée à l’opérateur.',
    empty: 'Aucune action enregistrée : c’est neuf.',
    cols: { when: 'Quand', actor: 'Acteur', tenant: 'Client', action: 'Action' },
    filter: { actor: 'Filtrer par acteur', action: 'Filtrer par action', clear: 'Effacer' },
    matchCount: (shown: number, total: number) =>
      shown === total ? `${total} entrée(s)` : `${shown} / ${total} entrée(s)`,
    noMatch: 'Aucune entrée ne correspond aux filtres.',
  },
  // from src/pages/AdminCustodians.tsx (COPY)
  adminCustodians: {
    eyebrow: 'admin',
    title: 'Dépositaires',
    intro:
      'Tous les abonnements « Je m’en occupe », groupés par état. La logique de bascule (renouvellement, échec carte, annulation) est gérée par Stripe. Ce tableau lit l’état mis à jour par les webhooks. La dernière section liste les visiteurs qui ont explicitement coché « Tout à toi » à la livraison (opt-out du dépositaire).',
    loading: 'Chargement…',
    loadError: 'Impossible de charger les dépositaires. Réessaie.',
    retry: 'Réessayer',
    forbidden: 'Réservé à l’admin.',
    backToInbox: '← Retour à l’inbox',
    sectionActive: 'Actifs',
    sectionPastDue: 'Paiement en retard',
    sectionEnded: 'Abonnement terminé',
    sectionAllYours: '« Tout à toi » confirmé',
    sectionEmpty: 'Aucun.',
    countLabel: (n: number) => `${n} session${n === 1 ? '' : 's'}`,
    mrrLabel: 'MRR équivalent',
    mrrNote: (w: number, c: number) => `(${w} Watch · ${c} Care ÷ 12)`,
    untitled: 'Session sans intake',
    open: 'Ouvrir →',
    ackedOnLabel: 'confirmé le',
    statusLabels: {
      active: 'actif',
      past_due: 'en retard',
      canceled: 'annulé',
      switched_to_tout_a_toi: 'basculé Tout à toi',
      all_yours_acked: 'opt-out confirmé',
    },
  },
  // from src/pages/AdminEmailOutbox.tsx (COPY)
  // Operator-only surface — inline COPY per the i18n convention.
  adminEmailOutbox: {
    eyebrow: 'diagnostic · courriel',
    title: 'Outbox courriel',
    sub: 'Envois durables qui ont échoué une fois et attendent la prochaine passe du cron quotidien. Bloqués après 5 essais. Relance ici pour déboguer.',
    loading: 'Chargement…',
    forbidden: 'Cette page est réservée à l’opérateur.',
    failed: 'Hmm, on n’a pas pu charger la liste.',
    empty: 'Outbox vide. Tous les envois durables sont passés.',
    refresh: 'Recharger',
    refreshing: 'Mise à jour…',
    cols: {
      to: 'Destinataire',
      kind: 'Modèle',
      attempts: 'Essais',
      lastError: 'Dernière erreur',
      created: 'Créé',
      action: '',
    },
    retry: 'Relancer',
    retrying: 'Envoi…',
    delivered: 'Livré ✓',
    alreadySent: 'Déjà livré',
    retryFailed: (err: string) => `Échec : ${err}`,
    stuckTag: 'bloqué',
    pendingTag: 'en attente',
  },
  // from src/pages/AdminHub.tsx (COPY)
  adminHub: {
    eyebrow: 'OPÉRATEUR',
    title: 'Console',
    sub: "Tout ce qu'il faut pour piloter la pratique. Tuiles regroupées par usage.",
    tools: 'Outils',
    proof: {
      title: 'Dossier PDF',
      hint: 'Ouvre l’aperçu d’impression avec un dossier d’exemple. Aucun intake à remplir.',
      action: 'Tester le dossier',
      sampleAnswer: 'Réponse d’exemple : du texte représentatif pour juger la mise en page.',
    },
  },
  // from src/pages/AdminInbox.tsx (COPY)
  adminInbox: {
    eyebrow: 'admin',
    title: 'Inbox admin',
    intro: 'Toutes les sessions, toutes statuts confondus.',
    forbidden: 'Réservé à l’admin.',
    loading: 'Chargement…',
    loadError: 'Impossible de charger les sessions. Réessaie.',
    retry: 'Réessayer',
    none: 'Aucune session.',
    open: 'Ouvrir →',
    refreshing: 'Mise à jour…',
    logout: 'Se déconnecter',
    viewTrash: 'Voir la corbeille →',
    custodianLink: 'Tableau dépositaires →',
    untitled: 'Session sans intake',
    slaDueLabel: 'À répondre d’ici',
    slaOverdue: 'En retard, dû le',
    slaLeft: (h: number) => `reste ${h} h`,
    countLabel: (n: number) => `${n} session${n === 1 ? '' : 's'}`,
    needsAttentionHeading: 'À traiter',
    filterAll: 'Toutes',
    filterNew: 'Nouvelle, à répondre',
    filterActiveNoTier: 'Active sans niveau',
    filterT4NoQuote: 'Niveau 4 sans devis',
    filterShippedNoMode: 'Livrée : mode à choisir',
    filterCustodianPastDue: 'Dépositaire en retard',
    noFiltered: 'Rien à traiter dans cette catégorie.',
  },
  // from src/pages/AdminRunbook.tsx (COPY)
  adminRunbook: {
    eyebrow: 'runbook',
    title: 'Runbook opérateur',
    sub: 'Deux pistes parallèles : un nouveau dev qui reprend le portail (A), et un visiteur qui traverse l’app sous sa direction (B). Coche en A → débloque B. Rangée rouge = bris silencieux à venir.',
    reset: 'Réinitialiser ma progression',
    resetConfirm: 'Effacer tous les cochés ?',
  },
  // from src/pages/AdminShowcase.tsx (HOME_COPY)
  adminShowcaseHome: {
    title: 'Page d’accueil',
    tagline: 'Carte sociale dynamique : stats en direct depuis D1.',
    openLabel: 'Ouvrir l’accueil',
  },
  // from src/pages/AdminTrash.tsx (COPY)
  adminTrash: {
    title: 'Corbeille',
    intro:
      'Sessions retirées (par le visiteur ou par l’admin). Restaurer les remet avec le statut qu’elles avaient avant le retrait.',
    forbidden: 'Réservé à l’admin.',
    loading: 'Chargement…',
    loadError: 'Impossible de charger la corbeille. Réessaie.',
    retry: 'Réessayer',
    none: 'Aucune session retirée.',
    headerEmail: 'Visiteur',
    headerStatus: 'Statut',
    headerWithdrawn: 'Retirée le',
    headerActions: '',
    restore: 'Restaurer',
    restoring: 'Restauration…',
    restoreError: 'La restauration a pas passé. Réessaie.',
    backToInbox: '← Inbox',
    refreshing: 'Mise à jour…',
    statusLabels: {
      draft: 'Brouillon',
      triage: 'Triage',
      active: 'En cours',
      shipped: 'Livré',
      rejected: 'Refusé',
    },
  },
  // from src/pages/AdminVouches.tsx (COPY)
  adminVouches: {
    title: 'Témoignages',
    intro:
      'File de modération. Soumissions ouvertes : tout part en « en attente ». Approuve pour publier sur /vouches (et sur la page de projet si attribué).',
    backToHub: '← Console',
    loading: 'Chargement…',
    forbidden: 'Réservé à l’admin.',
    refreshing: 'Mise à jour…',
    refresh: '↻ Rafraîchir',
    section: {
      pending: 'En attente',
      approved: 'Publiés',
      rejected: 'Rejetés',
      trash: 'Corbeille',
    },
    sectionEmpty: {
      pending: 'Aucun témoignage en attente.',
      approved: 'Rien de publié pour l’instant.',
      rejected: 'Rien dans les rejetés.',
      trash: 'Corbeille vide.',
    },
    allEmpty:
      'Aucun témoignage reçu pour l’instant. Ils apparaîtront ici dès la première soumission.',
    relationshipLabels: {
      client: 'Client',
      colleague: 'Collègue',
      friend: 'Ami·e',
      other: 'Autre',
    } as Record<VouchRelationship, string>,
    statusLabels: {
      pending: 'en attente',
      approved: 'publié',
      rejected: 'rejeté',
    } as Record<VouchStatus, string>,
    submittedOn: 'Soumis le',
    approvedOn: 'Publié le',
    deletedOn: 'Supprimé le',
    forSession: 'Sur le projet',
    openSession: 'voir →',
    fromLabel: 'de',
    approve: 'Approuver',
    reject: 'Rejeter',
    moveBackToPending: 'Remettre en attente',
    edit: 'Éditer',
    cancel: 'Annuler',
    save: 'Sauvegarder',
    saving: 'Sauvegarde…',
    softDelete: 'Supprimer',
    restore: 'Restaurer',
    fieldName: 'Nom',
    fieldRelationship: 'Lien',
    fieldBody: 'Texte',
    fieldLink: 'Lien (optionnel)',
    bodyCount: (n: number) => `${n} / ${VOUCH_LIMITS.bodyMin}–${VOUCH_LIMITS.bodyMax}`,
    confirmDelete: 'Supprimer ce témoignage (récupérable depuis la corbeille) ?',
    errorGeneric: 'L’opération a échoué, réessaie ?',
  },
  // from src/pages/Atelier.tsx (COPY)
  atelier: {
    pageTitle: "L'atelier",
    stampSub: 'DESIGN · SYSTÈME',
    metaDescription:
      "L'atelier : le système visuel du portail marc.portal, et chaque écran du site vérifié automatiquement à chaque commit.",
    backHome: "← Retour à l'accueil",
    eyebrow: "méta · l'établi, montré tel quel",
    title: "L'atelier",
    lead: "Un site se juge à deux choses : le soin du dessin, et la rigueur qui le tient en place. Cette page montre les deux, à découvert. D'abord le langage visuel, les pièces dont le portail est fait. Ensuite la galerie : chaque écran du site, capturé et vérifié automatiquement à chaque changement de code.",
    lead2:
      "Rien d'inventé pour la vitrine : ce sont les vrais glyphes, les vrais jetons de couleur, les vraies captures de test. L'atelier, porte ouverte.",
    langTitle: 'Le langage visuel',
    langLead:
      'Sept fonctionnalités, sept couleurs, sept pictogrammes. La couleur dit à un visiteur qui revient « ça appartient au groupe tarif » ; le glyphe le dit à un visiteur qui arrive pour la première fois. Clique un glyphe pour suivre sa couleur sur la carte du site.',
    glyphsHeading: 'Les glyphes',
    glyphFilterAria: (label: string) => `Filtrer la carte du site sur « ${label} »`,
    paletteHeading: 'Le papier et l’encre',
    paletteNote:
      'Onze jetons portent tout le chrome du site. Les valeurs ci-dessous sont lues en direct. Bascule le thème et elles suivent.',
    typoHeading: 'La typographie',
    typo: [
      { role: 'L’affichage', token: '--display', sample: 'Libre Franklin' },
      { role: 'Le texte', token: '--sans', sample: 'Source Serif 4' },
      { role: 'Le mono', token: '--mono', sample: 'JetBrains Mono' },
    ],
    galleryTitle: 'La galerie',
    galleryLead:
      "Chaque écran public du site, à chaque format, dans les deux thèmes. Ces images ne sont pas des maquettes : ce sont les captures de référence des tests visuels. Si un pixel bouge sans qu'on l'ait voulu, l'intégration continue le bloque avant la mise en ligne.",
    statCaptures: 'captures',
    statScreens: 'écrans publics',
    statFormats: 'formats',
    filterLabel: 'Filtrer par format',
    countLabel: (n: number, vp: string) => `${n} écran${n === 1 ? '' : 's'} · ${vp}`,
    maskLegend:
      'Les bandes magenta sont voulues : le test masque le contenu qui change à chaque exécution (un hash de build, une horloge) pour ne comparer que ce qui doit rester stable.',
    croppedHint: 'haut de page : clique pour la voir entière',
    fullHint: 'clique pour agrandir',
    variantLabel: { empty: 'état vide', error: 'état d’erreur' } as Record<string, string>,
    lightboxClose: 'Fermer',
    lightboxPrev: 'Écran précédent',
    lightboxNext: 'Écran suivant',
    lightboxViewports: 'Voir à un autre format',
    lightboxOpen: 'Ouvrir cette page →',
    lightboxHeight: (px: number) => `page complète · ${px.toLocaleString('fr-CA')} px de haut`,
    galleryEmpty:
      'La galerie est vide. Lance une compilation (npm run build) pour générer les vignettes.',
    glyphs: {
      intake: 'Un dossier : ce que tu apportes.',
      conversation: "Une bulle : l'échange asynchrone.",
      iterative: 'Un œil : tu vois chaque build.',
      pricing: "Un dollar : la couleur qui parle d'argent.",
      keys: "Une clé : le code t'appartient.",
      shipped: 'Un crochet : livré, terminé.',
      meta: 'Un engrenage : les coulisses.',
    } as Record<FeatureId, string>,
  },
  // from src/pages/AuRevoir.tsx (COPY)
  auRevoir: {
    pageTitle: 'Au revoir',
    metaDescription: "Le compte vient d'être effacé. Toutes les données sont parties.",
    titleRitual: "C'est fait.",
    bodyRitual: "Tu n'es plus dans le carnet.",
    titleDirect: 'Au revoir.',
    bodyDirect: "Ton compte est déjà parti, ou tu n'en avais pas. Aucune trace ici.",
    tokens: [
      'ton courriel',
      'tes sessions',
      'tes messages',
      'tes pièces jointes',
      'tes brouillons',
      'tes préférences',
    ],
    homeCta: "Retour à l'accueil",
  },
  // from src/pages/Dossier.tsx (COPY)
  dossier: {
    pageTitle: 'Le carnet',
    metaDescription:
      'Ce que je détiens vraiment sur toi, comparé à ce que Meta (Facebook) collecte. Le contraste est le but.',
    eyebrow: 'loi 25 · le carnet, en comparaison',
    title: 'Le carnet',
    folio: `№ ${PAGE_FOLIOS.dossier} : le carnet`,
    stampLabel: 'MINIMAL',
    stampSub: 'PAR DESIGN',
    lead: 'Voici, côte à côte, ce que ce portail garde sur toi et ce qu’un service grand public (Meta / Facebook) collecte sur ses utilisateurs. La page ne fait pas la morale ; elle montre le contraste. Chaque ligne a sa source publique, pour que tu puisses vérifier toi-même.',
    notLoggedIn: 'Connecte-toi pour voir ton carnet. Il faut un compte pour pointer "minimal".',
    signIn: 'Se connecter',
    axisLabel: 'Échelle de collecte',
    axisLeft: 'minimal',
    axisRight: 'inconfortable',
    youAreHere: 'tu es ici',
    colMine: 'Ce que je détiens',
    colTheirs: 'Ce que Meta collecte',
    sourcePrefix: 'source : ',
    backToMe: '← Retour à mon espace',
    relatedHeading: 'Pour aller plus loin',
    relatedData: 'Voir mes données en détail (Loi 25, droit d’accès) →',
    relatedPassage: 'Imprimer ton passage du moment (le reçu) →',
    relatedPrivacy: 'La politique de confidentialité (le texte légal) ↗',
    asOfPrefix: 'Comparateur révisé : ',
    asOf: '2026-05-23',
    backHome: "Retour à l'accueil",
  },
  // from src/pages/HandoffChecklist.tsx (COPY)
  /**
   * Public operational checklist. Companion to /handoff.
   *
   * Structure is deliberately layered for two audiences:
   *   1. The buyer (a Quebec roofer / notary / accountant) reads sections 1–4
   *      in plain language and never sees a command.
   *   2. The next dev (if the client ever migrates) opens the collapsed
   *      "Détails techniques" section at the bottom for asset-by-asset
   *      commands and account-level instructions.
   *
   * The procedure itself was simplified from an earlier 9-section version:
   *   - GPG-encrypted D1 dumps are now opt-in (default share is 1Password file).
   *   - Two git tags collapsed to one (`v1.0-handoff`); the email recap is the
   *     acceptance record.
   *   - Dormancy threshold dropped from 90 days × 3 emails to 30 days × 1
   *     unanswered email — less legalistic, still operationally honest.
   *
   * Source of truth for docs/handoff/CHECKLIST.md (kept in sync manually).
   */
  handoffChecklist: {
    pageTitle: 'Liste de vérification du transfert',
    metaDescription:
      'Ce qui se passe à la livraison, en 5 étapes simples. Détails techniques pour ton prochain dev en bas de page.',
    backHref: '/handoff',
    backLabel: '← Retour à « Comment ça finit »',
    eyebrow: 'transfert : procédure',
    title: 'Liste de vérification du transfert',
    lead: "Ce qui se passe concrètement quand je livre. La version courte tient en 5 étapes. Les détails techniques (commandes, comptes, étapes pour ton prochain dev) sont en bas, repliés. Tu n'as pas besoin de les lire pour te sentir en sécurité.",
    asOf: 'En vigueur : 2026-05-15.',

    quickSummary: {
      title: 'Le résumé en 5 étapes',
      sub: "C'est tout ce qu'un client typique a besoin de savoir. Aucun jargon, aucune commande.",
      steps: [
        {
          h: 'Tu reçois tous les identifiants',
          p: "Dans une note partagée 1Password : repo GitHub, domaine, compte Cloudflare, service de courriels. Tout sous ton nom (ou prêt à passer à ton nom si tu es en mode « Je m'en occupe »).",
        },
        {
          h: 'Marc tague le commit final',
          p: "Le dernier commit reçoit le tag git `v1.0-handoff`. C'est ton repère permanent dans l'historique du repo, pour toi ou pour le prochain dev.",
        },
        {
          h: 'Marc retire son accès partout',
          p: "GitHub, Cloudflare, Resend, registrar du domaine. Marc se retire de chaque service. Il n'a plus les clés, même s'il voulait. Les secrets sensibles (clés API, jetons de session) sont régénérés au même moment.",
        },
        {
          h: 'Tu reçois un courriel récap',
          p: "Une seule adresse, tous les liens et identifiants regroupés. C'est ta documentation officielle. Garde-la, imprime-la, partage-la avec un proche.",
        },
        {
          h: 'Garantie de 90 jours',
          p: "Pendant 90 jours après le courriel récap, tout bogue introduit par mon code, je le règle gratuitement. Au-delà, c'est au tarif horaire et seulement si tu en redemandes.",
        },
      ],
    },

    managed: {
      title: "Et si tu as choisi « Je m'en occupe » ?",
      body: "Les 5 étapes ci-dessus restent vraies, mais elles arrivent le jour où tu demandes le transfert (et pas à la livraison initiale). Entre-temps, Marc garde les comptes en dépositaire et s'occupe des renouvellements de domaine, des mises à jour de sécurité, des certificats TLS. Tu peux demander le transfert n'importe quand. Il s'exécute en environ une semaine, sans frais, sans question. C'est le sens de « dépositaire » : Marc tient les clés mais elles t'appartiennent.",
    },

    dormancy: {
      title: 'Si Marc devient injoignable',
      lead: "C'est la situation à laquelle « Je m'en occupe » doit résister. Si tu m'écris et tu n'as pas de réponse dans les 30 jours, voici comment tu reprends la pleine propriété toi-même, sans avoir à me demander.",
      threshold:
        "<strong>Seuil : 30 jours sans réponse.</strong> Un courriel envoyé à marc.jeanson92@gmail.com et resté sans réponse pendant 30 jours déclenche la procédure. Garde le courriel et son horodatage. C'est ta preuve.",
      steps: [
        {
          h: 'Ouvre un ticket GitHub Support',
          p: 'Fournis ton courriel resté sans réponse + une copie du contrat ou de la facture initiale. GitHub transfère la propriété du repo sous environ 30 jours.',
        },
        {
          h: 'Ouvre un ticket Cloudflare Support',
          p: "Même procédure. Le compte Cloudflare (hébergement + domaine s'il est chez Cloudflare Registrar) te revient.",
        },
        {
          h: 'Contacte le registrar du domaine si différent',
          p: "Si ton domaine n'est pas chez Cloudflare Registrar, contacte le registrar concerné (OVH, Namecheap, etc.) avec les mêmes pièces.",
        },
        {
          h: 'Régénère les secrets et redéploie',
          p: 'Une fois propriétaire, change `SESSION_SECRET` et `RESEND_API_KEY` (les détails sont dans la section technique en bas). Tu repars avec des clés que Marc ne connaît plus.',
        },
      ],
      ending:
        "Cette page reste accessible publiquement à <code>/handoff/checklist</code>. Tu peux l'imprimer et la garder avec tes autres documents importants. Pas besoin de te souvenir de l'URL.",
    },

    technical: {
      title: 'Détails techniques (pour ton prochain dev)',
      lead: "Si un jour tu fais reprendre le projet par un autre dev, voici la procédure asset par asset, avec les commandes. Tu n'as pas besoin de lire cette section comme client. Elle est là pour la personne technique qui te succédera.",
      sections: [
        {
          h: 'Repo GitHub',
          steps: [
            '`git tag v1.0-handoff` sur le dernier commit déployé, push du tag.',
            'Mode « Tout à toi » : transfert de propriété via GitHub Settings → Transfer ownership vers le compte du client. Client accepte sous 24 h.',
            "Mode « Je m'en occupe » : Marc reste propriétaire, le client est invité comme collaborateur en lecture.",
            'À la livraison effective : Marc retire son accès collaborateur via Settings → Collaborators.',
          ],
        },
        {
          h: 'Domaine',
          steps: [
            'Par défaut : le domaine est enregistré chez Cloudflare Registrar au nom du client dès le début du projet. Aucun transfert nécessaire à la livraison. Marc retire seulement son accès admin.',
            "Cas alternatif (domaine au nom de Marc) : Marc déclenche le transfert chez son registrar, fournit le code d'autorisation (auth-code) au client, qui accepte chez son registrar choisi. Délai 5-7 jours. Le site reste en ligne.",
          ],
        },
        {
          h: 'Hébergement Cloudflare Pages',
          steps: [
            'Mode « Tout à toi » : le projet est créé dans le compte Cloudflare du client dès le départ ; Marc est invité au compte. À la livraison, Marc se retire (Account Home → Members).',
            "Mode « Je m'en occupe » → transfert ultérieur : option A. Déplacer le projet vers le compte du client (Settings → Move). Option B. Rebuilder à partir du repo avec `npx wrangler pages deploy`, plus simple si peu de configuration custom.",
            "Variables d'environnement (SESSION_SECRET, RESEND_API_KEY) : régénérées au moment du transfert (voir Rotation des secrets ci-dessous) et entrées dans le tableau de bord du client.",
            'Vérification : `curl https://<domaine>/api/health` retourne `{ok:true}`.',
          ],
        },
        {
          h: 'Base de données Cloudflare D1',
          steps: [
            'Export : `wrangler d1 export marc-portal-db --remote --output handoff.sql`.',
            'Partage par défaut : fichier joint à une note 1Password partagée avec le client (chiffré en transit + au repos par 1Password). Suffisant pour la grande majorité des projets.',
            "Si le projet contient des renseignements personnels sensibles, le dump peut être chiffré GPG avant partage. C'est une option, pas une obligation. À discuter au cas par cas.",
            'Import côté client : `wrangler d1 create marc-portal-db`, puis `wrangler d1 execute marc-portal-db --remote --file=handoff.sql`. Mettre à jour `database_id` dans `wrangler.toml`.',
          ],
        },
        {
          h: 'Service de courriels Resend',
          steps: [
            "Pas tous les projets utilisent Resend. Cette section ne s'applique que si le projet envoie des courriels transactionnels.",
            "Transfert : Settings → Team → Transfer ownership vers l'adresse du client.",
            'Le client vérifie son domaine dans Resend (records SPF, DKIM, DMARC dans le DNS).',
            'Marc révoque ses anciens API keys ; le client génère un nouveau `RESEND_API_KEY` et le met dans Cloudflare.',
          ],
        },
        {
          h: 'Rotation des secrets',
          steps: [
            'Tous les secrets sont régénérés à la livraison (ou au transfert si en mode dépositaire) :',
            '`SESSION_SECRET` : nouveau, ≥ 32 caractères : `openssl rand -hex 32`.',
            '`RESEND_API_KEY` : généré par le client dans Resend après transfert.',
            "Marc supprime sa copie locale de tous les secrets et révoque ses jetons d'accès admin sur chaque service.",
          ],
        },
      ],
    },

    cta: {
      title: 'Une question?',
      body: "Tu peux revenir consulter cette page à n'importe quel moment. Pendant un projet, avant de signer, ou après la livraison. C'est aussi imprimable.",
      back: '← Retour à « Comment ça finit »',
      intake: 'Ouvrir le formulaire →',
    },
  },
  // from src/pages/Login.tsx (COPY)
  login: {
    title: 'Connexion au portail',
    intro:
      'Entre ton courriel - on t’envoie un lien de connexion à usage unique. Pas de mot de passe.',
    emailLabel: 'Ton courriel',
    emailPlaceholder: 'ton@courriel.com',
    submit: 'Envoyer le lien',
    sending: 'Envoi…',
    transportError: 'Ça n’a pas pu s’envoyer. Vérifie ta connexion pis réessaie.',
    reasons: {
      'missing-token': 'Le lien était incomplet. Demande-en un nouveau.',
      'unknown-token': 'Ce lien n’existe pas. Demande-en un nouveau.',
      'token-used': 'Ce lien a déjà été utilisé. Demande-en un nouveau.',
      'token-expired': 'Ce lien a expiré. Demande-en un nouveau.',
    } as Record<string, string>,
    alreadyLoggedIn: 'Tu es déjà connecté en tant que',
    goToMe: 'Aller à mes sessions',
  },
  // from src/pages/MagicLinkSent.tsx (COPY)
  magicLinkSent: {
    title: 'Vérifie ton courriel',
    // Guard the empty case: a direct hit or reload of /login/sent loses the
    // ?email param, and "On a envoyé un lien à ." reads as broken. Fall back
    // to a generic phrasing that still makes sense.
    intro: (e: string) =>
      e
        ? `On a envoyé un lien à ${e}. Ouvre-le pour te connecter. Il expire dans 30 minutes.`
        : 'On a envoyé ton lien de connexion par courriel. Ouvre-le pour te connecter. Il expire dans 30 minutes.',
    reassure: 'Tu peux en redemander un à tout moment, c’est gratuit et instantané.',
    fallback: 'Pas reçu ? Vérifie tes pourriels, ou recommence avec un autre courriel.',
    again: 'Renvoyer un lien',
    // Reason-specific: telling someone to "check your spam" is actively
    // wrong when the server already knows the address won't receive mail.
    // These replace `fallback` (not add to it) when `suppressed` is set.
    // Deliverability info only — this never confirms or denies an account
    // exists, and it only ever reaches whoever typed this exact address.
    suppressedReasons: {
      'hard-bounce':
        'Cette adresse a déjà rejeté nos courriels (échec permanent d’acheminement). Vérifie que tu l’as bien écrite, essaie une autre adresse, ou écris-moi directement à marc@marcportal.com.',
      unsubscribed:
        'Tu t’es désabonné de nos courriels sur cette adresse. Utilise une autre adresse, ou écris-moi directement si tu veux qu’on remette l’envoi en marche.',
      complaint:
        'Cette adresse a signalé nos courriels comme indésirables, on a arrêté d’y écrire par précaution. Utilise une autre adresse, ou écris-moi directement à marc@marcportal.com.',
    } as Record<MagicLinkSuppressionReason, string>,
  },
  // from src/pages/Map.tsx (COPY)
  map: {
    eyebrow: 'CARTE',
    title: 'Le site, vu d’en haut',
    sub: 'Pages, données, parcours, console admin. Quatre lentilles sur la même structure. Bascule entre elles, ou aperçu visiteur si tu es opérateur.',
    crumb: 'Carte',
    previewBanner:
      'Aperçu visiteur : tu vois ce que voit un visiteur non connecté. Clique « Quitter aperçu » pour revenir.',
    journeyOn: 'Parcours :',
    scrollHint: '← glisser pour voir →',
  },
  // from src/pages/MePortal.tsx (COPY)
  mePortal: {
    eyebrow: 'console',
    title: 'Mon espace',
    sub: 'Tes demandes, tes données, ton compte. Tout au même endroit.',
    intro: (e: string) => `Connecté en tant que ${e}.`,
    tileSessionsTitle: 'Mes demandes',
    tileSessionsBody: (n: number, active: number) =>
      n === 0
        ? 'Aucune pour l’instant.'
        : `${n} demande${n > 1 ? 's' : ''}${active > 0 ? ` · ${active} active${active > 1 ? 's' : ''}` : ''}.`,
    tileSessionsAction: 'Voir la liste ↓',
    tileNewTitle: 'Nouvelle demande',
    tileNewBody: 'Envoie-moi une demande pour un nouveau projet.',
    tileNewAction: 'Commencer →',
    tileDataTitle: 'Mes données',
    tileDataBody:
      'Loi 25 : droit d’accès. Tout ce que je détiens sur toi, en clair, sur une page, et en JSON si tu veux.',
    tileDataAction: 'Voir mes données →',
    tilePrivacyTitle: 'Confidentialité',
    tilePrivacyBody: 'Politique de confidentialité, hébergement, mes droits.',
    tilePrivacyAction: 'Lire la politique ↗',
    tileAccountTitle: 'Mon compte',
    tileAccountBody: 'Déconnexion ou suppression complète (Loi 25, droit à l’effacement).',
    tileAccountSignout: 'Se déconnecter',
    tileAccountDelete: 'Supprimer mon compte',
    sectionSessionsTitle: 'Demandes',
    sectionAccountTitle: 'Compte & données',
    none: 'Aucune demande pour l’instant.',
    noneCta: 'Démarre une nouvelle demande.',
    newBtn: 'Nouvelle demande',
    loadError: 'Impossible de charger tes demandes.',
    retry: 'Réessayer',
    finalizing: 'Finalisation de ta demande…',
    statusLabel: 'Statut',
    openBtn: 'Ouvrir →',
    logout: 'Se déconnecter',
    loading: 'Chargement…',
    notLoggedIn: 'Tu n’es pas connecté.',
    signIn: 'Se connecter',
    statsTotal: 'demande(s)',
    statsActive: 'en cours',
    statsTriage: 'en triage',
    statsDraft: 'reçue',
    statsShipped: 'livrée',
    statsRejected: 'refusée',
    statusNames: {
      draft: 'reçue',
      triage: 'en triage',
      // « en cours », pas « active » : c'est le mot que toutes les autres
      // surfaces client emploient pour cet état (SessionStatusStrip,
      // galerie, MyData).
      active: 'en cours',
      shipped: 'livrée',
      rejected: 'refusée',
    },
    untitled: 'Demande sans titre',
    searchPlaceholder: 'Filtrer par mot-clé…',
    filterAll: 'Toutes',
    noMatches: 'Aucune demande ne correspond.',
    showClosed: (n: number) => `Voir les ${n} autres (livrées ou fermées)`,
    hideClosed: 'Replier les demandes fermées',
    slaDueLabel: 'Je te réponds',
    slaOverdue: 'En retard',
    deleteHeading: 'Supprimer mon compte et toutes mes données',
    deleteBody:
      'Loi 25 : droit à l’effacement. Cette action est immédiate et irréversible. Toutes tes demandes, messages et pièces jointes sont supprimés du serveur.',
    deleteBtn: 'Supprimer mes données',
    deleteConfirm: 'Confirmer la suppression',
    deleteCancel: 'Annuler',
    deleteConfirmDetail: (n: number) =>
      n === 0
        ? 'Aucune demande à effacer : il reste seulement ton courriel et tes préférences. Un courriel de confirmation t’est envoyé.'
        : `${n} demande${n > 1 ? 's' : ''} (avec messages, pièces jointes et historique de paiement) ${n > 1 ? 'seront effacées' : 'sera effacée'}, plus tes brouillons et tes préférences. Un courriel de confirmation t’est envoyé.`,
    deleting: 'Suppression…',
    deleteFailed: 'La suppression a échoué. Réessaie ou écris-moi.',
    unreadBadge: 'NOUVEAU',
    unreadLabel: 'nouvelle activité',
    // Payment copy now lives in src/components/PaymentActions.tsx (which owns
    // the section UI). Only the post-payment toast copy stays here because
    // it's rendered by /me's top-level <main>, not by PaymentActions.
    paymentJustReceived: 'Merci : paiement reçu.',
    paymentCanceled: 'Paiement annulé. Tu peux réessayer.',
    toastDismiss: 'Fermer',
    helpToggle: 'Comment ça marche ?',
    helpItems: [
      {
        q: 'C’est quoi une demande ?',
        a: 'Chaque demande que tu m’envoies est sauvegardée ici. Tu peux la rouvrir, la modifier et jaser avec moi dans le fil.',
      },
      {
        q: 'Que veulent dire les statuts ?',
        a: 'Reçue = je viens de la recevoir. En triage = je la lis et je te réponds bientôt. En cours = le build avance. Livrée = terminé. Refusée = pas un bon fit, et je t’ai expliqué pourquoi.',
      },
      {
        q: 'Pourquoi 72h ?',
        a: 'Je m’engage à te répondre (oui, non, ou « raconte-moi plus ») dans les 72 heures suivant ta soumission. Tu vois le compte à rebours sur chaque demande en attente.',
      },
      {
        q: 'Lien de connexion ?',
        a: 'Pas de mot de passe. Tu reçois un lien par courriel valide 30 minutes. Clique-le pour te connecter. Tu peux en redemander un à tout moment. C’est gratuit et instantané.',
      },
      {
        q: 'Modifier ou retirer une demande ?',
        a: 'Ouvre la demande, clique « Modifier » pour ajuster tes réponses. « Retirer cette demande » la cache du portail (je reçois une notification).',
      },
      {
        q: 'Mes données ?',
        a: 'La tuile « Mes données » ouvre une page qui montre, en clair, tout ce que je détiens sur toi, avec un export JSON si tu en veux une copie.',
      },
    ],
  },
  // from src/pages/Pia.tsx (COPY)
  /**
   * Public-facing Privacy Impact Assessments (PIAs) — Loi 25 art. 3.3.
   *
   * Two PIAs are maintained for marc-portal:
   *   - Sentry  (error monitoring; cross-border to US)
   *   - Stripe  (payments; Canadian processing entity)
   *
   * Privacy.tsx §6 (Sentry) and §11 (Stripe) link to anchors on this page.
   * The canonical markdown sources live at docs/loi-25-pia.md and
   * docs/loi-25-pia-stripe.md; this page mirrors them faithfully so the
   * "available on request" language in the privacy policy becomes
   * "available now, at /pia." Annual review is scheduled per each PIA.
   */
  pia: {
    pageTitle: 'EFVP',
    title: 'Évaluations des facteurs relatifs à la vie privée',
    intro:
      'Loi 25 (art. 3.3) exige une évaluation des facteurs relatifs à la vie privée (EFVP) avant l’adoption de tout traitement de renseignements personnels par un tiers. Voici, en clair, les deux EFVP actuellement en vigueur pour ce portail. Audience visée : un juriste, un client en diligence raisonnable, ou la Commission d’accès à l’information sur demande.',
    asOf: 'Dernière mise à jour : 2026-05-16.',
    indexLabel: 'Sur cette page',
    indexSentry: 'EFVP Sentry (monitoring d’erreurs)',
    indexStripe: 'EFVP Stripe (paiements)',
  },
  // from src/pages/Privacy.tsx (COPY)
  /**
   * Loi 25 (Quebec) / PIPEDA-aligned privacy policy. The footer claim "Hébergé
   * au Canada · Loi 25" needs a published policy with a designated person to be
   * structurally honest — this page is that.
   *
   * The eight Loi 25 obligations covered:
   *  1. Designated person responsible for protection (DPO contact)
   *  2. Information collected and purposes
   *  3. Consent + how to withdraw
   *  4. Right of access
   *  5. Right of rectification
   *  6. Right of erasure / portability
   *  7. Retention period
   *  8. Breach notification process
   */
  privacy: {
    pageTitle: 'Confidentialité',
    title: 'Politique de confidentialité',
    intro:
      'Cette page décrit comment ce portail traite tes renseignements personnels. C’est court parce que la pratique est petite : un humain (Marc), une base de données, des courriels transactionnels.',
    asOf: 'En vigueur : 2026-05-15. Dernière mise à jour : 2026-05-15.',
    sections: [
      {
        h: '1. Responsable',
        p: 'Marc est le responsable de la protection des renseignements personnels de ce portail. C’est la personne à qui écrire. Pour toute question, demande d’accès ou plainte : <a href="mailto:marc@marcportal.com">marc@marcportal.com</a>. Réponse en moins de 30 jours, comme l’exige la Loi 25.',
      },
      {
        h: '2. Renseignements collectés',
        p: 'Le portail collecte uniquement le strict nécessaire à la prestation du service : ton adresse courriel (pour la connexion par lien magique), le contenu de ton intake (le problème que tu m’apportes), nos messages échangés dans la session, et toute pièce jointe que tu déposes. Le portail ne fait aucune analytique comportementale et n’embarque ni cookie tiers ni pixel marketing. Un outil de monitoring d’erreurs techniques (Sentry) est utilisé pour diagnostiquer les bogues. Détails et minimisation à la <a href="#section-6">section 6</a>.',
      },
      {
        h: '3. Finalités',
        p: 'Ces données servent à : (a) t’authentifier sans mot de passe, (b) te permettre de suivre ta session, (c) que je puisse triager et livrer le travail. Elles ne sont jamais revendues, ne servent pas à de la prospection, et aucun tiers ne les reçoit à des fins de marketing.',
      },
      {
        h: '4. Consentement',
        p: 'En soumettant l’intake, tu consens à la collecte et au traitement décrits ci-dessus. Tu peux retirer ton consentement en tout temps en supprimant ton compte (voir section 8) ou en m’écrivant. La session sera retirée du portail dans la même journée ouvrable.',
      },
      {
        h: '5. Hébergement et résidence des données',
        p: 'Tes données de session (intake, messages, pièces jointes, identité) vivent dans Cloudflare D1, région <code>enam</code> (Eastern North America, primaire à Toronto). Cloudflare peut répliquer en lecture vers d’autres régions pour la latence, mais l’écriture et la copie de référence restent au Canada. Trois services tiers reçoivent un sous-ensemble strictement limité : <strong>Resend</strong> (États-Unis) pour les courriels transactionnels (uniquement ton adresse courriel et le contenu strictement requis pour livrer le message) ; <strong>Sentry</strong> (États-Unis) pour le monitoring d’erreurs techniques (la <a href="#section-6">section 6</a> liste exhaustivement ce qui y transite et ce qui en est exclu) ; <strong>Stripe Payments Canada Ltd.</strong> (Toronto, Canada) pour le traitement des paiements (voir la <a href="#section-11">section 11</a>). Le cas Stripe est matériellement différent : l’entité de traitement étant canadienne, il ne s’agit pas d’un transfert hors Canada.',
      },
      {
        h: '6. Monitoring d’erreurs (Sentry)',
        p: 'Quand une erreur technique survient dans le navigateur ou côté serveur, un rapport est envoyé à Sentry (Functional Software Inc., États-Unis) pour qu’elle me soit visible et que je la corrige rapidement. Ce qui est transmis : message d’erreur, trace de pile, navigateur/système, environnement (production / preview), <em>chemin</em> de l’URL où l’erreur s’est produite. Ce qui en est explicitement <strong>exclu</strong> : ton adresse courriel (sauf si tu es l’opérateur), les paramètres d’URL (jetons de lien magique, identifiants de session/partage), les témoins (cookies), les en-têtes d’authentification, l’adresse IP, les rejeux de session, les traces de performance. La rétention est fixée à 30 jours. Une évaluation des facteurs relatifs à la vie privée (EFVP) a été produite avant cette intégration et un accord de traitement (DPA) est en place avec Sentry. <A href="/pia#sentry">texte intégral de l’EFVP</a>. Pour t’exclure du monitoring d’erreurs te concernant, écris-moi.',
      },
      {
        h: '7. Tes droits : accès, rectification, portabilité',
        p: 'Tu as le droit de consulter et de corriger toutes les données que je détiens sur toi. Le portail t’en montre déjà la majeure partie : ta page <a href="/me">/me</a> liste tes sessions, tes intakes, nos échanges. Pour le reste (incluant un export portable au format JSON) écris-moi. Note : les événements d’erreur dans Sentry ne portent pas ton identité (voir section 6), donc ils ne peuvent pas t’être restitués individuellement ; en pratique cela signifie qu’il n’y a aucun renseignement personnel à ton sujet à exfiltrer depuis Sentry.',
      },
      {
        h: '8. Effacement',
        p: 'Tu peux supprimer ton compte et toutes tes données depuis ta page <a href="/me">/me</a> (bouton « Supprimer mes données ») ou en m’écrivant. La suppression est définitive : sessions, messages, pièces jointes, jetons d’authentification. Tout part. Aucune copie ne survit dans une corbeille opérateur (les rangées soft-deleted sont aussi purgées). Côté Sentry, comme aucun événement n’est lié à ton identité, il n’y a rien à supprimer là-bas.',
      },
      {
        h: '9. Durée de conservation',
        p: 'Tant que ton compte existe, les données restent. Une session que tu retires du portail (corbeille) reste visible côté admin pour la durée de l’engagement, puis est purgée à la même date que ton compte. Les jetons de connexion par courriel expirent après 30 minutes et sont effacés à la première utilisation. Les événements d’erreur dans Sentry sont conservés 30 jours puis effacés automatiquement.',
      },
      {
        h: '10. Sécurité',
        p: 'TLS de bout en bout, témoin de session signé HMAC-SHA256, jetons de connexion hachés au repos (SHA-256), protection CSRF, en-têtes de sécurité stricts (CSP, HSTS). Si une fuite survient, je t’écris dans les 72 h, comme l’exige la Loi 25, à l’adresse courriel sur ton compte. Le journal d’audit interne (`/admin/audit`) trace toutes les actions admin.',
      },
      {
        h: '11. Paiements (Stripe Payments Canada Ltd.)',
        p: 'Quand tu paies un tier (1, 2 ou 3) ou que tu t’abonnes au mode dépositaire, le portail crée une session de paiement chez Stripe et te redirige vers leur page hébergée. <strong>Tes informations de carte ne transitent jamais par marc-portal</strong>. Elles vont directement à Stripe. Ce que je transmets à Stripe : ton adresse courriel (pour le reçu), le montant, la devise (CAD), et le nom du projet sur la ligne de facturation. Ce qui en est exclu : ton nom, ton adresse postale, ton numéro de téléphone. Stripe ne reçoit rien de tout cela de ma part. Stripe Tax n’est pas activé. <strong>Pour les clients québécois, l’entité de traitement principale est Stripe Payments Canada Ltd. (Toronto)</strong>. Le transfert direct depuis marc-portal aboutit donc chez une entité canadienne, ce qui réduit substantiellement (mais n’élimine pas complètement) l’exposition au sens de la Loi 25 art. 17 : Stripe effectue ensuite, à l’interne, des transferts vers ses affiliés américains pour l’infrastructure mondiale, encadrés par leur DPA. La rétention chez Stripe suit leur politique standard (7 ans pour les obligations CRA + FINTRAC, donc plus longue que la rétention sur marc-portal). Une EFVP propre à Stripe documente l’analyse complète. <A href="/pia#stripe">texte intégral de l’EFVP</a>. Tu peux gérer ton mode de paiement, voir tes reçus, et annuler ton abonnement via le portail client Stripe accessible depuis ta page <a href="/me">/me</a>. <strong>À noter : le reçu officiel arrive de Stripe (noreply@stripe.com), pas de marc-portal. C’est normal.</strong>',
      },
      {
        h: '12. Modifications',
        p: 'Toute modification matérielle de cette politique te sera notifiée par courriel à l’adresse de ton compte avant son entrée en vigueur. Les modifications mineures (clarifications, corrections grammaticales) sont datées en haut de la page sans notification individuelle.',
      },
    ],
  },
  // from src/pages/Question.tsx (COPY)
  // Single-use copy, so inline (house pattern 2).
  question: {
    pageTitle: 'Poser une question',
    heading: 'Pose ta question',
    lead: 'Pas besoin de compte ni de demande. Écris-moi ce que tu veux savoir, par exemple « est-ce le genre de truc que tu fais ? », et je te réponds par courriel.',
    emailLabel: 'Ton courriel',
    emailHint: 'Seulement pour te répondre. Je ne l’utilise pas autrement.',
    bodyLabel: 'Ta question',
    bodyPlaceholder: 'Ex : je gère un club de course, j’aimerais suivre les inscriptions…',
    send: 'Envoyer',
    sending: 'Envoi…',
    successHeading: 'Reçu, je te réponds par courriel.',
    successBody:
      'En général dans les 72 h. Si finalement tu veux lancer quelque chose, une demande se démarre en quelques minutes.',
    startRequest: 'Démarrer une demande →',
    backHome: 'Retour à l’accueil',
    errors: {
      email: 'Ce courriel ne semble pas valide.',
      body: `Ta question doit faire entre ${QUESTION_LIMITS.bodyMin} et ${QUESTION_LIMITS.bodyMax} caractères.`,
      rateLimit: 'Beaucoup de questions en peu de temps. Réessaie dans une heure.',
      generic: 'Hmm, ça n’a pas passé. Réessaie dans un instant.',
    },
  },
  // from src/pages/SessionPage.tsx (QUICK_REPLY)
  /** One-tap triage replies, written in the visitor's language (the language
   *  they filled the form in), first person, no filler. */
  sessionQuickReply: {
    yes: 'Oui, ça m’intéresse. Je classe ta demande et je t’écris ici le prix et la suite dans les prochains jours.',
    no: 'Merci de m’avoir écrit. Cette fois c’est non: ce n’est pas un projet que je peux bien faire. Je te laisse quelques pistes ici pour avancer autrement.',
    more: 'Merci, c’est une belle piste. Il me manque quelques détails avant de te dire oui ou non. Réponds ici avec ce qui te vient, même en vrac.',
  },
  // from src/pages/SessionPage.tsx (COPY)
  sessionPage: {
    sectionsLabel: 'Sections de la session',
    pendingAttachments: 'Pièces jointes en attente',
    title: 'Session',
    eyebrow: 'Session',
    loading: 'Chargement…',
    notFound: 'Session introuvable.',
    forbidden: 'Tu n’as pas accès à cette session.',
    threadHeading: 'Discussion',
    firstMsg: 'Ta demande',
    firstMsgAdmin: 'Sa demande',
    noneAdmin: 'Aucun message pour l’instant.',
    arcPinnedHeading: 'Le croquis de départ',
    arcShippedHeading: 'Du croquis au livré',
    arcSketchLabel: 'Le croquis',
    arcShippedLabel: 'Le livré',
    arcViewLive: 'Voir en ligne ↗',
    arcShippedFallback: 'Projet livré',
    certificateHeading: 'Le certificat de passation',
    certificateBody:
      'Une page signée : le projet, la date, et tout ce qui t’a été remis. À télécharger et à garder.',
    certificateDownload: 'Télécharger le certificat ↓',
    declineHeading: 'Pas retenu, mais pas un cul-de-sac',
    declineLead:
      'Ce projet n’est pas un fit pour moi cette fois. Ça n’enlève rien à l’idée. Juste, ce n’est pas moi qui devrais la bâtir.',
    declineNoteFrom: 'Le mot de Marc',
    declinePointersHeading: 'Où aller à partir d’ici',
    declinePointerTier0:
      'Les outils gratuits du Tier 0 règlent souvent les plus petits besoins, sans personne au milieu.',
    declinePointerTier0Link: 'Voir le Tier 0 →',
    declinePointerIntake:
      'Si l’idée évolue ou grossit, la porte reste ouverte. Une nouvelle demande, quand tu veux.',
    declinePointerIntakeLink: 'Nouvelle demande →',
    declineNoteEditorLabel: 'Note de refus : le « non » généreux, visible par le visiteur',
    declineNoteEditorPlaceholder:
      'Ce que tu ferais à sa place : quel patron Tier 0, quel gabarit, qui d’autre aller voir…',
    declineNoteEmpty:
      'Aucune note pour l’instant : le visiteur ne voit que les repères ci-dessous.',
    declineNoteSave: 'Enregistrer la note',
    declineNoteSaving: 'Enregistrement…',
    declineNoteError: 'L’enregistrement de la note a pas passé. Réessaie.',
    none: 'Je te réponds en 72 h. Laisse-moi un mot ici dès que tu en as un.',
    placeholder: 'Écris un message…',
    sending: 'Envoi…',
    send: 'Envoyer',
    sendError: 'L’envoi a pas passé. Ton message est encore là, réessaie.',
    you: 'Toi',
    marc: 'Marc',
    visitor: 'Visiteur',
    statusLabel: 'Statut',
    changeStatus: 'Changer le statut',
    statusHint: 'Clique une étape pour changer le statut de la session.',
    operatorPricingHeading: 'Niveau et tarification',
    tierHint:
      'Niveau de la session. C’est lui qui détermine le bouton « Payer » côté visiteur (Niveau 0 = gratuit, pas de bouton). Le « Niveau » plus bas, dans la fiche galerie, n’étiquette que la carte publique et ne change aucun prix.',
    tier4AmountLabel: 'Montant Tier 4 (CAD)',
    tier4AmountHint:
      'Saisis le montant convenu en dollars canadiens. Le bouton « Payer (sur devis) » apparaît côté visiteur quand cette valeur est définie. Laisse vide pour cacher le bouton (pas de devis encore).',
    tier4AmountPlaceholder: 'ex. 9000',
    tier4AmountSave: 'Enregistrer',
    tier4AmountClear: 'Effacer',
    tier4AmountInvalid: 'Entre un montant entre 100 et 100 000 $.',
    tier3SplitLabel: 'Versements Tier 3',
    tier3SplitHint:
      'Choisis le découpage des versements pour ce projet Tier 3 : 50/50 (deux versements) ou 40/40/20 (trois versements). Par défaut : 50/50.',
    tier3Split5050: '50 / 50',
    tier3Split404020: '40 / 40 / 20',
    communityDiscountLabel: 'Tarif communautaire',
    communityDiscountOn: 'oui · −20 %',
    communityDiscountOff: 'non',
    communityDiscountHint:
      'Rabais de 20 % sur les versements de build (Tier 1-4). N’affecte ni le rapport de cadrage ni le mode dépositaire. Se fige dès qu’un versement est payé, bascule avant d’encaisser.',
    communityDiscountFrozen:
      'Figé : un versement a déjà été payé. Pour changer, il faut rembourser le ou les versements d’abord.',
    communityDiscountError: 'Échec : réseau ou serveur. Réessaie dans une seconde.',
    statusConfirmReject: (id: string) =>
      `Marquer la session ${id} comme refusée ? Le visiteur le verra. Continue ?`,
    statusConfirmShip: (id: string) =>
      `Marquer la session ${id} comme livrée ? Cette transition signale que c’est fini.`,
    statusConfirmReopenShipped: (id: string) =>
      `Rouvrir la session ${id} (déjà livrée) ? Le visiteur sera notifié.`,
    statusConfirmReopenRejected: (id: string) =>
      `Réactiver la session ${id} (refusée) ? Le visiteur sera notifié.`,
    intakeHeading: 'Intake',
    noIntake: 'Aucun contenu d’intake : la session a été démarrée vide.',
    backToInbox: '← Retour à la liste',
    backToMe: '← Retour à mes sessions',
    refreshing: 'Mise à jour…',
    editIntake: 'Modifier',
    doneEditing: 'Terminer',
    saving: 'Enregistrement…',
    saveError: 'Échec de l’enregistrement. Réessaie.',
    editHint: 'Clique un champ pour le modifier, puis clique ailleurs pour enregistrer.',
    staleConflict:
      'Cette session a été modifiée ailleurs. Elle a été rechargée, ré-applique ton changement.',
    capacityBlocked:
      'Déjà deux projets actifs : livre ou refuse l’un des deux avant d’en promouvoir un troisième.',
    requiredEmptyConfirm: 'Ce champ est requis. Le vider quand même ?',
    typeChangeWarn: 'Changer le type peut rendre tes autres réponses invalides. Continuer ?',
    withdrawCta: 'Retirer cette session',
    withdrawConfirm:
      'Retirer cette session du portail ? Cette action ne peut pas être annulée par toi-même.',
    withdrawError: 'Le retrait a pas passé. Réessaie.',
    withdrawn: 'Session retirée.',
    timelineHeading: 'Activité',
    timelineCreated: (d: string) => `Demande envoyée le ${d}`,
    timelineStatus: (from: string, to: string, by: string, d: string) =>
      `${from} → ${to} · par ${by} · ${d}`,
    timelineEmpty: 'Aucun changement de statut pour l’instant.',
    slaPrefix: 'Je te réponds',
    slaOverdue: 'En retard',
    slaDueAdmin: 'À répondre d’ici',
    slaOverdueAdmin: 'En retard, dû le',
    slaLeftAdmin: (h: number) => `reste ${h} h`,
    quickHeading: 'Réponse rapide',
    quickHint:
      'Poste le message type dans le fil et change le statut. Le visiteur reçoit un courriel.',
    quickYes: 'Oui',
    quickNo: 'Non',
    quickMore: 'Raconte-moi plus',
    quickError: 'Le message type a pas passé. Le statut a peut-être changé: vérifie le fil.',
    attachLabel: 'Joindre un fichier',
    attaching: 'Téléversement…',
    attachError: 'Téléversement échoué',
    attachRemove: 'Retirer',
    attachOpen: 'Ouvrir',
    attachMax: 'Max 5 fichiers, 10 Mo chacun',
  },
  // from src/pages/Tos.tsx (COPY)
  /**
   * Terms of service. Companion to /confidentialite: that page says what happens
   * to your data, this one says what happens to your money and your code.
   *
   * Sections 2 to 8 restate what the site already says elsewhere (prices in
   * i18n.ts `pricing`, the Stripe schedule in the journey steps, the manual
   * refund flow in PaymentActions, the ownership FAQ, the active-build cap in
   * functions/_lib/sessions.ts). When one of those sources changes, this page
   * changes with it (see Tos.feature.json).
   *
   * Marc has NOT yet confirmed these clauses, which are new drafting and not
   * restated from anywhere: the contract-starts-at-first-payment line (2), the
   * reuse-my-own-tooling carve-out (7), the "you grant me the right to use what
   * you send" line (9), the liability cap (10), the decline-or-stop-a-project
   * right (12), accepted-projects-keep-their-terms (13), and the governing-law
   * choice (14). Also not lawyer-reviewed: a Quebec lawyer should read the page
   * before anyone treats it as binding. Tracked in Tos.feature.json.
   *
   * Same shell as Privacy.tsx (the `.privacy` CSS block) on purpose: two legal
   * pages that look alike read as one set.
   */
  tos: {
    pageTitle: 'Conditions',
    title: 'Conditions d’utilisation',
    intro:
      'Ce que tu peux attendre de moi, ce que j’attends de toi, et ce qui arrive à l’argent et au code. C’est court parce que la pratique est petite : une personne, un portail, des projets à la fois.',
    asOf: 'En vigueur : 2026-10-16. Dernière mise à jour : 2026-10-16.',
    sections: [
      {
        h: '1. Qui je suis',
        p: 'Je m’appelle Marc, je suis développeur au Québec et je travaille seul. Ces conditions s’appliquent entre toi et moi pour tout ce que tu fais sur ce portail. Pour me joindre : <a href="mailto:marc@marcportal.com">marc@marcportal.com</a>. Ce qui touche tes renseignements personnels est dans la <a href="/confidentialite">politique de confidentialité</a>.',
      },
      {
        h: '2. Ce que le portail fait',
        p: 'Tu décris ce que tu veux construire dans l’intake, je lis, puis je décide si ça rentre dans ma pratique et à quel niveau. Soumettre un intake ne t’engage à rien et ne m’engage à rien : c’est une demande, pas un contrat. Le contrat commence quand je t’accepte et que tu paies le premier versement.',
      },
      {
        h: '3. Combien de projets en même temps',
        p: 'Je mène deux builds actifs à la fois, pas plus. La file d’attente (le triage) n’a pas de plafond, donc ton projet peut attendre son tour. Je te dis où tu en es, mais je ne promets pas de date de départ avant d’avoir accepté ton projet.',
      },
      {
        h: '4. Les niveaux et les prix',
        p: 'Niveau 0, c’est gratuit et libre-service. Niveau 1 : 750 $. Niveau 2 : 1 800 $. Niveau 3 : 3 600 $. Niveau 4 : 7 500 $ et plus, soumis sur devis. Tout est en dollars canadiens, taxes en sus si elles s’appliquent. Le prix est figé avant qu’on commence : si le travail déborde, c’est sur moi. Les OBNL et les projets communautaires ont 20 % de moins sur les niveaux 1 à 4, appliqués à la main au triage.',
      },
      {
        h: '5. Les paiements',
        p: 'Tu paies par Stripe, sur leur page hébergée. Niveau 1 : le montant au complet au départ. Niveau 2 : 900 $ au départ, le solde à la livraison. Niveaux 3 et 4 : un premier versement, le reste selon ce qu’on a écrit ensemble. Le reçu officiel vient de Stripe, pas de moi. Le détail de ce que Stripe reçoit est à la <a href="/confidentialite#section-11">section 11 de la politique de confidentialité</a>.',
      },
      {
        h: '6. Les remboursements',
        p: 'Il n’y a pas de bouton de remboursement automatique. Tu m’écris, je regarde ce qui a été livré, et je te réponds sous 2 jours ouvrables. Chaque demande se règle à la main, au cas par cas, et je préfère qu’on en parle avant que ça s’envenime. Rien dans cette section ne limite ce que la loi te donne comme consommateur.',
      },
      {
        h: '7. À qui appartient le code',
        p: 'À toi, dans tous les cas. Tu as deux façons de finir. « Tout à toi » : tu détiens le dépôt, le domaine et les comptes dès le jour 1. « Je m’en occupe » : je garde les clés en dépositaire, je te les transfère sur demande, sans frais, en environ une semaine. Les détails et la liste de contrôle sont sur la page <a href="/handoff">handoff</a>. Je garde le droit de réutiliser mes propres outils et mon savoir-faire d’un projet à l’autre, mais pas ce qui est propre à ton projet.',
      },
      {
        h: '8. Le mode dépositaire',
        p: 'Si tu me laisses les clés, je garde ton site en ligne et à jour pendant que l’abonnement est actif. Tu peux l’annuler en tout temps depuis le portail client Stripe, accessible à partir de ta page <a href="/me">/me</a>. Pour reprendre la main, tu attestes savoir gérer les points de la liste de la page handoff : si tu coches sans les connaître et que le site casse, ce n’est pas un bogue que je répare gratuitement.',
      },
      {
        h: '9. Ce que j’attends de toi',
        p: 'Décris ton projet honnêtement, envoie seulement du contenu que tu as le droit d’utiliser, et ne cherche pas à contourner le portail (accès aux comptes des autres, tests de charge, scripts qui martèlent les formulaires). Ton adresse courriel est ta clé : la personne qui contrôle ta boîte contrôle ton compte, alors garde-la en sécurité. Tu me donnes le droit d’utiliser ce que tu m’envoies, uniquement pour faire le travail.',
      },
      {
        h: '10. Garanties et responsabilité',
        p: 'Je livre du travail soigné et testé, mais aucun logiciel n’est sans bogue, et je ne garantis pas que ton projet fera le résultat d’affaires que tu espères. Dans la mesure permise par la loi du Québec, ma responsabilité envers toi pour un projet se limite à ce que tu m’as payé pour ce projet. Cette limite ne s’applique pas à une faute intentionnelle ou lourde, ni à un dommage corporel, et elle ne retire aucun droit que la loi t’accorde.',
      },
      {
        h: '11. Disponibilité du portail',
        p: 'Le portail est tenu par une seule personne qui a aussi un emploi de jour. Je fais mon possible pour qu’il soit en ligne, mais je ne promets pas de disponibilité garantie. Une panne ou une maintenance ne te donne pas droit à une compensation, sauf si elle m’empêche de livrer ce que tu as payé.',
      },
      {
        h: '12. Y mettre fin',
        p: 'Tu peux arrêter quand tu veux : supprime ton compte depuis ta page <a href="/me">/me</a> (voir la <a href="/confidentialite#section-8">section 8 de la politique de confidentialité</a>) ou écris-moi. Les sommes déjà versées se règlent selon la section 6. De mon côté, je peux refuser ou arrêter un projet qui ne marche pas, en t’expliquant pourquoi et en réglant avec toi ce qui a été payé et ce qui a été fait.',
      },
      {
        h: '13. Changements',
        p: 'Si je change ces conditions de façon importante, je t’écris à l’adresse de ton compte avant que ça entre en vigueur. Les petites corrections (une faute, une clarification) sont datées en haut de la page sans avis individuel. Un projet déjà accepté garde les prix et les modalités en vigueur le jour où je l’ai accepté.',
      },
      {
        h: '14. Droit applicable',
        p: 'Ces conditions sont régies par les lois du Québec et du Canada qui s’y appliquent. Un litige qu’on n’arrive pas à régler à deux relève des tribunaux du Québec. Si ces conditions et la loi ne disent pas la même chose, c’est la loi qui gagne.',
      },
    ],
  },

  // from src/components/Scorecard.tsx (COPY)
  scorecard: {
    eyebrow: 'a2 · le bulletin du portail',
    title: 'Le portail, noté en public',
    lead: "Pas de captures d'écran de tableaux de bord. Les chiffres ci-dessous sont mesurés : certains figés au moment du déploiement, d'autres lus en direct à l'ouverture de cette page.",
    tests: 'Tests automatisés',
    testsSub: 'exécutés à chaque build',
    perf: 'Performance',
    perfSub: (iso: string) => `Lighthouse · ${formatDate(iso, 'fr')}`,
    perfPending: 'première mesure à venir',
    health: 'Service',
    healthOk: 'opérationnel',
    healthDown: 'dégradé',
    healthLoading: 'vérification…',
    healthSub: 'vérifié à la seconde',
    response: 'Réponse à l’intake',
    responseSub: (sla: number) => `médiane · cible ${sla} h`,
    responsePending: 'premier dossier à venir',
    shipped: 'Projets livrés',
    shippedSub: 'engagements menés à terme',
    build: 'Build déployé',
    buildSub: (iso: string) => `déployé le ${formatDate(iso, 'fr')}`,
    unavailable: 'indisponible',
  },
  // from src/components/SiteSearch.tsx (COPY)
  siteSearch: {
    triggerLabel: 'Rechercher dans le site',
    placeholder: 'Cherche une page, une section, un service…',
    dialogLabel: 'Recherche',
    suggested: 'Pour commencer',
    matches: 'Résultats',
    onMap: 'sur la carte ↗',
    close: 'fermer',
    hint: '↑↓ naviguer · ↵ ouvrir · ⌘↵ voir sur la carte · échap fermer',
    empty: (q: string) => `Rien trouvé pour « ${q} ».`,
    kinds: {
      page: 'page',
      section: 'section',
      service: 'service',
      endpoint: 'API',
      table: 'donnée',
      binding: 'config',
      'admin-tile': 'admin',
    } as Record<NodeKind, string>,
  },
  // from src/pages/Meta.tsx (COPY)
  meta: {
    pageTitle: 'Sous le capot',
    folio: `№ ${PAGE_FOLIOS.meta} : sous le capot`,
    stampLabel: 'MÉTA',
    stampSub: 'SOUS · LE · CAPOT',
    metaDescription:
      'Le portail marc.portal documenté par lui-même : chaque fonctionnalité, son problème, ses décisions.',
    backHome: "← Retour à l'accueil",
    eyebrow: 'méta · le portail, raconté par lui-même',
    title: 'Sous le capot',
    lead: "Ce portail se documente lui-même. Chaque fonctionnalité ci-dessous est décrite à partir de ce que le code fait vraiment, et la description est rangée juste à côté de ce code. C'est ce qui me permet de te dire « oui c'est solide » sans avoir à le prouver à chaque fois.",
    leadSecond:
      "Clique une carte pour l'ouvrir : le problème, comment c'est bâti, les décisions prises, les limites connues. La date à droite est la dernière transition d'état. Vert sous 90 jours, jaune entre 90 et 180, ambre au-delà.",
    countLabel: (n: number) => `${n} fonctionnalité${n === 1 ? '' : 's'}`,
    asOf: (iso: string) => `Manifeste généré le ${formatDate(iso, 'fr')}.`,
    decisionsLabel: (n: number) => `${n} décision${n === 1 ? '' : 's'}`,
    toggleLabel: 'détails',
    sectionProblem: 'Le problème',
    sectionAnalysis: "Comment c'est bâti",
    sectionDecisions: 'Décisions prises',
    decisionWhy: 'Pourquoi',
    decisionReco: 'Ce qu’on en retient',
    decisionAlt: 'Autres pistes considérées',
    sectionCriteria: 'Critères de réussite',
    sectionLimits: 'Limites connues',
    sectionHistory: 'Historique des états',
    inCode: 'Dans le code',
    liveLabel: 'voir en direct →',
    freshFresh: 'frais',
    freshWarm: 'tiède',
    freshStale: 'à revoir',
    journeyCta: 'Voir le parcours complet (les 12 étapes) →',
    statusLabels: {
      active: 'actif',
      draft: 'brouillon',
      frozen: 'figé',
      rejected: 'rejeté',
    } as Record<string, string>,
  },
  // from src/pages/MyData.tsx (COPY)
  myData: {
    pageTitle: 'Mes données',
    eyebrow: 'loi 25 · droit d’accès',
    title: 'Ce que je détiens sur toi',
    lead: 'Voici, en clair, toutes les données que ce portail garde à ton sujet. La Loi 25 te donne le droit de les voir.',
    generatedFor: (email: string) => `Préparé pour ${email}`,
    generatedAt: (iso: string) => `le ${formatDate(iso, 'fr')}`,
    countLine: (n: number) =>
      n === 0 ? 'Aucune session, donc presque rien.' : `${n} session${n > 1 ? 's' : ''}.`,
    downloadJson: 'Télécharger en JSON',
    print: 'Imprimer',
    loading: 'Je rassemble tes données…',
    loadError: 'Impossible de charger tes données pour l’instant.',
    retry: 'Réessayer',
    empty:
      'Je ne détiens aucune session à ton nom. Le seul renseignement que je garde est ton courriel, pour te reconnaître quand tu reviens.',
    notLoggedIn: 'Connecte-toi pour voir les données que je garde sur toi.',
    signIn: 'Se connecter',
    sessionHeading: (title: string) => title,
    statusLabel: 'État',
    createdLabel: 'Ouverte le',
    updatedLabel: 'Dernière mise à jour',
    napkinHeading: 'Le croquis que tu as apporté',
    threadHeading: (n: number) =>
      n === 0
        ? 'Aucun message échangé.'
        : `${n} message${n > 1 ? 's' : ''} échangé${n > 1 ? 's' : ''}`,
    you: 'Toi',
    marc: 'Marc',
    attachmentsLine: (n: number) => `${n} pièce${n > 1 ? 's' : ''} jointe${n > 1 ? 's' : ''}`,
    intakeUnavailable: 'Les détails de cette demande ne sont plus lisibles.',
    rightsHeading: 'Tes droits',
    rightsBody:
      'Tu peux corriger ces renseignements en m’écrivant dans le fil d’une session. Tu peux aussi tout effacer, d’un coup, depuis ton espace, aucune question posée.',
    erasureLink: 'Effacer tout mon compte →',
    privacyLink: 'Lire la politique de confidentialité ↗',
    backToMe: '← Retour à mon espace',
    statusNames: {
      draft: 'reçue',
      triage: 'en triage',
      active: 'en cours',
      shipped: 'livré',
      rejected: 'pas retenu',
    } as Record<SessionStatus, string>,
  },
  // from src/pages/Passage.tsx (COPY)
  passage: {
    pageTitle: 'Ton passage',
    metaDescription:
      'Reçu de ton passage sur marcportal. Ce que les cookies, le stockage local et les pages parcourues révèlent de ta visite. Aucun envoi serveur.',
    eyebrow: 'loi 25 · ton passage en papier',
    title: 'Ton passage',
    folio: `№ ${PAGE_FOLIOS.passage} : ton passage`,
    stampLabel: 'REÇU',
    stampSub: 'AUCUN MONTANT DÛ',
    lead: 'Un reçu, comme au resto : voici ce que ton onglet sait de ta visite, en clair. Tu peux l’imprimer, le sauvegarder, ou simplement le lire et fermer l’onglet. Rien ici n’est envoyé à un serveur. Tout est lu dans ton navigateur.',
    printCta: 'Imprimer le reçu',
    receiptHeader: 'Café Marc-Portal · Notre-Dame-de-Grâce, Québec',
    receiptDate: (d: string) => `Date : ${d}`,
    receiptVisit: (n: number) => `Passages dans cet onglet : ${n}`,
    cookiesHeading: 'Cookies servis à table',
    cookiesEmpty: 'Aucun cookie servi pour le moment. Tu n’as pas encore demandé l’addition.',
    cookieDescriptions: {
      mp_session: 'Te reconnaît quand tu reviens (signé, HttpOnly, 7 jours).',
      mp_csrf: 'Anti-falsification de formulaire (lisible par le site, par session).',
      mp_lang: 'Ta langue préférée (30 jours).',
      mp_en_nudge_dismissed:
        'Reliquat de l’ancienne bannière anglaise (retirée en octobre 2026). Plus rien ne le lit.',
    } as Record<string, string>,
    cookieGeneric: 'Cookie d’usage interne au portail.',
    localStorageHeading: 'Mémo gardé dans ton navigateur',
    localStorageEmpty: 'Aucune note locale : ton navigateur ne garde rien de ce portail.',
    visitsHeading: 'Pages parcourues (dans cet onglet)',
    visitsEmpty:
      'Aucune page enregistrée : soit tu viens d’arriver, soit ton navigateur bloque le stockage de session.',
    visitsDwell: (ms: number) => formatDwell(ms),
    visitsActive: 'page courante',
    apisHeading: 'Demandes en cuisine (API)',
    apisBody:
      'Le portail appelle quelques routes publiques au chargement : /api/capacity (combien je peux prendre), /api/public/projects (la galerie), /api/public/vouches (les témoignages), /api/tenant (qui héberge cette page). Aucune analytique. Aucun pixel. Aucun suivi tiers.',
    thirdHeading: 'Tiers parties sollicitées',
    thirdBody:
      'Par défaut, aucune. Le journal d’erreurs Sentry s’active uniquement si quelque chose se brise pendant ta visite, et même là, ton courriel ou tes messages ne sont pas envoyés. Plus de détails dans la',
    thirdLink: 'fiche PIA',
    totalLine: 'Total : 0,00 $ · Merci de ton passage.',
    backHome: '← Retour à l’accueil',
    relatedHeading: 'Pour aller plus loin',
    relatedDossier: 'Ce que je détiens vraiment sur toi (le carnet) →',
    relatedPrivacy: 'La politique de confidentialité (la version légale) ↗',
    relatedPia: 'Comment je protège tes données (la fiche PIA) ↗',
  },
  // from src/pages/AdminToday.tsx (COPY)
  // Operator-only surface — inline COPY block per the i18n convention.
  // FR is Québécois register (not France), matching the rest of the admin
  // surfaces (see CLAUDE.md "House voice — copy").
  adminToday: {
    eyebrow: 'console',
    title: 'Aujourd’hui',
    sub: 'Tout ce qui demande ton attention, en une page. Capacité, sessions vivantes, paiements en retard, messages en attente, santé du système, dépositaires.',
    loading: 'Chargement…',
    failed: 'Impossible de charger le tableau. Recharger ?',
    refresh: 'Recharger',
    refreshed: (s: string) => `Mis à jour ${s}`,
    liveSummary: (c: LiveCounts) =>
      `Tableau à jour. Actifs : ${c.active}. Triage : ${c.triage}. Sans réponse : ${c.unanswered}. Paiements en retard : ${c.overdue}. SLA dépassé : ${c.sla}.`,

    capacityHeading: 'Capacité',
    capacityActive: 'Actif',
    capacityOf: 'sur',
    capacityTriage: 'Triage',
    capacityNote:
      'Plafond : 2 builds actifs. Le triage n’a pas de plafond. Le serveur refuse toute promotion vers « actif » qui dépasserait deux.',

    sessionsHeading: 'Sessions vivantes',
    sessionsEmpty: 'Aucune session vivante. Pas de feu, profite.',
    open: 'Ouvrir →',
    waitingFor: 'Visiteur en attente',
    lastReply: 'Dernier mot',
    paid: 'payée',
    pending: 'à payer',
    failed_: 'échouée',
    notePrefix: 'Note',

    overdueHeading: 'Paiements en retard',
    overdueIntro:
      'Tranche de construction non payée depuis plus de 7 jours. Un mot rapide au visiteur règle souvent la chose.',
    overdueEmpty: 'Aucun retard.',

    slaHeading: 'SLA dépassé',
    slaIntro:
      'Brouillon ou triage de plus de 72 h. C’est la promesse faite dans la copie de l’intake.',
    slaEmpty: 'Tout est dans les temps.',

    unansweredHeading: 'Messages sans réponse',
    unansweredIntro: 'Le visiteur a écrit, tu n’as pas encore répondu.',
    unansweredEmpty: 'Boîte vide.',

    healthHeading: 'Santé du système',
    healthOutbox: 'Outbox',
    healthOutboxPending: 'en attente',
    healthOutboxStuck: 'bloquées',
    healthEmail: 'Courriel (7 j)',
    healthBounces: 'bounces',
    healthComplaints: 'plaintes',
    healthAlerts: 'Alertes opérateur ouvertes',
    healthAllGood: 'Rien à signaler.',
    digestStaleHeading: 'Cron quotidien : silencieux',
    digestStaleNever:
      'Le digest quotidien n’a jamais signalé son passage. Vérifie cron-job.org : le job est-il toujours actif ?',
    digestStaleAgo: (s: string) =>
      `Le digest quotidien n’a pas signalé son passage depuis ${s}. Cron-job.org est probablement en panne ou désactivé.`,

    custodianHeading: 'Dépositaires',
    custodianPastDueHeading: 'Paiement en retard',
    custodianRecentHeading: 'Basculés récemment vers « tout à toi »',
    custodianPastDueEmpty: 'Aucun.',
    custodianRecentEmpty: 'Aucun depuis 30 j.',

    severity: {
      urgent: 'urgent',
      warn: 'attention',
      info: 'à savoir',
      muted: 'ok',
    },
    statusLabel: {
      draft: 'brouillon',
      triage: 'triage',
      active: 'actif',
      shipped: 'livré',
      rejected: 'refusé',
    },
    days: (n: number) => `${n} j`,
    hours: (n: number) => `${n} h`,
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
    collapse: 'Collapse',
    expand: '+ Details',
    why: 'Why',
    how: 'How',
    gotcha: 'Gotcha',
    verify: 'Verify',
    parallel: {
      lede: 'Two parallel tracks. Checking a dev step (A) “unblocks” the visitor step (B) that depends on it. Red rows are silent breakage waiting to happen.',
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
    folio: (n: string) => `№ ${n}: self-serve`,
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
      magicLinkResent: 'Link resent: check your email.',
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
    folio: (n: string) => `№ ${n}: the gallery`,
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
    folio: (n: string) => `№ ${n}: the journey`,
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
    folio: (n: string) => `№ ${n}: testimonials`,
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
  // from src/components/EmailTestCard.tsx (COPY)
  emailTestCard: {
    title: 'Email notifications',
    desc: 'Sends a sample of each email type to your inbox, just like a visitor receives them. Synthetic data, no real session touched.',
    langLabel: 'Batch language',
    fr: 'FR',
    en: 'EN',
    fire: 'Send the bundle',
    sending: 'Sending… (~8 s)',
    done: (n: number, recipient: string) => `${n} sent to ${recipient}.`,
    fail: 'Failed. See the console.',
    miss: (n: number) => `(${n} not delivered)`,
    failed: 'failed',
  },
  // from src/components/ProjectCardPreview.tsx (iframe title)
  projectCardPreview: {
    previewSuffix: 'preview',
  },
  // from src/components/FeatureContinue.tsx (COPY)
  featureContinue: {
    tourEyebrow: 'Continue the tour',
    tourHint:
      'The site loops: six features, each linked by colour. Follow the dot to reach the next one.',
    metaEyebrow: 'Behind the scenes',
    metaHint:
      'The pages that show how the site is built and how your data is protected. Keep going, or head back to the map any time.',
    backHome: 'Back to home',
  },
  // from src/components/FirstNameCard.tsx (COPY)
  firstNameCard: {
    eyebrow: 'preferences',
    title: 'What should I call you',
    description:
      'Your first name (or whatever you go by). I use it in emails. Optional, leave it blank.',
    label: 'First name',
    placeholder: 'e.g. Marc',
    loading: 'Loading…',
    save: 'Save',
    saving: 'Saving…',
    saved: 'Saved.',
    cleared: 'Cleared.',
    error: "Couldn't save. Try again.",
    tooLong: '80 characters max.',
  },
  // from src/components/intake/ProposalSheet.tsx (COPY)
  proposalSheet: {
    docTitle: 'Project brief',
    preparedFor: 'Prepared for',
    projectType: 'Project type',
    submitted: 'Submitted',
    place: 'marc.portal · Québec',
    noAnswer: 'No answer',
  },
  // from src/components/intake/SessionStatusStrip.tsx (COPY)
  sessionStatusStrip: {
    label: 'Session stage',
    draft: 'Received',
    triage: 'Triage',
    active: 'In progress',
    shipped: 'Shipped',
    // "Declined", not "Rejected": the one EN word for this state on every
    // visitor-facing surface (the DB enum stays `rejected`).
    rejected: 'Declined',
  },
  // from src/components/intake/SessionTierStrip.tsx (COPY)
  sessionTierStrip: { label: 'Session tier', free: 'free', quoted: 'quoted', clear: 'None' },
  // from src/components/LangPrefCard.tsx (COPY)
  langPrefCard: {
    eyebrow: 'preferences',
    title: 'Email language',
    description: 'Which language should I speak in your inbox? Change your mind anytime.',
    fr: 'Français',
    frHint: 'Informal “tu”, 1 800 $',
    en: 'English',
    enHint: 'Plain “you”, $1,800',
    loading: 'Loading…',
    saving: 'Saving…',
    saved: 'Preference saved.',
    error: "Couldn't save. Try again.",
  },
  // from src/components/Map/FeatureIndex.tsx (COPY)
  featureIndex: {
    eyebrow: 'Active filter',
    pages: 'Pages',
    sections: 'Home sections',
    faq: 'FAQ',
    tabs: 'Inside a session',
    tabsHint: 'Tabs: shown in any session.',
    clear: 'Show all',
    surface: 'surface',
    surfacePlural: 'surfaces',
    empty: 'No public surface for this colour.',
  },
  // from src/components/Map/layers/AdminLayer.tsx (COPY)
  adminLayer: {
    locked: (sections: number, total: number) =>
      `Operator console: ${sections} sections, ${total} tiles. Hidden in visitor view.`,
    signIn: 'Sign in',
  },
  // from src/components/Map/layers/DataLayer.tsx (COPY)
  dataLayer: {
    mapLabel: 'Data flow map',
    listLabel: 'Data flow map (list)',
  },
  // from src/components/Map/layers/JourneysLayer.tsx (COPY)
  journeysLayer: {
    mapLabel: 'Journey map',
    stepsLabel: 'Journey steps',
  },
  // from src/components/Map/layers/PagesLayer.tsx (COPY)
  pagesLayer: {
    mapLabel: 'Pages map',
    listLabel: 'Pages map (list)',
  },
  // from src/components/Map/layers/VisionLayer.tsx (COPY)
  visionLayer: {
    mapLabel: 'Big picture map',
    listLabel: 'Big picture map (list)',
    open: (featureLabel: string) =>
      `Open “${featureLabel}”: see every page and section in this colour`,
  },
  // from src/components/Map/MapLegend.tsx (LAYER_LABELS)
  mapLegend: {
    vision: 'Big picture',
    pages: 'Pages',
    data: 'Data flow',
    journeys: 'Journeys',
    admin: 'Admin',
    previewAsUser: 'Preview as visitor',
    exitPreview: 'Exit preview',
    journey: 'Journey:',
    groupLabel: 'Map layer',
  },
  // from src/components/Map/WalkthroughFilm.tsx (COPY)
  walkthroughFilm: {
    eyebrow: 'GUIDED TOUR',
    title: 'The journey, in motion',
    sub: 'The same structure as the map, but played out: from the home page to a real session. Pick a chapter or watch the whole thing.',
    play: 'Play the tour',
    back: '← Back to preview',
    iframeTitle: 'Guided tour of marc.portal',
    posterAlt: 'Guided tour preview',
    chaptersLabel: 'Tour chapters',
  },
  // from src/components/OperatorNotesPanel.tsx (COPY)
  operatorNotesPanel: {
    heading: 'Operator notes',
    sub: 'Your scratch pad for this session. The visitor never sees it. Use it for reminders, out-of-thread context, notes-to-self.',
    placeholder: 'Whatever you’re thinking…',
    save: 'Save',
    saving: 'Saving…',
    saved: 'Saved',
    clear: 'Clear',
    error: 'Save failed. Try again.',
    loadError: 'Couldn’t load the note. Try again later.',
    charLeft: (n: number) => `${n} characters left`,
    lastEdited: (s: string) => `Updated ${s}`,
    loading: 'Loading…',
  },
  // from src/components/PaymentActions.tsx (COPY)
  paymentActions: {
    projectHeading: 'Project payment',
    communityTag: 'community rate · 20%',
    communityAnchor: (regular: string) => `Regular ${regular} · −20%`,
    payInstallment: (idx: number, of: number, amount: string) =>
      of > 1 ? `Pay installment ${idx}/${of} (${amount}) →` : `Pay (${amount}) →`,
    installmentHint: "Available now if you'd like to pay ahead. Otherwise I'll email you. No rush.",
    quotePending:
      'Tier 4 quote pending: I post the amount in the thread below (and email you) within 72 h.',
    scopingPaid: 'Scoping report paid: $250 credited to your build.',
    scopingOffer:
      'Want a written scope and a firm quote before you commit? The scoping report is $250, fully credited to your build if you go ahead.',
    payScoping: 'Pay the scoping report ($250) →',
    askFirst: 'Question before paying? Drop me a note ↓',
    paid: 'Paid ✓',
    paidAmount: (amount: string) => `Paid · ${amount}`,
    partiallyRefunded: (amount: string) => `Partial refund: ${amount}`,
    fullyRefunded: (amount: string) => `Refunded · ${amount}`,
    checkoutPending: 'Opening checkout…',
    refundRequestLabel: 'Request a refund →',
    refundRequestHint:
      'No self-serve button: I handle each request by hand. Write to me and I reply within 2 business days.',
    refundRequestSubject: (sid: string) => `Refund request: session ${sid}`,
    refundRequestBody: (sid: string, paidAmount: string) =>
      `Hi Marc,\n\nI'd like to discuss a refund for request ${sid} (amount paid: ${paidAmount}).\n\nReason: [fill in]\n\nThanks.`,

    custodianHeading: 'Custodian mode',
    custodianRecommended: 'recommended',
    custodianActive: 'current mode',
    custodianPastDueLabel: 'payment past due',
    custodianEnded: 'ended',
    custodianDetailsLink: 'See the details ↗',
    custodianPitch:
      'Default mode at delivery. I hold the keys (repo, domain, Cloudflare, Resend) and keep the site online. Two annual plans: Watch ($120/yr. Monitoring, security patches, dependency updates) or Care ($400/yr. Everything in Watch, plus 2h/yr of tweaks and the priority queue). Bigger changes are billed at $75/hr. Cancel anytime. Auto-switches to "All yours".',
    custodianActiveBody:
      'I hold the repo, domain, and accounts in my name. Auto-renews annually. You can cancel or update the payment method via the Stripe portal.',
    custodianPastDueBody:
      'Stripe failed to charge your card. Update the payment method before the grace period ends, otherwise your mode auto-switches to "All yours".',
    custodianEndedBody:
      'Your custodian subscription has ended. You\'re now in "All yours" mode. Everything is in your name. You can re-subscribe to a plan anytime.',
    payWatch: 'Activate Watch ($120/yr) →',
    payCare: 'Activate Care ($400/yr) →',
    manageSub: 'Manage subscription ↗',
    manageSubPastDue: 'Update payment method ↗',

    toutAToiHeading: 'All yours',
    toutAToiOptOut: 'opt out of custodian',
    toutAToiCurrent: 'current mode',
    toutAToiEndedByCancel: 'current mode (subscription canceled)',
    toutAToiPitch:
      'Instead of Custodian: for visitors already comfortable with their stack. Everything moves to your name at delivery. You take back the repo, domain, Cloudflare account, and Resend setup. I’m no longer on the hook.',
    toutAToiAckIntro:
      "Before you confirm, tick the checkbox below. Custodian mode exists precisely because these tasks are tedious; if you tick without knowing them, you risk a site that breaks quietly and I won't fix it for free.",
    toutAToiSkillsHeading: 'I can handle:',
    toutAToiSkills: [
      'DNS records (A, CNAME, MX, TXT) at my registrar',
      'Cloudflare Pages deploys (env, domain, rollback)',
      'D1 migrations and exports (SQLite, connection secrets)',
      'Resend (SPF, DKIM, DMARC) for my domain',
      'Rotating API keys and HMAC secrets',
      'GitHub admin (collaborators, branches, deploys)',
    ],
    toutAToiAckCheckbox:
      "I confirm. I take responsibility for the stack. Marc isn't on the hook after delivery.",
    toutAToiConfirm: 'Confirm "All yours"',
    toutAToiAcking: 'Confirming…',
    toutAToiAckedOn: (date: string) => `Confirmed on ${date}`,
    toutAToiAckedBody:
      "You've taken responsibility for the stack. I transfer the accounts at delivery, and from there it's on you.",
    toutAToiSwitchToCustodian: 'Activate Custodian mode instead →',
    toutAToiAckError: 'Failed. Try again. The decision can also be made later.',

    testModeBadge: 'TEST MODE',
    testModeBody:
      'No real charge. To test a payment: card 4242 4242 4242 4242, any future date (e.g. 12/30), any CVC (e.g. 123), any postal/ZIP (e.g. H1A 1A1).',

    // Fetch/checkout failures. 503 (Stripe unconfigured) and 404 (nothing to
    // pay on this session) stay silent — that's a legitimate "nothing to
    // show" state, not an outage. This only covers genuine transient
    // failures (network, 5xx).
    summaryError: "The payment summary couldn't load.",
    summaryRetry: 'Retry',
    checkoutErrorGeneric: "Payment couldn't open. Try again.",
  },
  // from src/components/session/HandoffPreference.tsx (COPY)
  handoffPreference: {
    label: 'Who looks after hosting after delivery?',
    hint: 'Hosting, the domain name and email: the plumbing that keeps the site up. Nothing to decide right now, and “All yours” asks for a confirmation at delivery.',
    learnMore: 'See how it ends →',
    optionJe: 'I look after it for you (annual plan, recommended)',
    optionTout: 'I hand you everything and you look after it',
    optionParle: 'Let’s talk later',
    saving: 'Saving…',
  },
  // from src/components/SessionWhatsNext.tsx (COPY)
  sessionWhatsNext: {
    triagePlain:
      "I'm reading your request and will reply by email and in the thread: yes, no, or 'tell me more'.",
    triageWithSla: (w: string) =>
      `I reply ${w}: yes, no, or 'tell me more'. You'll also get an email when it's posted.`,
    slaOverdue: 'soon (a bit overdue)',
    rejected:
      'Marc declined this session: the reason is in the thread. You can open a new proposal anytime.',
    shippedAllYoursAcked:
      'Project shipped. You confirmed "All yours". Marc is transferring the accounts. You can still activate custodian mode later if needed.',
    shippedCustodianActive:
      'Project shipped. Custodian mode is active: I operate the site. Manage the subscription via the Stripe portal below.',
    shippedCustodianPastDue:
      "Project shipped. Custodian mode active but Stripe couldn't charge your card. Update the payment via the Stripe portal below before the grace period ends.",
    activeNoTier:
      "I accepted your project and I'm sizing it. You'll see the price and a Pay button here when it's ready, and by email too.",
    activeTier0:
      'I pointed you to a pattern or template (Tier 0). Details are in the thread below, and nothing is due.',
    activeLoading: 'I accepted your project. Loading payment details…',
    activeQuotePending:
      'I accepted your Tier 4 project. I post the quote in the thread below (and email you) within 72 h.',
    activeUnpaid: (of: number): string =>
      of > 1
        ? 'I accepted your project. Pay the first installment below to start the build.'
        : 'I accepted your project. Pay below to start the build.',
    activePartlyPaid: (paid: number, of: number) =>
      `Installment ${paid} of ${of} paid, I'm building. The next one is live below when you're ready.`,
    activePaid: "Project fully paid. I'm wrapping up. Delivery is coming, and I'll email you.",
  },
  // from src/components/StudioSign.tsx (COPY)
  studioSign: {
    eyebrow: "Marc's studio",
    open: 'Open for projects',
    waitlist: 'Waitlist open',
    resting: 'Québec · async',
    home: 'Back to the top of the home page',
  },
  // from src/lib/admin/hubSections.ts (SECTION_LABELS)
  hubSections: {
    working: 'Working surfaces',
    brand: 'Brand check',
    diag: 'Diagnostics',
    external: 'External dashboards',
  },
  // from src/lib/statusLabel.ts (STATUS_LABEL)
  statusLabel: {
    draft: 'received',
    triage: 'in triage',
    active: 'in progress',
    shipped: 'shipped',
    // "declined", not "rejected": the one EN word for this state on every
    // visitor-facing surface.
    rejected: 'declined',
  },
  // from src/pages/Admin.tsx (COPY)
  admin: {
    navLabel: 'Admin navigation',
    titleSuffix: 'Settings',
    appearance: 'Appearance',
    team: 'Team',
    billing: 'Billing',
    fleet: 'Fleet',
    audit: 'Audit log',
    showcase: 'Showcase',
    runbook: 'Runbook',
    today: 'Today',
    hub: 'Console',
    inbox: 'Inbox',
    vouches: 'Vouches',
    custodians: 'Custodians',
    trash: 'Trash',
    backToApp: '← Back to app',
    operator: 'Operator',
    owner: 'Owner',
    loading: 'Loading…',
    menuOpen: 'Menu ↓',
    menuClose: 'Menu ↑',
    menuAria: 'Open admin menu',
  },
  // from src/pages/AdminAudit.tsx (COPY)
  adminAudit: {
    eyebrow: 'audit log',
    title: 'Action history',
    sub: 'Reverse-chronological log of every operator action, for your memory and security.',
    error: 'Hmm, couldn’t load the log.',
    retry: 'Try again',
    forbidden: 'This page is for the operator only.',
    empty: 'No actions recorded yet: fresh slate.',
    cols: { when: 'When', actor: 'Actor', tenant: 'Buyer', action: 'Action' },
    filter: { actor: 'Filter by actor', action: 'Filter by action', clear: 'Clear' },
    matchCount: (shown: number, total: number) =>
      shown === total ? `${total} entries` : `${shown} / ${total} entries`,
    noMatch: 'No entries match the filters.',
  },
  // from src/pages/AdminCustodians.tsx (COPY)
  adminCustodians: {
    eyebrow: 'admin',
    title: 'Custodians',
    intro:
      'Every "I handle it" subscription, grouped by state. The transition logic (renewal, card failure, cancellation) lives in Stripe. This board reads the state the webhooks keep updated. The last section lists visitors who explicitly ticked "All yours" at delivery (custodian opt-out).',
    loading: 'Loading…',
    loadError: 'Could not load custodians. Try again.',
    retry: 'Retry',
    forbidden: 'Admin only.',
    backToInbox: '← Back to inbox',
    sectionActive: 'Active',
    sectionPastDue: 'Payment past due',
    sectionEnded: 'Subscription ended',
    sectionAllYours: '"All yours" confirmed',
    sectionEmpty: 'None.',
    countLabel: (n: number) => `${n} session${n === 1 ? '' : 's'}`,
    mrrLabel: 'MRR equivalent',
    mrrNote: (w: number, c: number) => `(${w} Watch · ${c} Care ÷ 12)`,
    untitled: 'Session without intake',
    open: 'Open →',
    ackedOnLabel: 'confirmed on',
    statusLabels: {
      active: 'active',
      past_due: 'past due',
      canceled: 'canceled',
      switched_to_tout_a_toi: 'switched to All yours',
      all_yours_acked: 'opt-out confirmed',
    },
  },
  // from src/pages/AdminEmailOutbox.tsx (COPY)
  adminEmailOutbox: {
    eyebrow: 'diagnostic · email',
    title: 'Email outbox',
    sub: 'Durable sends that failed once and are waiting for the daily cron’s next sweep. Stuck after 5 attempts. Retry here to debug.',
    loading: 'Loading…',
    forbidden: 'This page is for the operator only.',
    failed: 'Hmm, couldn’t load the list.',
    empty: 'Outbox is clear. Every durable send made it through.',
    refresh: 'Reload',
    refreshing: 'Refreshing…',
    cols: {
      to: 'Recipient',
      kind: 'Template',
      attempts: 'Attempts',
      lastError: 'Last error',
      created: 'Created',
      action: '',
    },
    retry: 'Retry',
    retrying: 'Sending…',
    delivered: 'Delivered ✓',
    alreadySent: 'Already sent',
    retryFailed: (err: string) => `Failed: ${err}`,
    stuckTag: 'stuck',
    pendingTag: 'pending',
  },
  // from src/pages/AdminHub.tsx (COPY)
  adminHub: {
    eyebrow: 'OPERATOR',
    title: 'Console',
    sub: 'Everything to operate the practice. Tiles grouped by use.',
    tools: 'Tools',
    proof: {
      title: 'Proposal PDF',
      hint: 'Opens the print preview with a sample brief. No intake to fill out.',
      action: 'Run the test',
      sampleAnswer: 'Sample answer: representative text to judge the layout.',
    },
  },
  // from src/pages/AdminInbox.tsx (COPY)
  adminInbox: {
    eyebrow: 'admin',
    title: 'Admin inbox',
    intro: 'All sessions, every status.',
    forbidden: 'Admin only.',
    loading: 'Loading…',
    loadError: 'Could not load sessions. Try again.',
    retry: 'Retry',
    none: 'No sessions.',
    open: 'Open →',
    refreshing: 'Refreshing…',
    logout: 'Sign out',
    viewTrash: 'View trash →',
    custodianLink: 'Custodian dashboard →',
    untitled: 'Session without intake',
    slaDueLabel: 'Reply by',
    slaOverdue: 'Overdue, was due',
    slaLeft: (h: number) => `${h} h left`,
    countLabel: (n: number) => `${n} session${n === 1 ? '' : 's'}`,
    needsAttentionHeading: 'Needs attention',
    filterAll: 'All',
    filterNew: 'New, needs a reply',
    filterActiveNoTier: 'Active w/o tier',
    filterT4NoQuote: 'Tier 4 w/o quote',
    filterShippedNoMode: 'Shipped: mode TBD',
    filterCustodianPastDue: 'Custodian past due',
    noFiltered: 'Nothing in this bucket.',
  },
  // from src/pages/AdminRunbook.tsx (COPY)
  adminRunbook: {
    eyebrow: 'runbook',
    title: 'Operator runbook',
    sub: 'Two parallel tracks: a new dev taking over the portal (A), and a visitor walking through under them (B). Check off in A → unblock B. Red row = silent breakage waiting to happen.',
    reset: 'Reset my progress',
    resetConfirm: 'Erase every check?',
  },
  // from src/pages/AdminShowcase.tsx (HOME_COPY)
  adminShowcaseHome: {
    title: 'Home page',
    tagline: 'Dynamic social card: live stats from D1.',
    openLabel: 'Open home',
  },
  // from src/pages/AdminTrash.tsx (COPY)
  adminTrash: {
    title: 'Trash',
    intro:
      'Withdrawn sessions (by visitor or by admin). Restoring brings them back with the status they had before withdrawal.',
    forbidden: 'Admin only.',
    loading: 'Loading…',
    loadError: 'Could not load the trash. Try again.',
    retry: 'Retry',
    none: 'No withdrawn sessions.',
    headerEmail: 'Visitor',
    headerStatus: 'Status',
    headerWithdrawn: 'Withdrawn',
    headerActions: '',
    restore: 'Restore',
    restoring: 'Restoring…',
    restoreError: "The restore didn't go through. Try again.",
    backToInbox: '← Inbox',
    refreshing: 'Refreshing…',
    statusLabels: {
      draft: 'Draft',
      triage: 'Triage',
      active: 'In progress',
      shipped: 'Shipped',
      rejected: 'Rejected',
    },
  },
  // from src/pages/AdminVouches.tsx (COPY)
  adminVouches: {
    title: 'Vouches',
    intro:
      'Moderation queue. Submissions are open, so everything lands as pending. Approve to publish on /vouches (and on the linked project page when attributed).',
    backToHub: '← Console',
    loading: 'Loading…',
    forbidden: 'Admin only.',
    refreshing: 'Refreshing…',
    refresh: '↻ Refresh',
    section: {
      pending: 'Pending',
      approved: 'Published',
      rejected: 'Rejected',
      trash: 'Trash',
    },
    sectionEmpty: {
      pending: 'No vouches awaiting moderation.',
      approved: 'Nothing published yet.',
      rejected: 'Nothing rejected.',
      trash: 'Trash is empty.',
    },
    allEmpty: 'No vouches submitted yet. They’ll show up here on the first submission.',
    relationshipLabels: {
      client: 'Client',
      colleague: 'Colleague',
      friend: 'Friend',
      other: 'Other',
    } as Record<VouchRelationship, string>,
    statusLabels: {
      pending: 'pending',
      approved: 'published',
      rejected: 'rejected',
    } as Record<VouchStatus, string>,
    submittedOn: 'Submitted',
    approvedOn: 'Published',
    deletedOn: 'Deleted',
    forSession: 'On project',
    openSession: 'open →',
    fromLabel: 'from',
    approve: 'Approve',
    reject: 'Reject',
    moveBackToPending: 'Back to pending',
    edit: 'Edit',
    cancel: 'Cancel',
    save: 'Save',
    saving: 'Saving…',
    softDelete: 'Delete',
    restore: 'Restore',
    fieldName: 'Name',
    fieldRelationship: 'Relationship',
    fieldBody: 'Body',
    fieldLink: 'Link (optional)',
    bodyCount: (n: number) => `${n} / ${VOUCH_LIMITS.bodyMin}–${VOUCH_LIMITS.bodyMax}`,
    confirmDelete: 'Soft-delete this vouch (recoverable from trash)?',
    errorGeneric: 'That failed. Try again?',
  },
  // from src/pages/Atelier.tsx (COPY)
  atelier: {
    pageTitle: 'The workshop',
    stampSub: 'DESIGN · SYSTEM',
    metaDescription:
      'The workshop: the visual system behind marc.portal, and every screen of the site verified automatically on every commit.',
    backHome: '← Back home',
    eyebrow: 'meta · the workbench, shown as-is',
    title: 'The workshop',
    lead: 'A site is judged on two things: the care in the drawing, and the rigor that holds it in place. This page shows both, out in the open. First the visual language, the parts the portal is made of. Then the gallery: every screen of the site, captured and checked automatically on every code change.',
    lead2:
      'Nothing staged for the showroom: these are the real glyphs, the real colour tokens, the real test captures. The workshop, door open.',
    langTitle: 'The visual language',
    langLead:
      'Seven features, seven colours, seven pictograms. Colour tells a returning visitor "this belongs to the pricing cluster"; the glyph tells a first-time visitor which cluster it is. Click a glyph to follow its colour onto the site map.',
    glyphsHeading: 'The glyphs',
    glyphFilterAria: (label: string) => `Filter the site map to "${label}"`,
    paletteHeading: 'Paper and ink',
    paletteNote:
      'Eleven tokens carry the whole site chrome. The values below are read live. Flip the theme and they follow.',
    typoHeading: 'The typography',
    typo: [
      { role: 'Display', token: '--display', sample: 'Libre Franklin' },
      { role: 'Body', token: '--sans', sample: 'Source Serif 4' },
      { role: 'Mono', token: '--mono', sample: 'JetBrains Mono' },
    ],
    galleryTitle: 'The gallery',
    galleryLead:
      "Every public screen of the site, at every size, in both themes. These images aren't mockups: they're the reference captures of the visual-regression tests. If a pixel moves without intent, continuous integration blocks it before it ships.",
    statCaptures: 'captures',
    statScreens: 'public screens',
    statFormats: 'formats',
    filterLabel: 'Filter by size',
    countLabel: (n: number, vp: string) => `${n} screen${n === 1 ? '' : 's'} · ${vp}`,
    maskLegend:
      'The magenta bands are intentional: the test masks content that changes on every run (a build hash, a clock) so it only compares what should stay stable.',
    croppedHint: 'page top: click to see the whole thing',
    fullHint: 'click to enlarge',
    variantLabel: { empty: 'empty state', error: 'error state' } as Record<string, string>,
    lightboxClose: 'Close',
    lightboxPrev: 'Previous screen',
    lightboxNext: 'Next screen',
    lightboxViewports: 'See at another size',
    lightboxOpen: 'Open this page →',
    lightboxHeight: (px: number) => `full page · ${px.toLocaleString('en-CA')} px tall`,
    galleryEmpty: 'The gallery is empty. Run a build (npm run build) to generate the thumbnails.',
    glyphs: {
      intake: 'A folder. What you arrive with.',
      conversation: 'A speech bubble, the async back-and-forth.',
      iterative: 'An eye: you see every build.',
      pricing: 'A dollar sign. The colour that talks money.',
      keys: 'A key. You own the code.',
      shipped: 'A check mark, shipped, done.',
      meta: 'A gear, the backstage layer.',
    } as Record<FeatureId, string>,
  },
  // from src/pages/AuRevoir.tsx (COPY)
  auRevoir: {
    pageTitle: 'Goodbye',
    metaDescription: 'The account was just erased. Every piece of data is gone.',
    titleRitual: "It's done.",
    bodyRitual: 'You are no longer in the ledger.',
    titleDirect: 'Goodbye.',
    bodyDirect: 'Your account is already gone, or you never had one. No trace here.',
    tokens: [
      'your email',
      'your sessions',
      'your messages',
      'your attachments',
      'your drafts',
      'your preferences',
    ],
    homeCta: 'Back to home',
  },
  // from src/pages/Dossier.tsx (COPY)
  dossier: {
    pageTitle: 'The ledger',
    metaDescription:
      'What I actually hold about you, compared to what Meta (Facebook) collects. The contrast is the point.',
    eyebrow: 'bill 25 · the ledger, in contrast',
    title: 'The ledger',
    folio: `№ ${PAGE_FOLIOS.dossier}: the ledger`,
    stampLabel: 'MINIMAL',
    stampSub: 'BY DESIGN',
    lead: 'Side by side: what this portal keeps about you, and what a mainstream service (Meta / Facebook) collects about its users. The page doesn’t moralise; it shows the gap. Every row carries a public source so you can check.',
    notLoggedIn: 'Sign in to see your ledger. Landing at "minimal" requires an account.',
    signIn: 'Sign in',
    axisLabel: 'Collection axis',
    axisLeft: 'minimal',
    axisRight: 'uncomfortable',
    youAreHere: 'you are here',
    colMine: 'What I hold',
    colTheirs: 'What Meta collects',
    sourcePrefix: 'source: ',
    backToMe: '← Back to my space',
    relatedHeading: 'Keep reading',
    relatedData: 'See my data in detail (Bill 25. Right of access) →',
    relatedPassage: 'Print your current visit (the receipt) →',
    relatedPrivacy: 'The privacy policy (the legal text) ↗',
    asOfPrefix: 'Comparator reviewed: ',
    asOf: '2026-05-23',
    backHome: 'Back to home',
  },
  // from src/pages/HandoffChecklist.tsx (COPY)
  handoffChecklist: {
    pageTitle: 'Handoff checklist',
    metaDescription:
      'What happens at delivery, in 5 plain steps. Technical detail for your next dev at the bottom.',
    backHref: '/en/handoff',
    backLabel: '← Back to "How it ends"',
    eyebrow: 'transfer: procedure',
    title: 'Handoff checklist',
    lead: "What concretely happens when I deliver. The short version fits in 5 steps. The technical detail (commands, accounts, steps for your next dev) is at the bottom, collapsed. You don't need to read it to feel safe.",
    asOf: 'Effective: 2026-05-15.',

    quickSummary: {
      title: 'The 5-step recap',
      sub: 'This is everything a typical client needs to know. No jargon, no commands.',
      steps: [
        {
          h: 'You receive every credential',
          p: 'In a shared 1Password note: GitHub repo, domain, Cloudflare account, email service. All in your name (or ready to switch to your name if you picked "I handle it").',
        },
        {
          h: 'Marc tags the final commit',
          p: "The last commit gets the git tag `v1.0-handoff`. That's your permanent marker in the repo's history, for you or for the next dev.",
        },
        {
          h: 'Marc removes his access everywhere',
          p: 'GitHub, Cloudflare, Resend, domain registrar. Marc steps off every service. He no longer has the keys, even if he wanted them. Sensitive secrets (API keys, session tokens) are regenerated at the same time.',
        },
        {
          h: 'You get a recap email',
          p: "One email, every link and credential in one place. That's your official documentation. Keep it, print it, share a copy with someone you trust.",
        },
        {
          h: '90-day warranty',
          p: 'For 90 days after the recap email, any bug introduced by my code, I fix free. Beyond that, hourly rate and only if you ask.',
        },
      ],
    },

    managed: {
      title: "And if you chose 'I handle it'?",
      body: "The 5 steps above still apply, but they happen the day you ask for the transfer (not at the initial delivery). In the meantime, Marc holds the accounts as custodian and handles domain renewals, security updates, TLS certificates. You can ask for the transfer at any moment. It runs in about a week, no fee, no questions. That's what 'custodian' means: Marc holds the keys but they're yours.",
    },

    dormancy: {
      title: 'If Marc becomes unreachable',
      lead: "This is what 'I handle it' must survive. If you write to me and don't hear back in 30 days, here's how you take full ownership yourself, without needing to ask me anything.",
      threshold:
        "<strong>Threshold: 30 days without a reply.</strong> An email sent to marc.jeanson92@gmail.com that stays unanswered for 30 days triggers the procedure. Keep the email and its timestamp. That's your evidence.",
      steps: [
        {
          h: 'Open a GitHub Support ticket',
          p: 'Provide your unanswered email + a copy of the original contract or invoice. GitHub transfers repo ownership within about 30 days.',
        },
        {
          h: 'Open a Cloudflare Support ticket',
          p: 'Same procedure. The Cloudflare account (hosting + domain if at Cloudflare Registrar) comes back to you.',
        },
        {
          h: 'Contact the domain registrar if separate',
          p: "If your domain isn't at Cloudflare Registrar, contact the relevant registrar (OVH, Namecheap, etc.) with the same evidence.",
        },
        {
          h: 'Regenerate secrets and redeploy',
          p: "Once you're the owner, rotate `SESSION_SECRET` and `RESEND_API_KEY` (details in the technical section below). You restart with keys Marc no longer knows.",
        },
      ],
      ending:
        'This page stays publicly available at <code>/en/handoff/checklist</code>. You can print it and keep it with your other important documents. No need to remember the URL.',
    },

    technical: {
      title: 'Technical detail (for your next dev)',
      lead: "If someday you have another dev pick up the project, here's the asset-by-asset procedure with commands. You don't need to read this section as a client. It's here for the technical person who succeeds you.",
      sections: [
        {
          h: 'GitHub repo',
          steps: [
            '`git tag v1.0-handoff` on the last deployed commit, push the tag.',
            "Mode 'All yours': ownership transfer via GitHub Settings → Transfer ownership to the client's account. Client accepts within 24h.",
            "Mode 'I handle it': Marc remains the owner, the client is invited as a read collaborator.",
            'At effective delivery: Marc removes his collaborator access via Settings → Collaborators.',
          ],
        },
        {
          h: 'Domain',
          steps: [
            "Default: the domain is registered at Cloudflare Registrar in the client's name from the start. No transfer needed at delivery. Marc just removes his admin access.",
            "Alternative case (domain in Marc's name): Marc initiates the transfer at his registrar, gives the auth-code to the client, who accepts at their chosen registrar. 5-7 days. The site stays online.",
          ],
        },
        {
          h: 'Cloudflare Pages hosting',
          steps: [
            "Mode 'All yours': the project is created in the client's Cloudflare account from the start; Marc is invited to the account. At delivery, Marc removes himself (Account Home → Members).",
            "Mode 'I handle it' → later transfer: option A. Move the project to the client's account (Settings → Move). Option B. Rebuild from the repo with `npx wrangler pages deploy`, simpler if there's little custom config.",
            "Environment variables (SESSION_SECRET, RESEND_API_KEY): regenerated at transfer time (see Secret rotation below) and entered in the client's dashboard.",
            'Verification: `curl https://<domain>/api/health` returns `{ok:true}`.',
          ],
        },
        {
          h: 'Cloudflare D1 database',
          steps: [
            'Export: `wrangler d1 export marc-portal-db --remote --output handoff.sql`.',
            'Default share: file attached to a 1Password shared note (encrypted in transit + at rest by 1Password). Sufficient for the vast majority of projects.',
            "If the project carries sensitive personal data, the dump can be GPG-encrypted before sharing. It's an option, not a requirement. Discussed case by case.",
            'Client-side import: `wrangler d1 create marc-portal-db`, then `wrangler d1 execute marc-portal-db --remote --file=handoff.sql`. Update `database_id` in `wrangler.toml`.',
          ],
        },
        {
          h: 'Resend email service',
          steps: [
            'Not every project uses Resend. This section only applies if the project sends transactional emails.',
            "Transfer: Settings → Team → Transfer ownership to the client's address.",
            'Client verifies their domain in Resend (SPF, DKIM, DMARC records in DNS).',
            'Marc revokes his old API keys; the client generates a new `RESEND_API_KEY` and adds it to Cloudflare.',
          ],
        },
        {
          h: 'Secret rotation',
          steps: [
            'All secrets are regenerated at delivery (or at transfer for managed mode):',
            '`SESSION_SECRET`: new, ≥ 32 characters: `openssl rand -hex 32`.',
            '`RESEND_API_KEY`: generated by the client in Resend after transfer.',
            'Marc deletes his local copy of every secret and revokes his admin access tokens on each service.',
          ],
        },
      ],
    },

    cta: {
      title: 'A question?',
      body: "You can come back to this page anytime. During a project, before signing, or after delivery. It's also printable.",
      back: '← Back to "How it ends"',
      intake: 'Open the form →',
    },
  },
  // from src/pages/Login.tsx (COPY)
  login: {
    title: 'Sign in',
    intro: "Enter your email: I'll send you a one-time sign-in link. No password.",
    emailLabel: 'Your email',
    emailPlaceholder: 'you@email.com',
    submit: 'Send the link',
    sending: 'Sending…',
    transportError: "That didn't send. Check your connection and try again.",
    reasons: {
      'missing-token': 'The link was incomplete. Request a new one.',
      'unknown-token': "That link doesn't exist. Request a new one.",
      'token-used': 'That link was already used. Request a new one.',
      'token-expired': 'That link has expired. Request a new one.',
    } as Record<string, string>,
    alreadyLoggedIn: 'You are already signed in as',
    goToMe: 'Go to my sessions',
  },
  // from src/pages/MagicLinkSent.tsx (COPY)
  magicLinkSent: {
    title: 'Check your email',
    intro: (e: string) =>
      e
        ? `A sign-in link was sent to ${e}. Open it to sign in. It expires in 30 minutes.`
        : 'Your sign-in link is on its way by email. Open it to sign in. It expires in 30 minutes.',
    reassure: 'You can request a new one anytime, free and instant.',
    fallback: "Didn't get it? Check your spam folder, or try again with a different email.",
    again: 'Send another link',
    suppressedReasons: {
      'hard-bounce':
        'This address has bounced our mail before (permanent delivery failure). Double-check the spelling, try a different address, or email me directly at marc@marcportal.com.',
      unsubscribed:
        "You unsubscribed from our emails on this address. Use a different one, or email me directly if you'd like sending turned back on.",
      complaint:
        'This address flagged our emails as spam before, so we stopped sending to it as a precaution. Use a different address, or email me directly at marc@marcportal.com.',
    } as Record<MagicLinkSuppressionReason, string>,
  },
  // from src/pages/Map.tsx (COPY)
  map: {
    eyebrow: 'MAP',
    title: 'The site, from above',
    sub: 'Pages, data, journeys, admin console. Four lenses on the same structure. Toggle between them, or preview as visitor if you’re the operator.',
    crumb: 'Map',
    previewBanner:
      'Previewing as visitor: you’re seeing what a signed-out visitor sees. Click “Exit preview” to return.',
    journeyOn: 'Journey:',
    scrollHint: '← scroll to pan →',
  },
  // from src/pages/MePortal.tsx (COPY)
  mePortal: {
    eyebrow: 'console',
    title: 'My space',
    sub: 'Your requests, your data, your account. All in one place.',
    intro: (e: string) => `Signed in as ${e}.`,
    tileSessionsTitle: 'My requests',
    tileSessionsBody: (n: number, active: number) =>
      n === 0
        ? 'None yet.'
        : `${n} request${n > 1 ? 's' : ''}${active > 0 ? ` · ${active} active` : ''}.`,
    tileSessionsAction: 'See the list ↓',
    tileNewTitle: 'New proposal',
    tileNewBody: 'Send me a request for a new project.',
    tileNewAction: 'Start →',
    tileDataTitle: 'My data',
    tileDataBody:
      'Bill 25: right of access. Everything I hold about you, in plain words, on one page, and as JSON if you want it.',
    tileDataAction: 'See my data →',
    tilePrivacyTitle: 'Privacy',
    tilePrivacyBody: 'Privacy policy, hosting, your rights.',
    tilePrivacyAction: 'Read the policy ↗',
    tileAccountTitle: 'My account',
    tileAccountBody: 'Sign out or delete entirely (Bill 25, right to erasure).',
    tileAccountSignout: 'Sign out',
    tileAccountDelete: 'Delete my account',
    sectionSessionsTitle: 'Requests',
    sectionAccountTitle: 'Account & data',
    none: 'No requests yet.',
    noneCta: 'Start a new project proposal.',
    newBtn: 'New proposal',
    loadError: 'Could not load your requests.',
    retry: 'Retry',
    finalizing: 'Finalizing your request…',
    statusLabel: 'Status',
    openBtn: 'Open →',
    logout: 'Sign out',
    loading: 'Loading…',
    notLoggedIn: "You're not signed in.",
    signIn: 'Sign in',
    statsTotal: 'request(s)',
    statsActive: 'active',
    statsTriage: 'in triage',
    statsDraft: 'received',
    statsShipped: 'shipped',
    statsRejected: 'declined',
    statusNames: {
      draft: 'received',
      triage: 'in triage',
      active: 'active',
      shipped: 'shipped',
      // "declined", not "rejected": the one EN word for this state on every
      // visitor-facing surface (the DB enum stays `rejected`).
      rejected: 'declined',
    },
    untitled: 'Untitled request',
    searchPlaceholder: 'Filter by keyword…',
    filterAll: 'All',
    noMatches: 'No requests match.',
    showClosed: (n: number) => `Show the other ${n} (delivered or closed)`,
    hideClosed: 'Collapse closed requests',
    slaDueLabel: 'I reply',
    slaOverdue: 'Overdue',
    deleteHeading: 'Delete my account and all my data',
    deleteBody:
      'Bill 25: right to erasure. This action is immediate and irreversible. All your requests, messages, and attachments are deleted from the server.',
    deleteBtn: 'Delete my data',
    deleteConfirm: 'Confirm deletion',
    deleteCancel: 'Cancel',
    deleteConfirmDetail: (n: number) =>
      n === 0
        ? 'No requests to erase: only your email and preferences remain. A confirmation email is on its way.'
        : `${n} request${n > 1 ? 's' : ''} (with messages, attachments, and payment history) will be erased, plus your drafts and preferences. A confirmation email is on its way.`,
    deleting: 'Deleting…',
    deleteFailed: 'Deletion failed. Retry or write to me.',
    unreadBadge: 'NEW',
    unreadLabel: 'new activity',
    // See FR side — payment copy lives in PaymentActions; toast copy stays.
    paymentJustReceived: 'Thanks: payment received.',
    paymentCanceled: 'Payment canceled. You can try again.',
    toastDismiss: 'Dismiss',
    helpToggle: 'How this works',
    helpItems: [
      {
        q: 'What is a request?',
        a: 'Every request you send me is saved here. You can reopen it, edit it, and chat with me in the thread.',
      },
      {
        q: 'What do the statuses mean?',
        a: "Draft = just received. Triage = Marc is reading and will reply soon. Active = build in progress. Shipped = done. Declined = not a fit, Marc'll have told you why.",
      },
      {
        q: 'Why 72 hours?',
        a: "I commit to a reply (yes, no, or 'tell me more') within 72 hours of submission. You'll see the countdown on every request waiting on me.",
      },
      {
        q: 'Sign-in link?',
        a: 'No password. You get a link by email valid for 30 minutes. Click to sign in. You can request a new one anytime. It’s free and instant.',
      },
      {
        q: 'Edit or withdraw a request?',
        a: "Open it, hit Edit to adjust your answers. 'Withdraw this request' hides it from the portal (I get a heads-up).",
      },
      {
        q: 'My data?',
        a: 'The "My data" tile opens a page that shows, in plain words, everything I hold about you, with a JSON export if you want a copy.',
      },
    ],
  },
  // from src/pages/Pia.tsx (COPY)
  pia: {
    pageTitle: 'PIAs',
    title: 'Privacy Impact Assessments',
    intro:
      'Quebec Bill 25 (art. 3.3) requires a Privacy Impact Assessment (PIA) before adopting any new processing of personal information by a third party. The two currently in force for this portal are reproduced below in full. Intended audience: legal counsel, a client doing due diligence, or the Commission d’accès à l’information on request.',
    asOf: 'Last updated: 2026-05-16.',
    indexLabel: 'On this page',
    indexSentry: 'Sentry PIA (error monitoring)',
    indexStripe: 'Stripe PIA (payments)',
  },
  // from src/pages/Privacy.tsx (COPY)
  privacy: {
    pageTitle: 'Privacy',
    title: 'Privacy policy',
    intro:
      'This page describes how this portal handles your personal information. It is short because the practice is small: one human (Marc), one database, transactional emails.',
    asOf: 'Effective: 2026-05-15. Last updated: 2026-05-15.',
    sections: [
      {
        h: '1. Responsible person',
        p: 'Marc is the personal-information protection officer for this portal. The person to write to. For any question, access request, or complaint: <a href="mailto:marc@marcportal.com">marc@marcportal.com</a>. Reply within 30 days, as required by Quebec Bill 25.',
      },
      {
        h: '2. Information collected',
        p: 'The portal collects only what the service requires: your email address (for magic-link sign-in), your intake content (the problem you bring me), the messages we exchange in the session, and any attachments you upload. The portal runs no behavioral analytics and ships neither third-party cookies nor marketing pixels. A technical error-monitoring tool (Sentry) is used to diagnose bugs. Details and minimization in <a href="#section-6">section 6</a>.',
      },
      {
        h: '3. Purposes',
        p: 'This data is used to (a) authenticate you without a password, (b) let you track your session, (c) let me triage and deliver the work. It is never resold or used for prospecting, and no third party receives it for marketing.',
      },
      {
        h: '4. Consent',
        p: 'By submitting the intake, you consent to the collection and processing described above. You may withdraw consent at any time by deleting your account (see section 8) or by writing to me. The session will be withdrawn from the portal within one business day.',
      },
      {
        h: '5. Hosting and data residency',
        p: 'Your session data (intake, messages, attachments, identity) lives in Cloudflare D1, region <code>enam</code> (Eastern North America, primary in Toronto). Cloudflare may replicate reads to other regions for latency, but writes and the canonical copy stay in Canada. Three third-party services receive a strictly limited subset: <strong>Resend</strong> (United States) for transactional emails (only your address and the content strictly required to deliver the message); <strong>Sentry</strong> (United States) for technical error monitoring (<a href="#section-6">section 6</a> lists exhaustively what transits there and what is excluded); <strong>Stripe Payments Canada Ltd.</strong> (Toronto, Canada) for payment processing (see <a href="#section-11">section 11</a>). The Stripe case is materially different: the processing entity is Canadian, so it is not a transfer outside Canada.',
      },
      {
        h: '6. Error monitoring (Sentry)',
        p: 'When a technical error occurs in the browser or on the server side, a report is sent to Sentry (Functional Software Inc., United States) so it becomes visible to me and I can fix it quickly. What is transmitted: error message, stack trace, browser/OS, environment (production / preview), <em>path</em> of the URL where the error happened. What is explicitly <strong>excluded</strong>: your email address (unless you are the operator), URL parameters (magic-link tokens, session/share IDs), cookies, authentication headers, IP address, session replays, performance traces. Retention is set to 30 days. A privacy impact assessment (PIA) was produced before this integration and a data-processing agreement (DPA) is in place with Sentry. <A href="/en/pia#sentry">full PIA text</a>. To opt out of error monitoring concerning you, write to me.',
      },
      {
        h: '7. Your rights: access, rectification, portability',
        p: 'You have the right to view and correct all data I hold about you. The portal already shows most of it: your <a href="/en/me">/me</a> page lists your sessions, intakes, our messages. For the rest (including a portable JSON export) write to me. Note: Sentry error events do not carry your identity (see section 6), so they cannot be returned to you individually; in practice this means there is no personal information about you to exfiltrate from Sentry.',
      },
      {
        h: '8. Erasure',
        p: 'You can delete your account and all your data from your <a href="/en/me">/me</a> page ("Delete my data" button) or by writing to me. Deletion is permanent: sessions, messages, attachments, authentication tokens. Everything goes. No copy survives in an operator trash (soft-deleted rows are also purged). On the Sentry side, since no event is linked to your identity, there is nothing to delete there.',
      },
      {
        h: '9. Retention period',
        p: 'As long as your account exists, the data stays. A session you withdraw from the portal (trash) remains visible on the admin side for the duration of the engagement, then is purged on the same date as your account. Email sign-in tokens expire after 30 minutes and are erased on first use. Error events in Sentry are retained for 30 days then automatically deleted.',
      },
      {
        h: '10. Security',
        p: 'End-to-end TLS, HMAC-SHA256-signed session cookies, sign-in tokens hashed at rest (SHA-256), CSRF protection, strict security headers (CSP, HSTS). If a breach occurs, I will write to you within 72 hours, as required by Bill 25, at the email on your account. The internal audit log (`/admin/audit`) traces every admin action.',
      },
      {
        h: '11. Payments (Stripe Payments Canada Ltd.)',
        p: 'When you pay a tier (1, 2, or 3) or subscribe to custodian mode, the portal creates a payment session with Stripe and redirects you to their hosted page. <strong>Your card details never transit through marc-portal</strong>. They go directly to Stripe. What I transmit to Stripe: your email address (for the receipt), the amount, the currency (CAD), and the project name on the line item. What is excluded: your name, mailing address, phone number. Stripe receives none of these from me. Stripe Tax is not enabled. <strong>For Quebec customers, the primary processing entity is Stripe Payments Canada Ltd. (Toronto)</strong>, so the direct transfer from marc-portal lands at a Canadian entity, which substantially reduces (but does not fully eliminate) Bill 25 art. 17 exposure: Stripe then performs intra-group transfers to US affiliates as part of operating its global infrastructure, governed by their DPA. Stripe retention follows their standard policy (7 years for CRA + FINTRAC obligations, longer than marc-portal retention by design). A Stripe-specific PIA documents the full analysis. <A href="/en/pia#stripe">full PIA text</a>. You can manage your payment method, see receipts, and cancel your subscription via the Stripe customer portal accessible from your <a href="/en/me">/me</a> page. <strong>Note: the official receipt comes from Stripe (noreply@stripe.com), not from marc-portal, that\'s normal.</strong>',
      },
      {
        h: '12. Changes',
        p: 'Any material change to this policy will be notified to you by email at your account address before it takes effect. Minor changes (clarifications, grammar fixes) are dated at the top of the page without individual notification.',
      },
    ],
  },
  // from src/pages/Question.tsx (COPY)
  question: {
    pageTitle: 'Ask a question',
    heading: 'Ask your question',
    lead: 'No account or request needed. Write what you want to know, for example “is this the kind of thing you do?”, and I’ll answer by email.',
    emailLabel: 'Your email',
    emailHint: 'Only to reply to you. I don’t use it for anything else.',
    bodyLabel: 'Your question',
    bodyPlaceholder: 'Ex: I run a running club and want to track sign-ups…',
    send: 'Send',
    sending: 'Sending…',
    successHeading: 'Got it, I’ll reply by email.',
    successBody:
      'Usually within 72 h. If you do want to start something, a request takes a few minutes to open.',
    startRequest: 'Start a request →',
    backHome: 'Back home',
    errors: {
      email: 'That email doesn’t look valid.',
      body: `Your question must be between ${QUESTION_LIMITS.bodyMin} and ${QUESTION_LIMITS.bodyMax} characters.`,
      rateLimit: 'A lot of questions in a short time. Try again in an hour.',
      generic: 'Hmm, that didn’t go through. Try again in a moment.',
    },
  },
  // from src/pages/SessionPage.tsx (QUICK_REPLY)
  sessionQuickReply: {
    yes: 'Yes, this is interesting to me. I’ll size your request and write the price and next steps here in the next few days.',
    no: 'Thanks for writing. This time it’s a no: it’s not a project I can do well. I’ll leave a few pointers here so you can move forward another way.',
    more: 'Thanks, this is a good lead. I’m missing a few details before I can say yes or no. Reply here with whatever comes to mind, even if it’s messy.',
  },
  // from src/pages/SessionPage.tsx (COPY)
  sessionPage: {
    sectionsLabel: 'Session sections',
    pendingAttachments: 'Pending attachments',
    title: 'Session',
    eyebrow: 'Session',
    loading: 'Loading…',
    notFound: 'Session not found.',
    forbidden: "You don't have access to this session.",
    threadHeading: 'Thread',
    firstMsg: 'Your request',
    firstMsgAdmin: 'Their request',
    noneAdmin: 'No messages yet.',
    arcPinnedHeading: 'The starting sketch',
    arcShippedHeading: 'From sketch to shipped',
    arcSketchLabel: 'The sketch',
    arcShippedLabel: 'Shipped',
    arcViewLive: 'See it live ↗',
    arcShippedFallback: 'Project shipped',
    certificateHeading: 'The handoff certificate',
    certificateBody:
      'A signed page. The project, the date, and everything handed to you. Download it and keep it.',
    certificateDownload: 'Download the certificate ↓',
    declineHeading: 'Declined, but not a dead end',
    declineLead:
      'This one isn’t a fit for me this time. That takes nothing away from the idea. It just shouldn’t be me building it.',
    declineNoteFrom: 'A note from Marc',
    declinePointersHeading: 'Where to go from here',
    declinePointerTier0:
      'The free Tier 0 tools often settle the smaller needs, with no one in the middle.',
    declinePointerTier0Link: 'See Tier 0 →',
    declinePointerIntake:
      'If the idea grows or shifts, the door stays open. A new request, whenever you like.',
    declinePointerIntakeLink: 'New request →',
    declineNoteEditorLabel: 'Decline note: the generous "no", visible to the visitor',
    declineNoteEditorPlaceholder:
      'What you’d do in their place: which Tier 0 pattern, which template, who else to see…',
    declineNoteEmpty: 'No note yet: the visitor sees only the pointers below.',
    declineNoteSave: 'Save the note',
    declineNoteSaving: 'Saving…',
    declineNoteError: "The note didn't save. Try again.",
    none: 'I reply within 72 h. Drop me a note here whenever you have one.',
    placeholder: 'Write a message…',
    sending: 'Sending…',
    send: 'Send',
    sendError: "The send didn't go through. Your message is still here, try again.",
    you: 'You',
    marc: 'Marc',
    visitor: 'Visitor',
    statusLabel: 'Status',
    changeStatus: 'Change status',
    statusHint: 'Click a stage to change the session status.',
    operatorPricingHeading: 'Tier & pricing',
    tierHint:
      'Session tier. This one drives the visitor-side "Pay" button (Tier 0 = free, no button). The "Tier" further down, in the gallery card, only labels the public card and changes no price.',
    tier4AmountLabel: 'Tier 4 amount (CAD)',
    tier4AmountHint:
      'Enter the agreed-upon dollar amount. The visitor\'s "Pay (quoted)" button appears once this is set. Leave blank to hide the button (no quote yet).',
    tier4AmountPlaceholder: 'e.g. 9000',
    tier4AmountSave: 'Save',
    tier4AmountClear: 'Clear',
    tier4AmountInvalid: 'Enter an amount between $100 and $100,000.',
    tier3SplitLabel: 'Tier 3 installments',
    tier3SplitHint:
      'Pick the installment split for this Tier 3 project: 50/50 (two payments) or 40/40/20 (three payments). Default: 50/50.',
    tier3Split5050: '50 / 50',
    tier3Split404020: '40 / 40 / 20',
    communityDiscountLabel: 'Community rate',
    communityDiscountOn: 'yes · −20%',
    communityDiscountOff: 'no',
    communityDiscountHint:
      'Knock 20% off the build installments (Tier 1-4). Does NOT apply to the scoping report or custodian mode. Freezes the moment an installment is paid, flip before charging.',
    communityDiscountFrozen:
      'Frozen: an installment has already been paid. To change it, refund the paid installment(s) first.',
    communityDiscountError: 'Save failed: network or server. Try again in a second.',
    statusConfirmReject: (id: string) =>
      `Mark session ${id} as rejected? The visitor will see this. Continue?`,
    statusConfirmShip: (id: string) =>
      `Mark session ${id} as shipped? This signals the work is done.`,
    statusConfirmReopenShipped: (id: string) =>
      `Reopen session ${id} (already shipped)? The visitor will be notified.`,
    statusConfirmReopenRejected: (id: string) =>
      `Reactivate session ${id} (rejected)? The visitor will be notified.`,
    intakeHeading: 'Intake',
    noIntake: 'No intake content: session was started empty.',
    backToInbox: '← Back to inbox',
    backToMe: '← Back to my sessions',
    refreshing: 'Refreshing…',
    editIntake: 'Edit',
    doneEditing: 'Done',
    saving: 'Saving…',
    saveError: 'Save failed. Try again.',
    editHint: 'Click any field to edit, then click outside to save.',
    staleConflict:
      'This session was changed somewhere else. It’s been reloaded, re-apply your change.',
    capacityBlocked: 'Already two active builds: ship or reject one before promoting a third.',
    requiredEmptyConfirm: 'This field is required. Clear it anyway?',
    typeChangeWarn: 'Changing the type may invalidate your other answers. Continue?',
    withdrawCta: 'Withdraw this session',
    withdrawConfirm: "Withdraw this session from the portal? You can't undo this yourself.",
    withdrawError: "The withdraw didn't go through. Try again.",
    withdrawn: 'Session withdrawn.',
    timelineHeading: 'Activity',
    timelineCreated: (d: string) => `Request submitted on ${d}`,
    timelineStatus: (from: string, to: string, by: string, d: string) =>
      `${from} → ${to} · by ${by} · ${d}`,
    timelineEmpty: 'No status changes yet.',
    slaPrefix: 'I reply',
    slaOverdue: 'Overdue',
    slaDueAdmin: 'Reply by',
    slaOverdueAdmin: 'Overdue, was due',
    slaLeftAdmin: (h: number) => `${h} h left`,
    quickHeading: 'Quick reply',
    quickHint:
      'Posts the templated message to the thread and changes the status. The visitor gets an email.',
    quickYes: 'Yes',
    quickNo: 'No',
    quickMore: 'Tell me more',
    quickError: "The templated message didn't post. The status may have changed: check the thread.",
    attachLabel: 'Attach file',
    attaching: 'Uploading…',
    attachError: 'Upload failed',
    attachRemove: 'Remove',
    attachOpen: 'Open',
    attachMax: 'Max 5 files, 10 MB each',
  },
  // from src/pages/Tos.tsx (COPY)
  tos: {
    pageTitle: 'Terms',
    title: 'Terms of service',
    intro:
      'What you can expect from me, what I expect from you, and what happens to the money and the code. It is short because the practice is small: one person, one portal, a couple of projects at a time.',
    asOf: 'Effective: 2026-10-16. Last updated: 2026-10-16.',
    sections: [
      {
        h: '1. Who I am',
        p: 'I’m Marc, a developer in Quebec, working alone. These terms sit between you and me for everything you do on this portal. To reach me: <a href="mailto:marc@marcportal.com">marc@marcportal.com</a>. What happens to your personal information is covered in the <a href="/en/privacy">privacy policy</a>.',
      },
      {
        h: '2. What the portal does',
        p: 'You describe what you want to build in the intake, I read it, then I decide whether it fits my practice and at which tier. Sending an intake commits neither of us: it is a request, not a contract. The contract starts when I accept you and you make the first payment.',
      },
      {
        h: '3. How many projects at once',
        p: 'I run two active builds at a time, no more. The waiting line (triage) has no ceiling, so your project may wait for its turn. I’ll tell you where you stand, but I don’t promise a start date until I’ve accepted your project.',
      },
      {
        h: '4. Tiers and prices',
        p: 'Tier 0 is free and self-serve. Tier 1 is $750. Tier 2 is $1,800. Tier 3 is $3,600. Tier 4 starts at $7,500 and is quoted. Everything is in Canadian dollars, plus tax where it applies. The price is locked before we start, and if the work runs over, that’s on me. Nonprofits and community projects get 20% off tiers 1 to 4, applied by hand at triage.',
      },
      {
        h: '5. Payments',
        p: 'You pay through Stripe, on their hosted page. Tier 1 is paid in full up front. Tier 2 is $900 up front with the balance at delivery. Tiers 3 and 4 start with a first installment and the rest follows what we wrote down together. The official receipt comes from Stripe, not from me. What Stripe receives is spelled out in <a href="/en/privacy#section-11">section 11 of the privacy policy</a>.',
      },
      {
        h: '6. Refunds',
        p: 'There is no automatic refund button. You write to me, I look at what has been delivered, and I answer within 2 business days. Each request is settled by hand, case by case, and I’d rather we talk before things sour. Nothing in this section limits what the law gives you as a consumer.',
      },
      {
        h: '7. Who owns the code',
        p: 'You do, either way. There are two ways to finish. “All yours”: you hold the repo, the domain and the accounts from day one. “I handle it”: I keep the keys as custodian and hand them over on request, free, in about a week. The details and the checklist are on the <a href="/en/handoff">handoff</a> page. I keep the right to reuse my own tooling and know-how from one project to the next, but nothing that is specific to yours.',
      },
      {
        h: '8. Custodian mode',
        p: 'If you leave me the keys, I keep your site online and up to date while the subscription is active. You can cancel it any time from the Stripe customer portal, reachable from your <a href="/en/me">/me</a> page. To take the keys back, you confirm you can handle the items on the handoff checklist: if you tick the box without knowing them and the site breaks, that is not a bug I fix for free.',
      },
      {
        h: '9. What I expect from you',
        p: 'Describe your project honestly, send only content you have the right to use, and don’t try to get around the portal (reaching other people’s accounts, load tests, scripts hammering the forms). Your email address is your key: whoever controls your inbox controls your account, so keep it safe. You give me the right to use what you send me, only to do the work.',
      },
      {
        h: '10. Warranty and liability',
        p: 'I deliver careful, tested work, but no software is free of bugs, and I can’t promise your project will produce the business result you’re hoping for. To the extent Quebec law allows, my liability to you for a project is capped at what you paid me for that project. The cap doesn’t apply to intentional or gross fault, or to bodily injury, and it takes away no right the law gives you.',
      },
      {
        h: '11. Portal availability',
        p: 'One person runs this portal, and that person also has a day job. I do my best to keep it up, but I don’t promise guaranteed uptime. An outage or maintenance window doesn’t entitle you to compensation, unless it stops me from delivering what you paid for.',
      },
      {
        h: '12. Ending things',
        p: 'You can stop whenever you like: delete your account from your <a href="/en/me">/me</a> page (see <a href="/en/privacy#section-8">section 8 of the privacy policy</a>) or write to me. Money already paid is settled under section 6. On my side, I can decline or stop a project that isn’t working, explaining why and settling with you what was paid and what was done.',
      },
      {
        h: '13. Changes',
        p: 'If I change these terms in a way that matters, I’ll write to your account address before it takes effect. Small fixes (a typo, a clarification) are dated at the top of the page without individual notice. A project I’ve already accepted keeps the prices and terms in force the day I accepted it.',
      },
      {
        h: '14. Governing law',
        p: 'These terms are governed by the laws of Quebec and the federal laws of Canada that apply there. A dispute we can’t settle between the two of us goes to the courts of Quebec. If these terms and the law disagree, the law wins.',
      },
    ],
  },

  // from src/components/Scorecard.tsx (COPY)
  scorecard: {
    eyebrow: 'a2 · the portal report card',
    title: 'The portal, graded in public',
    lead: 'No dashboard screenshots. The numbers below are measured. Some frozen at deploy time, some read live when this page opens.',
    tests: 'Automated tests',
    testsSub: 'run on every build',
    perf: 'Performance',
    perfSub: (iso: string) => `Lighthouse · ${formatDate(iso, 'en')}`,
    perfPending: 'first measurement pending',
    health: 'Service',
    healthOk: 'operational',
    healthDown: 'degraded',
    healthLoading: 'checking…',
    healthSub: 'checked just now',
    response: 'Intake response',
    responseSub: (sla: number) => `median · ${sla}h target`,
    responsePending: 'first case still to come',
    shipped: 'Projects shipped',
    shippedSub: 'engagements carried to completion',
    build: 'Deployed build',
    buildSub: (iso: string) => `deployed ${formatDate(iso, 'en')}`,
    unavailable: 'unavailable',
  },
  // from src/components/SiteSearch.tsx (COPY)
  siteSearch: {
    triggerLabel: 'Search the site',
    placeholder: 'Find a page, a section, a service…',
    dialogLabel: 'Search',
    suggested: 'Start here',
    matches: 'Results',
    onMap: 'on the map ↗',
    close: 'close',
    hint: '↑↓ move · ↵ open · ⌘↵ see on the map · esc close',
    empty: (q: string) => `Nothing found for “${q}”.`,
    kinds: {
      page: 'page',
      section: 'section',
      service: 'service',
      endpoint: 'API',
      table: 'data',
      binding: 'config',
      'admin-tile': 'admin',
    } as Record<NodeKind, string>,
  },
  // from src/pages/Meta.tsx (COPY)
  meta: {
    pageTitle: 'Under the hood',
    folio: `№ ${PAGE_FOLIOS.meta}: under the hood`,
    stampLabel: 'META',
    stampSub: 'UNDER · THE · HOOD',
    metaDescription:
      'The marc.portal site documented in its own format: every feature, its problem, its decisions.',
    backHome: '← Back home',
    eyebrow: 'meta · the portal, in its own words',
    title: 'Under the hood',
    lead: 'This portal documents itself. Each feature below is described from what the code actually does, and the description is kept right next to that code. That\'s what lets me say "yes it\'s solid" without having to prove it from scratch each time.',
    leadSecond:
      "Click a card to open it: the problem, how it's built, the decisions taken, the known limitations. The date on the right is the last status transition. Green within 90 days, yellow between 90 and 180, amber beyond.",
    countLabel: (n: number) => `${n} feature${n === 1 ? '' : 's'}`,
    asOf: (iso: string) => `Manifest generated on ${formatDate(iso, 'en')}.`,
    decisionsLabel: (n: number) => `${n} decision${n === 1 ? '' : 's'}`,
    toggleLabel: 'details',
    sectionProblem: 'The problem',
    sectionAnalysis: "How it's built",
    sectionDecisions: 'Decisions taken',
    decisionWhy: 'Why',
    decisionReco: 'What we keep from it',
    decisionAlt: 'Other options considered',
    sectionCriteria: 'Success criteria',
    sectionLimits: 'Known limitations',
    sectionHistory: 'Status history',
    inCode: 'In the code',
    liveLabel: 'see it live →',
    freshFresh: 'fresh',
    freshWarm: 'warm',
    freshStale: 'stale',
    journeyCta: 'See the full journey (all 12 steps) →',
    statusLabels: {
      active: 'active',
      draft: 'draft',
      frozen: 'frozen',
      rejected: 'rejected',
    } as Record<string, string>,
  },
  // from src/pages/MyData.tsx (COPY)
  myData: {
    pageTitle: 'My data',
    eyebrow: 'bill 25 · right of access',
    title: 'What I hold about you',
    lead: 'Here is every piece of data this portal keeps about you, in plain words. Bill 25 gives you the right to see it.',
    generatedFor: (email: string) => `Prepared for ${email}`,
    generatedAt: (iso: string) => `on ${formatDate(iso, 'en')}`,
    countLine: (n: number) =>
      n === 0 ? 'No sessions, so almost nothing.' : `${n} session${n > 1 ? 's' : ''}.`,
    downloadJson: 'Download as JSON',
    print: 'Print',
    loading: 'Gathering your data…',
    loadError: "Couldn't load your data right now.",
    retry: 'Retry',
    empty:
      'I hold no sessions in your name. The only thing I keep is your email, to recognise you when you return.',
    notLoggedIn: 'Sign in to see the data I keep about you.',
    signIn: 'Sign in',
    sessionHeading: (title: string) => title,
    statusLabel: 'Status',
    createdLabel: 'Opened on',
    updatedLabel: 'Last updated',
    napkinHeading: 'The sketch you brought',
    threadHeading: (n: number) =>
      n === 0 ? 'No messages exchanged.' : `${n} message${n > 1 ? 's' : ''} exchanged`,
    you: 'You',
    marc: 'Marc',
    attachmentsLine: (n: number) => `${n} attachment${n > 1 ? 's' : ''}`,
    intakeUnavailable: 'The details of this request are no longer readable.',
    rightsHeading: 'Your rights',
    rightsBody:
      'You can correct any of this by writing to me in a session thread. You can also erase all of it, at once, from your space, no questions asked.',
    erasureLink: 'Erase my whole account →',
    privacyLink: 'Read the privacy policy ↗',
    backToMe: '← Back to my space',
    statusNames: {
      draft: 'received',
      triage: 'in triage',
      active: 'in progress',
      shipped: 'shipped',
      rejected: 'declined',
    } as Record<SessionStatus, string>,
  },
  // from src/pages/Passage.tsx (COPY)
  passage: {
    pageTitle: 'Your visit',
    metaDescription:
      'A receipt of your visit to marcportal. What cookies, local storage, and the pages you walked through say about it. Nothing leaves your browser.',
    eyebrow: 'bill 25 · your visit on paper',
    title: 'Your visit',
    folio: `№ ${PAGE_FOLIOS.passage}: your visit`,
    stampLabel: 'RECEIPT',
    stampSub: 'NOTHING DUE',
    lead: "A receipt, the way a café gives you one: here's what your tab knows about this visit, in plain words. Print it, save it, or just read it and close the tab. Nothing on this page is sent to a server. Every detail is read from your own browser.",
    printCta: 'Print the receipt',
    receiptHeader: 'Café Marc-Portal · Notre-Dame-de-Grâce, Québec',
    receiptDate: (d: string) => `Date: ${d}`,
    receiptVisit: (n: number) => `Hops in this tab: ${n}`,
    cookiesHeading: 'Cookies served at the table',
    cookiesEmpty: 'No cookie served yet: you haven’t asked for the bill.',
    cookieDescriptions: {
      mp_session: 'Recognises you on return (signed, HttpOnly, 7 days).',
      mp_csrf: 'Form-forgery guard (site-readable, per session).',
      mp_lang: 'Your preferred language (30 days).',
      mp_en_nudge_dismissed:
        'Leftover from the old English banner (retired October 2026). Nothing reads it anymore.',
    } as Record<string, string>,
    cookieGeneric: 'Portal-internal cookie.',
    localStorageHeading: 'Notes kept in your browser',
    localStorageEmpty: 'No local notes: your browser is keeping nothing from this portal.',
    visitsHeading: 'Pages walked through (in this tab)',
    visitsEmpty:
      'No pages recorded yet: either you just arrived, or your browser blocks session storage.',
    visitsDwell: (ms: number) => formatDwell(ms),
    visitsActive: 'current page',
    apisHeading: 'Orders sent to the kitchen (APIs)',
    apisBody:
      'The portal calls a handful of public routes on load: /api/capacity (how much I can take), /api/public/projects (the gallery), /api/public/vouches (the testimonials), /api/tenant (who hosts this page). No analytics. No pixel. No third-party tracking.',
    thirdHeading: 'Third parties contacted',
    thirdBody:
      'By default, none. The Sentry error log only fires if something breaks during your visit, and even then, your email and messages aren’t sent. More in the',
    thirdLink: 'PIA record',
    totalLine: 'Total: $0.00 · Thanks for stopping by.',
    backHome: '← Back to the home',
    relatedHeading: 'Keep reading',
    relatedDossier: 'What I actually hold about you (the ledger) →',
    relatedPrivacy: 'The privacy policy (legal version) ↗',
    relatedPia: 'How I protect your data (PIA record) ↗',
  },
  // from src/pages/AdminToday.tsx (COPY)
  adminToday: {
    eyebrow: 'console',
    title: 'Today',
    sub: 'Everything waiting on you, in one view. Capacity, live sessions, overdue payments, unanswered messages, system health, custodians.',
    loading: 'Loading…',
    failed: 'Could not load the dashboard. Try again?',
    refresh: 'Reload',
    refreshed: (s: string) => `Updated ${s}`,
    liveSummary: (c: LiveCounts) =>
      `Dashboard updated. Active: ${c.active}. Triage: ${c.triage}. Unanswered: ${c.unanswered}. Overdue payments: ${c.overdue}. SLA breached: ${c.sla}.`,

    capacityHeading: 'Capacity',
    capacityActive: 'Active',
    capacityOf: 'of',
    capacityTriage: 'Triage',
    capacityNote:
      'Cap: 2 active builds. Triage is uncapped. The server rejects any promotion to active that would push past two.',

    sessionsHeading: 'Live sessions',
    sessionsEmpty: 'No live sessions. Quiet day.',
    open: 'Open →',
    waitingFor: 'Visitor waiting',
    lastReply: 'Last reply',
    paid: 'paid',
    pending: 'to pay',
    failed_: 'failed',
    notePrefix: 'Note',

    overdueHeading: 'Overdue payments',
    overdueIntro:
      'Build installment unpaid for over 7 days. A quick note to the visitor usually sorts it.',
    overdueEmpty: 'None overdue.',

    slaHeading: 'SLA breached',
    slaIntro: 'Draft or triage older than 72 h. The promise made in the intake copy.',
    slaEmpty: 'Everything within SLA.',

    unansweredHeading: 'Unanswered messages',
    unansweredIntro: 'The visitor wrote, you haven’t replied yet.',
    unansweredEmpty: 'Inbox is clear.',

    healthHeading: 'System health',
    healthOutbox: 'Outbox',
    healthOutboxPending: 'pending',
    healthOutboxStuck: 'stuck',
    healthEmail: 'Email (7 d)',
    healthBounces: 'bounces',
    healthComplaints: 'complaints',
    healthAlerts: 'Open operator alerts',
    healthAllGood: 'All quiet.',
    digestStaleHeading: 'Daily cron: silent',
    digestStaleNever:
      'The daily digest has never reported a run. Check cron-job.org. Is the job still active?',
    digestStaleAgo: (s: string) =>
      `The daily digest hasn't reported a run for ${s}. Cron-job.org is probably down or disabled.`,

    custodianHeading: 'Custodians',
    custodianPastDueHeading: 'Past due',
    custodianRecentHeading: 'Recently switched to "all yours"',
    custodianPastDueEmpty: 'None.',
    custodianRecentEmpty: 'None in last 30 d.',

    severity: {
      urgent: 'urgent',
      warn: 'heads-up',
      info: 'fyi',
      muted: 'ok',
    },
    statusLabel: {
      draft: 'draft',
      triage: 'triage',
      active: 'active',
      shipped: 'shipped',
      rejected: 'declined',
    },
    days: (n: number) => `${n} d`,
    hours: (n: number) => `${n} h`,
  },
}

export const DICT: Record<Lang, Copy> = { fr: FR, en: EN }
