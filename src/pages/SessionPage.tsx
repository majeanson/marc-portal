import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DICT, type Lang } from '../i18n'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Btn } from '../components/Btn'
import { PAGE_FEATURE } from '../lib/features'
import { SessionAdvancements } from '../components/SessionAdvancements'
import { SessionShowcase } from '../components/SessionShowcase'
import { OperatorNotesPanel } from '../components/OperatorNotesPanel'
import { useAuth } from '../lib/authContext'
import {
  deleteSession,
  getSession,
  listMessages,
  parseStatusHistory,
  patchSession,
  postMessage,
  type MessageRow,
  type SessionRow,
  type SessionStatus,
  type SessionTier,
} from '../lib/sessionsApi'
import { listAdvancements, type AdvancementRow } from '../lib/advancementsApi'
import { ApiError } from '../lib/api'
import type { Account } from '../components/intake/AccountStep'
import type { FormData } from '../components/intake/TypeForm'
import { IntakeSummary } from '../components/intake/IntakeSummary'
import { SessionStatusStrip } from '../components/intake/SessionStatusStrip'
import { SessionTierStrip } from '../components/intake/SessionTierStrip'
import { PaymentActions } from '../components/PaymentActions'
import { SessionWhatsNext } from '../components/SessionWhatsNext'
import { getPaymentSummary, type PaymentSummary } from '../lib/paymentsApi'
import { SessionHeader } from '../components/intake/SessionHeader'
import { SectionEyebrow } from '../components/SectionEyebrow'
import { getSchemaForType, localized, type ProblemType } from '../lib/intakeSchemas'
import {
  computeSla,
  formatDateTime,
  formatDueDate,
  formatRelativeWindow,
  hoursLeft,
} from '../lib/format'
import { markSeen } from '../lib/unread'
import { resolveActiveTab, sessionTabsFor, type SessionTabId } from '../lib/sessionTabs'
import { SessionTabsContext, type SessionTabsState } from '../lib/sessionTabsContext'
import {
  attachmentUrl,
  deleteAttachment,
  formatFileSize,
  uploadAttachment,
  uploadSketch,
  uploadVoice,
  type AttachmentRow,
} from '../lib/attachmentsApi'
import type { ExcalidrawAPI, NapkinScene } from '../lib/napkin'
import type { VoiceNapkin } from '../lib/intakeMediaApi'
import { VoiceRecorder } from '../components/VoiceRecorder'
import { AttachmentTile } from '../components/session/AttachmentTile'
import { DeclinePanel } from '../components/session/DeclinePanel'
import { NapkinArc } from '../components/session/NapkinArc'
import type { ParsedNapkin } from '../components/session/NapkinSection'
import {
  CommunityDiscountFrozenError,
  CommunityDiscountToggle,
} from '../components/session/CommunityDiscountToggle'
import { HANDOFF_MODE_KEY, HandoffPreference } from '../components/session/HandoffPreference'
import { Tier3SplitInput } from '../components/session/Tier3SplitInput'
import { Tier4AmountInput } from '../components/session/Tier4AmountInput'
import { usePageMeta } from '../lib/usePageMeta'
import { requestTitle } from '../lib/requestTitle'
import { STATUS_LABEL } from '../lib/statusLabel'

// Excalidraw is ~600 KB — the compose-box sketch surface stays behind
// React.lazy so a thread the visitor never sketches into doesn't pay for it.
const SketchCanvas = lazy(() =>
  import('../components/SketchCanvas').then((m) => ({ default: m.SketchCanvas })),
)

interface ParsedIntake {
  type: ProblemType
  account: Account
  formData: FormData
  submittedAt: string
  waitlist?: boolean
  lang?: Lang
  /** Optional Excalidraw sketch attached on the intake form. The PNG renders
   * at a glance; the editable scene (newer intakes) can be opened interactively. */
  napkin?: ParsedNapkin
  /** Optional voice note recorded on the intake form — transcript only (the
   * audio is transcribed at the edge and discarded; see intakeMediaApi.ts). */
  voiceNapkin?: VoiceNapkin
}

/** One-tap triage replies, written in the visitor's language (the language
 *  they filled the form in), first person, no filler. */
const QUICK_REPLY: Record<Lang, Record<'yes' | 'no' | 'more', string>> = {
  fr: {
    yes: 'Oui, ça m’intéresse. Je classe ta demande et je t’écris ici le prix et la suite dans les prochains jours.',
    no: 'Merci de m’avoir écrit. Cette fois c’est non: ce n’est pas un projet que je peux bien faire. Je te laisse quelques pistes ici pour avancer autrement.',
    more: 'Merci, c’est une belle piste. Il me manque quelques détails avant de te dire oui ou non. Réponds ici avec ce qui te vient, même en vrac.',
  },
  en: {
    yes: 'Yes, this is interesting to me. I’ll size your request and write the price and next steps here in the next few days.',
    no: 'Thanks for writing. This time it’s a no: it’s not a project I can do well. I’ll leave a few pointers here so you can move forward another way.',
    more: 'Thanks, this is a good lead. I’m missing a few details before I can say yes or no. Reply here with whatever comes to mind, even if it’s messy.',
  },
}

function tryParseIntake(raw: string | null): ParsedIntake | null {
  if (!raw) return null
  try {
    const obj = JSON.parse(raw) as Partial<ParsedIntake>
    if (
      obj &&
      typeof obj === 'object' &&
      typeof obj.type === 'string' &&
      obj.account &&
      typeof obj.account.email === 'string' &&
      typeof obj.submittedAt === 'string'
    ) {
      let napkin: ParsedNapkin | undefined
      const n = (obj as { napkin?: unknown }).napkin
      if (n && typeof n === 'object' && typeof (n as ParsedNapkin).text === 'string') {
        // Three intake-payload generations live concurrently:
        //   pre-fold (legacy):    napkin = { png(data URL), text, savedAt }
        //   in-form, pre-P1.8:    napkin = { png(data URL), text, savedAt, scene }
        //   in-form, post-P1.8:   napkin = { text, savedAt, scene } — the PNG
        //                         lives in R2 as a kind='napkin' attachment;
        //                         the render layer fills `png` from
        //                         session.napkin_attachment_id below.
        // We accept a missing png in the payload; the caller injects the
        // attachment URL when applicable.
        const png = typeof (n as ParsedNapkin).png === 'string' ? (n as ParsedNapkin).png : ''
        const sc = (n as { scene?: unknown }).scene
        const scene =
          sc && typeof sc === 'object' && Array.isArray((sc as NapkinScene).elements)
            ? { elements: (sc as NapkinScene).elements }
            : undefined
        napkin = {
          png,
          text: (n as ParsedNapkin).text,
          savedAt: (n as ParsedNapkin).savedAt ?? '',
          scene,
        }
      }
      let voiceNapkin: VoiceNapkin | undefined
      const vn = (obj as { voiceNapkin?: unknown }).voiceNapkin
      if (
        vn &&
        typeof vn === 'object' &&
        typeof (vn as VoiceNapkin).transcript === 'string' &&
        (vn as VoiceNapkin).transcript.trim().length > 0
      ) {
        voiceNapkin = {
          transcript: (vn as VoiceNapkin).transcript,
          savedAt:
            typeof (vn as VoiceNapkin).savedAt === 'string' ? (vn as VoiceNapkin).savedAt : '',
        }
      }
      return {
        type: obj.type as ProblemType,
        account: obj.account,
        formData: (obj.formData ?? {}) as FormData,
        submittedAt: obj.submittedAt,
        waitlist: obj.waitlist,
        lang: obj.lang,
        napkin,
        voiceNapkin,
      }
    }
  } catch {
    // fall through
  }
  return null
}

// Mirrors MAX_ATTACHMENTS_PER_MESSAGE in functions/_lib/attachments.ts. The
// server drops anything past it without an error, so the composer has to stop
// there itself. SessionPage.test.tsx pins the two together.
const MAX_FILES_PER_MESSAGE = 5

const COPY = {
  fr: {
    title: 'Session',
    eyebrow: 'Session',
    loading: 'Chargement…',
    notFound: 'Session introuvable.',
    forbidden: 'Tu n’as pas accès à cette session.',
    // « La demande », not « Ta demande »: the operator opens this page too.
    loadFailed: 'La demande n’a pas pu charger.',
    loadFailedBody: 'Rien n’est perdu. Vérifie ta connexion, pis réessaie.',
    loadRetry: 'Réessayer',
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
      'Une page signée — le projet, la date, et tout ce qui t’a été remis. À télécharger et à garder.',
    certificateDownload: 'Télécharger le certificat ↓',
    declineHeading: 'Pas retenu — mais pas un cul-de-sac',
    declineLead:
      'Ce projet n’est pas un fit pour moi cette fois. Ça n’enlève rien à l’idée — juste, ce n’est pas moi qui devrais la bâtir.',
    declineNoteFrom: 'Le mot de Marc',
    declinePointersHeading: 'Où aller à partir d’ici',
    declinePointerTier0:
      'Les outils gratuits du Tier 0 règlent souvent les plus petits besoins, sans personne au milieu.',
    declinePointerTier0Link: 'Voir le Tier 0 →',
    declinePointerIntake:
      'Si l’idée évolue ou grossit, la porte reste ouverte — une nouvelle demande, quand tu veux.',
    declinePointerIntakeLink: 'Nouvelle demande →',
    declineNoteEditorLabel: 'Note de refus — le « non » généreux, visible par le visiteur',
    declineNoteEditorPlaceholder:
      'Ce que tu ferais à sa place : quel patron Tier 0, quel gabarit, qui d’autre aller voir…',
    declineNoteEmpty:
      'Aucune note pour l’instant — le visiteur ne voit que les repères ci-dessous.',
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
      'Rabais de 20 % sur les versements de build (Tier 1-4). N’affecte ni le rapport de cadrage ni le mode dépositaire. Se fige dès qu’un versement est payé — bascule avant d’encaisser.',
    communityDiscountFrozen:
      'Figé : un versement a déjà été payé. Pour changer, il faut rembourser le ou les versements d’abord.',
    communityDiscountError: 'Échec — réseau ou serveur. Réessaie dans une seconde.',
    statusConfirmReject: (id: string) =>
      `Marquer la session ${id} comme refusée ? Le visiteur le verra. Continue ?`,
    statusConfirmShip: (id: string) =>
      `Marquer la session ${id} comme livrée ? Cette transition signale que c’est fini.`,
    statusConfirmReopenShipped: (id: string) =>
      `Rouvrir la session ${id} (déjà livrée) ? Le visiteur sera notifié.`,
    statusConfirmReopenRejected: (id: string) =>
      `Réactiver la session ${id} (refusée) ? Le visiteur sera notifié.`,
    intakeHeading: 'Intake',
    noIntake: 'Aucun contenu d’intake — la session a été démarrée vide.',
    backToInbox: '← Retour à la liste',
    backToMe: '← Retour à mes sessions',
    refreshing: 'Mise à jour…',
    editIntake: 'Modifier',
    doneEditing: 'Terminer',
    saving: 'Enregistrement…',
    saveError: 'Échec de l’enregistrement — réessaie.',
    editHint: 'Clique un champ pour le modifier, puis clique ailleurs pour enregistrer.',
    staleConflict:
      'Cette session a été modifiée ailleurs. Elle a été rechargée — ré-applique ton changement.',
    capacityBlocked:
      'Déjà deux projets actifs — livre ou refuse l’un des deux avant d’en promouvoir un troisième.',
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
    attachRemoveError: 'Le fichier a pas pu être retiré. Réessaie.',
    attachPendingLabel: 'Fichiers prêts à envoyer',
    messageLabel: 'Ton message',
    attachOpen: 'Ouvrir',
    attachMax: `Max ${MAX_FILES_PER_MESSAGE} fichiers, 10 Mo chacun`,
    attachOverLimit: `Maximum ${MAX_FILES_PER_MESSAGE} fichiers par message. Envoie les autres dans un deuxième message.`,
  },
  en: {
    title: 'Session',
    eyebrow: 'Session',
    loading: 'Loading…',
    notFound: 'Session not found.',
    forbidden: "You don't have access to this session.",
    loadFailed: "This request couldn't load.",
    loadFailedBody: 'Nothing is lost. Check your connection and try again.',
    loadRetry: 'Try again',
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
      'A signed page — the project, the date, and everything handed to you. Download it and keep it.',
    certificateDownload: 'Download the certificate ↓',
    declineHeading: 'Declined — but not a dead end',
    declineLead:
      'This one isn’t a fit for me this time. That takes nothing away from the idea — it just shouldn’t be me building it.',
    declineNoteFrom: 'A note from Marc',
    declinePointersHeading: 'Where to go from here',
    declinePointerTier0:
      'The free Tier 0 tools often settle the smaller needs, with no one in the middle.',
    declinePointerTier0Link: 'See Tier 0 →',
    declinePointerIntake:
      'If the idea grows or shifts, the door stays open — a new request, whenever you like.',
    declinePointerIntakeLink: 'New request →',
    declineNoteEditorLabel: 'Decline note — the generous "no", visible to the visitor',
    declineNoteEditorPlaceholder:
      'What you’d do in their place: which Tier 0 pattern, which template, who else to see…',
    declineNoteEmpty: 'No note yet — the visitor sees only the pointers below.',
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
      'Knock 20% off the build installments (Tier 1-4). Does NOT apply to the scoping report or custodian mode. Freezes the moment an installment is paid — flip before charging.',
    communityDiscountFrozen:
      'Frozen — an installment has already been paid. To change it, refund the paid installment(s) first.',
    communityDiscountError: 'Save failed — network or server. Try again in a second.',
    statusConfirmReject: (id: string) =>
      `Mark session ${id} as rejected? The visitor will see this. Continue?`,
    statusConfirmShip: (id: string) =>
      `Mark session ${id} as shipped? This signals the work is done.`,
    statusConfirmReopenShipped: (id: string) =>
      `Reopen session ${id} (already shipped)? The visitor will be notified.`,
    statusConfirmReopenRejected: (id: string) =>
      `Reactivate session ${id} (rejected)? The visitor will be notified.`,
    intakeHeading: 'Intake',
    noIntake: 'No intake content — session was started empty.',
    backToInbox: '← Back to inbox',
    backToMe: '← Back to my sessions',
    refreshing: 'Refreshing…',
    editIntake: 'Edit',
    doneEditing: 'Done',
    saving: 'Saving…',
    saveError: 'Save failed — try again.',
    editHint: 'Click any field to edit, then click outside to save.',
    staleConflict:
      'This session was changed somewhere else. It’s been reloaded — re-apply your change.',
    capacityBlocked: 'Already two active builds — ship or reject one before promoting a third.',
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
    attachRemoveError: "Couldn't remove that file. Try again.",
    attachPendingLabel: 'Files ready to send',
    messageLabel: 'Your message',
    attachOpen: 'Open',
    attachMax: `Max ${MAX_FILES_PER_MESSAGE} files, 10 MB each`,
    attachOverLimit: `${MAX_FILES_PER_MESSAGE} files per message, max. Send the rest in a second message.`,
  },
} as const

export function SessionPage({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const tMedia = DICT[lang].media
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { email, isAdmin, loading: authLoading } = useAuth()
  const [session, setSession] = useState<SessionRow | null>(null)
  const [messages, setMessages] = useState<MessageRow[]>([])
  const [advancements, setAdvancements] = useState<AdvancementRow[] | null>(null)
  const [advancementsLoading, setAdvancementsLoading] = useState<boolean>(true)
  // Distinct from "no advancements yet" — a fetch failure used to fall back
  // to an empty array, which the timeline renders identically to a session
  // with genuinely zero advancements. Surfaced separately so the visitor
  // sees "couldn't load" instead of a silently wrong "nothing here yet".
  const [advancementsError, setAdvancementsError] = useState(false)
  // Payment summary mirrors what PaymentActions fetches internally. Lifted
  // here so SessionWhatsNext can render precise next-step copy (e.g. "you
  // paid the deposit, balance is at delivery") without an additional round-
  // trip. PaymentActions still self-fetches in MePortal compact cards.
  const [summary, setSummary] = useState<PaymentSummary | null>(null)
  // 'loadfailed' is every other way the first load can die (network, 429, 5xx).
  // Without it the page sat on "Loading…" forever.
  const [error, setError] = useState<'forbidden' | 'notfound' | 'loadfailed' | null>(null)
  // Only a failure while there is no session to show: a tab-return refresh can
  // land the session before a slow first load gives up, and that late failure
  // must not replace a page that already works.
  const loadFailed = error === 'loadfailed' && !session
  const [draft, setDraft] = useState('')
  // The reply draft survives a refresh or an accidental back-swipe via
  // sessionStorage, keyed by session id so two open sessions don't bleed
  // into each other. sessionStorage, not localStorage: message text is the
  // most personal thing typed on this site, and per-tab storage that dies
  // with the tab is the right retention for it. On a successful send the
  // `if (draft)` branch below removes the key.
  const replyDraftKey = `marc-portal:reply-draft:${id ?? ''}`
  // Load during render, not in an effect (React's documented "adjust state
  // when a prop changes" pattern, state-compare form): runs once per session
  // id, including the first render.
  const [loadedDraftKey, setLoadedDraftKey] = useState<string | null>(null)
  if (loadedDraftKey !== replyDraftKey) {
    setLoadedDraftKey(replyDraftKey)
    let saved = ''
    try {
      saved = sessionStorage.getItem(replyDraftKey) ?? ''
    } catch {
      /* storage blocked — the composer still works, it just won't survive a refresh */
    }
    if (saved !== draft) setDraft(saved)
  }
  useEffect(() => {
    try {
      if (draft) sessionStorage.setItem(replyDraftKey, draft)
      else sessionStorage.removeItem(replyDraftKey)
    } catch {
      /* same degraded mode as above */
    }
  }, [draft, replyDraftKey])
  const [sending, setSending] = useState(false)
  // Send failure (network, 429, expired cookie) — the draft + attachments
  // stay in place so the visitor can retry without retyping. A 401 skips
  // this entirely and redirects instead (see the catch below), matching
  // how refresh() treats an expired session.
  const [sendError, setSendError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [staleConflict, setStaleConflict] = useState(false)
  // Distinct from staleConflict: the atomic ACTIVE_CAP guard in
  // functions/api/sessions/[id].ts also 409s when promoting into `active`
  // would push past the two-build cap. That's a capacity wall, not a stale
  // row — "refresh and reapply" is the wrong advice since reloading won't
  // free a slot. onStatusChange discriminates the two by message content.
  const [capacityBlocked, setCapacityBlocked] = useState(false)
  // In-flight guards for the status + tier pill strips. Without these a
  // double-click fires two PATCHes back to back; for status changes the
  // server emails the visitor on every transition, so two in flight can
  // double-send. Mirrors the `sending` guard shape on the message form.
  const [changingStatus, setChangingStatus] = useState(false)
  const [changingTier, setChangingTier] = useState(false)
  const [withdrawing, setWithdrawing] = useState(false)
  const [withdrawError, setWithdrawError] = useState(false)
  // Pending attachments — uploaded but not yet linked to a message. Cleared
  // on successful send (server links them) or on explicit remove.
  const [pendingAttachments, setPendingAttachments] = useState<AttachmentRow[]>([])
  const [uploading, setUploading] = useState(false)
  const [attachError, setAttachError] = useState<string | null>(null)
  const messageRef = useRef<HTMLTextAreaElement | null>(null)
  // Rich-media compose: which inline panel is open ('voice' | 'sketch'), and
  // a busy flag while the recorded clip / drawn scene is being uploaded.
  const [composeMedia, setComposeMedia] = useState<'none' | 'voice' | 'sketch'>('none')
  const [mediaBusy, setMediaBusy] = useState(false)
  const sketchApiRef = useRef<ExcalidrawAPI | null>(null)
  const langPrefix = lang === 'en' ? '/en' : ''

  // Tab switcher. The session is now one-section-at-a-time: which section
  // shows is driven by the URL hash so a tab is bookmarkable and survives a
  // refresh. `requestedTab` is the raw id the URL asks for; the *effective*
  // active tab (computed below, once the session is loaded) clamps it to a tab
  // that actually exists for this session+viewer. Seeding from the hash in the
  // useState initializer (not an effect) keeps it lint-clean.
  const [requestedTab, setRequestedTab] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '',
  )
  // Catch hash changes that come from plain in-app anchors (e.g. PaymentActions'
  // "Question before paying? ↓" link points at #session-conversation). Those
  // don't go through onSelectTab, so we listen for the browser hashchange and
  // mirror it into state. setState lives in the event callback, not the effect
  // body — same shape as the visibility-refresh effect below.
  useEffect(() => {
    const onHash = () => setRequestedTab(window.location.hash.replace(/^#/, ''))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const onSelectTab = useCallback((id: SessionTabId) => {
    setRequestedTab(id)
    // Mirror to the URL for deep-linking — replaceState, so no history spam and
    // no native scroll-into-view (we're swapping a panel, not scrolling).
    if (typeof window !== 'undefined') window.history.replaceState(null, '', `#${id}`)
  }, [])
  // Present tabs depend on status + role; guard the null window before the
  // session lands so the hook order stays stable across the early returns.
  const sessionStatus = session?.status
  const tabs = useMemo<SessionTabId[]>(
    () => (sessionStatus ? sessionTabsFor({ status: sessionStatus, isAdmin }) : []),
    [sessionStatus, isAdmin],
  )

  // Refresh callable from event handlers only (post-send, visibility, retry
  // after a failed first load). A failure outside 401/403/404 leaves `error`
  // as it was: a blip keeps the loaded session on screen, and a failed retry
  // keeps the failed-load screen.
  // NOT called from inside a useEffect body — that would trip the
  // react-hooks/set-state-in-effect rule due to the synchronous setRefreshing.
  const refresh = useCallback(async () => {
    if (!id) return
    setRefreshing(true)
    try {
      const [s, m] = await Promise.all([getSession(id), listMessages(id)])
      setSession(s.session)
      setMessages(m.messages)
      setError(null)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 404) setError('notfound')
        else if (err.status === 403) setError('forbidden')
        else if (err.status === 401) navigate(`${langPrefix}/login`)
      }
    } finally {
      setRefreshing(false)
    }
  }, [id, navigate, langPrefix])

  usePageMeta({
    title: `${requestTitle(session?.intake_json ?? null, lang) ?? t.title} — Marc`,
    lang,
  })

  // Mark this session as seen (clears the /me NEW badge) any time we have a
  // fresh row in hand. Pure localStorage write — no React state mutation, so
  // it's effect-safe.
  useEffect(() => {
    if (session) markSeen(session)
  }, [session])

  // Initial load. Inline async with cancelled flag — setState only fires in
  // .then-equivalent callback position (after await), which the lint rule
  // accepts. Avoids calling refresh() (which has a synchronous setState).
  useEffect(() => {
    if (authLoading || !id) return
    if (!email) {
      navigate(`${langPrefix}/login`)
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const [s, m] = await Promise.all([getSession(id), listMessages(id)])
        if (cancelled) return
        setSession(s.session)
        setMessages(m.messages)
        setError(null)
      } catch (err) {
        if (cancelled) return
        if (err instanceof ApiError) {
          if (err.status === 404) setError('notfound')
          else if (err.status === 403) setError('forbidden')
          else if (err.status === 401) navigate(`${langPrefix}/login`)
          else setError('loadfailed')
        } else {
          // fetch itself rejected (offline, DNS, dropped connection).
          setError('loadfailed')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [authLoading, email, id, navigate, langPrefix])

  // Advancements load — separate from the session+messages fetch so a 403/404
  // on advancements doesn't unmount the rest of the page. Empty list on error
  // is the safe default (matches the empty-state UI). Loading state is
  // toggled only in the async callback to keep the effect body free of
  // synchronous setState (lint rule react-hooks/set-state-in-effect).
  // `loadFailed` is a dependency so that leaving the failed-load screen fetches
  // again: the outage that broke the session load most likely broke this too.
  useEffect(() => {
    if (authLoading || !id || !email || loadFailed) return
    let cancelled = false
    listAdvancements(id)
      .then((r) => {
        if (cancelled) return
        setAdvancements(r.advancements)
        setAdvancementsError(false)
        setAdvancementsLoading(false)
      })
      .catch(() => {
        if (cancelled) return
        setAdvancements([])
        setAdvancementsError(true)
        setAdvancementsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [authLoading, email, id, loadFailed])

  // Payment summary — drives SessionWhatsNext's tier-aware copy. Failures
  // (Stripe unconfigured 503, network) just keep summary null and the strip
  // falls back to status-only copy. Effect re-fires on session updates so
  // post-payment redirects refresh the strip.
  useEffect(() => {
    if (authLoading || !id || !email) return
    let cancelled = false
    getPaymentSummary(id)
      .then((s) => {
        if (!cancelled) setSummary(s)
      })
      .catch(() => {
        if (!cancelled) setSummary(null)
      })
    return () => {
      cancelled = true
    }
  }, [authLoading, email, id, session?.updated_at])

  const onAdvCreated = useCallback((row: AdvancementRow) => {
    setAdvancements((prev) => (prev ? [row, ...prev] : [row]))
  }, [])
  const onAdvPatched = useCallback((row: AdvancementRow) => {
    setAdvancements((prev) => (prev ? prev.map((p) => (p.id === row.id ? row : p)) : [row]))
  }, [])
  const onAdvDeleted = useCallback((advId: string) => {
    setAdvancements((prev) => (prev ? prev.filter((p) => p.id !== advId) : prev))
  }, [])

  // Visibility-based polling (per the bedrock decision: never push, never WS).
  // refresh() is invoked from inside the event handler, not the effect body.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [refresh])

  const onSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || sending) return
    const trimmed = draft.trim()
    if (!trimmed && pendingAttachments.length === 0) return
    setSending(true)
    setSendError(null)
    try {
      await postMessage(
        id,
        trimmed,
        pendingAttachments.map((a) => a.id),
      )
      setDraft('')
      setPendingAttachments([])
      await refresh()
    } catch (err) {
      // Expired/forged cookie: same redirect refresh() uses on 401, since a
      // stale session here means every other action on the page is dead too.
      if (err instanceof ApiError && err.status === 401) {
        navigate(`${langPrefix}/login`)
        return
      }
      // Network blip, 429, or a 5xx — the draft and pending attachments are
      // untouched above (we only clear them on success), so the visitor can
      // just hit Send again.
      setSendError(t.sendError)
    } finally {
      setSending(false)
    }
  }

  const onAttach = async (files: FileList | null) => {
    if (!id || !files || files.length === 0) return
    setAttachError(null)
    // Room is counted once, up front: pendingAttachments is this render's value
    // and doesn't grow while the loop runs, so checking it per file never stops.
    const chosen = Array.from(files)
    const accepted = chosen.slice(0, Math.max(0, MAX_FILES_PER_MESSAGE - pendingAttachments.length))
    let failed = false
    // Sequential — keeps progress legible and avoids parallel rate-limit hits.
    for (const file of accepted) {
      setUploading(true)
      try {
        const r = await uploadAttachment(id, file)
        setPendingAttachments((prev) => [...prev, r.attachment])
      } catch (err) {
        setAttachError(err instanceof ApiError ? err.message : t.attachError)
        failed = true
        break
      } finally {
        setUploading(false)
      }
    }
    // A failed upload keeps the spot: it's the more urgent of the two messages.
    if (!failed && accepted.length < chosen.length) setAttachError(t.attachOverLimit)
  }

  const onRemoveAttachment = async (att: AttachmentRow) => {
    if (!id) return
    setAttachError(null)
    // The × that was just pressed goes away with its chip, which would drop
    // keyboard focus to the page body. The message box is always there.
    messageRef.current?.focus()
    // Optimistically drop from UI; server delete is best-effort.
    setPendingAttachments((prev) => prev.filter((a) => a.id !== att.id))
    try {
      await deleteAttachment(id, att.id)
    } catch {
      // Restore on failure so user can retry, and say why the chip came back.
      setPendingAttachments((prev) => (prev.some((a) => a.id === att.id) ? prev : [...prev, att]))
      setAttachError(t.attachRemoveError)
    }
  }

  // A recorded voice note → uploaded as a 'voice' attachment (server transcribes
  // it at the edge) and staged into the pending list like any other upload.
  const onVoiceRecorded = async (blob: Blob) => {
    if (!id || mediaBusy || pendingAttachments.length >= MAX_FILES_PER_MESSAGE) return
    setAttachError(null)
    setMediaBusy(true)
    try {
      const r = await uploadVoice(id, blob)
      setPendingAttachments((prev) => [...prev, r.attachment])
      setComposeMedia('none')
    } catch (err) {
      setAttachError(err instanceof ApiError ? err.message : t.attachError)
    } finally {
      setMediaBusy(false)
    }
  }

  // The drawn Excalidraw scene → uploaded as a 'sketch' attachment. An empty
  // canvas just closes the panel (nothing to attach).
  const onAttachSketch = async () => {
    if (!id || mediaBusy) return
    const api = sketchApiRef.current
    const elements = api ? [...api.getSceneElements()] : []
    if (elements.length === 0) {
      sketchApiRef.current = null
      setComposeMedia('none')
      return
    }
    if (pendingAttachments.length >= MAX_FILES_PER_MESSAGE) return
    setAttachError(null)
    setMediaBusy(true)
    try {
      const r = await uploadSketch(id, { elements })
      setPendingAttachments((prev) => [...prev, r.attachment])
      sketchApiRef.current = null
      setComposeMedia('none')
    } catch (err) {
      setAttachError(err instanceof ApiError ? err.message : t.attachError)
    } finally {
      setMediaBusy(false)
    }
  }

  const onStatusChange = async (next: SessionStatus): Promise<boolean> => {
    if (!id || !session || changingStatus) return false
    // Confirm destructive transitions: any move that touches a terminal state
    // (shipped/rejected) — either entering one, or reopening from one. The
    // visitor sees these transitions, so a stray click shouldn't drive them.
    const current = session.status
    const idTag = session.id.slice(0, 8)
    let prompt: string | null = null
    if (next === 'rejected') prompt = t.statusConfirmReject(idTag)
    else if (next === 'shipped') prompt = t.statusConfirmShip(idTag)
    else if (current === 'shipped') prompt = t.statusConfirmReopenShipped(idTag)
    else if (current === 'rejected') prompt = t.statusConfirmReopenRejected(idTag)
    if (prompt && !window.confirm(prompt)) return false

    setChangingStatus(true)
    try {
      const r = await patchSession(id, { status: next, ifUpdatedAt: session.updated_at })
      setSession(r.session)
      setStaleConflict(false)
      setCapacityBlocked(false)
      return true
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Two distinct 409 causes need distinct UI. (a) the atomic
        // ACTIVE_CAP guard: promoting into `active` would push past the
        // two-build cap — the row itself didn't change, there's just no
        // room, so refetching and "re-apply your change" is nonsense advice.
        // (b) a genuine stale row: someone else edited the session since we
        // loaded it — refresh and let the operator retry. Mirrors how
        // CommunityDiscountToggle's caller discriminates its own 409s by
        // message content.
        if (/at capacity/i.test(err.message)) {
          setCapacityBlocked(true)
          setStaleConflict(false)
        } else {
          setStaleConflict(true)
          setCapacityBlocked(false)
          await refresh()
        }
      }
      // Other errors: server-side check refuses non-admins anyway, ignore.
      return false
    } finally {
      setChangingStatus(false)
    }
  }

  // One-tap triage: the 72 h promise is « oui, non, ou raconte-moi plus ».
  // Status first, message second: a refused move (cap reached, stale row,
  // cancelled confirm) must not leave a « oui » in the thread with the session
  // still in draft. The reverse failure (status moved, message didn't post)
  // is reported, and Marc can type the message by hand.
  const onQuickReply = async (kind: 'yes' | 'no' | 'more') => {
    if (!id || !session || sending || changingStatus) return
    const next: SessionStatus = kind === 'yes' ? 'active' : kind === 'no' ? 'rejected' : 'triage'
    if (session.status !== next && !(await onStatusChange(next))) return
    setSending(true)
    setSendError(null)
    try {
      await postMessage(id, QUICK_REPLY[visitorLang][kind], [])
      await refresh()
    } catch {
      setSendError(t.quickError)
    } finally {
      setSending(false)
    }
  }

  // Admin-only tier setter. Server gates this; no client-side confirm needed
  // since tier changes are non-destructive (visitor sees a different Pay
  // button, not a state-of-the-work signal like status).
  const onTierChange = async (next: SessionTier | null) => {
    if (!id || !session || changingTier) return
    setChangingTier(true)
    try {
      const r = await patchSession(id, { tier: next, ifUpdatedAt: session.updated_at })
      setSession(r.session)
      setStaleConflict(false)
      setSaveError(false)
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setStaleConflict(true)
        await refresh()
      } else {
        // Network blip or a 5xx: the click didn't silently succeed. Without
        // this the pill just looks like it didn't animate, and the admin
        // has no way to tell "not saved" from "saved" — surface it via the
        // same saveError banner the intake editor uses.
        setSaveError(true)
      }
    } finally {
      setChangingTier(false)
    }
  }

  // Admin-only tier-4 quoted amount setter. Pass cents or null. Validated
  // server-side (10000..10000000); ifUpdatedAt enforces optimistic concurrency.
  const onTier4AmountChange = async (cents: number | null) => {
    if (!id || !session) return
    try {
      const r = await patchSession(id, {
        tier4AmountCents: cents,
        ifUpdatedAt: session.updated_at,
      })
      setSession(r.session)
      setStaleConflict(false)
      setSaveError(false)
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setStaleConflict(true)
        await refresh()
      } else {
        // Non-409 failure: don't let it look like the save just went
        // through silently (Tier4AmountInput clears its own `saving` flag
        // either way).
        setSaveError(true)
      }
    }
  }

  // Admin-only tier-3 installment-split setter. '50-50' | '40-40-20' | null.
  const onTier3SplitChange = async (split: '50-50' | '40-40-20' | null) => {
    if (!id || !session) return
    try {
      const r = await patchSession(id, {
        tier3Split: split,
        ifUpdatedAt: session.updated_at,
      })
      setSession(r.session)
      setStaleConflict(false)
      setSaveError(false)
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setStaleConflict(true)
        await refresh()
      } else {
        // Non-409 failure: surface it rather than leaving the split picker
        // looking like it saved when it didn't.
        setSaveError(true)
      }
    }
  }

  // Admin-only community-pricing flag setter. Two distinct 409 causes need
  // distinct UI: (a) freeze rule — a build leg is paid, the toggle is locked
  // forever-ish (until a refund); (b) stale row — admin loaded an older
  // version and someone else edited. We map (a) to CommunityDiscountFrozenError
  // so the toggle can render the precise "leg paid" hint, and treat (b) the
  // same as other tier setters (refresh + refetch). Everything else propagates
  // and the toggle shows its generic error state.
  const onCommunityDiscountChange = async (next: boolean) => {
    if (!id || !session) return
    try {
      const r = await patchSession(id, {
        communityDiscount: next,
        ifUpdatedAt: session.updated_at,
      })
      setSession(r.session)
      setStaleConflict(false)
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        if (/frozen/i.test(err.message)) {
          // Freeze rule. Don't refetch — the row didn't change; only the
          // toggle's "you can't flip me" knowledge is new.
          throw new CommunityDiscountFrozenError()
        }
        // Stale row. Refresh, then surface the staleness via the same
        // stale-conflict UI the other tier setters use.
        setStaleConflict(true)
        await refresh()
        throw err
      }
      throw err
    }
  }

  // Optimistic intake save. IntakeSummary updates its visible value
  // optimistically via local input state; here we mirror that by writing
  // intake_json before the request. On 409 (concurrent edit) we refresh
  // and surface a stale-conflict notice; on other failures we revert and
  // show the inline error pill so the user can retry.
  const onIntakeChange = async (next: {
    account: Account
    values: FormData
    type?: ProblemType
  }) => {
    if (!id || !session) return
    const prior = session
    const priorParsed = tryParseIntake(session.intake_json)
    if (!priorParsed) return
    const nextIntake = {
      ...priorParsed,
      type: next.type ?? priorParsed.type,
      account: next.account,
      formData: next.values,
    }
    const optimistic: SessionRow = {
      ...session,
      intake_json: JSON.stringify(nextIntake),
      updated_at: Math.floor(Date.now() / 1000),
    }
    setSession(optimistic)
    setSaving(true)
    setSaveError(false)
    setStaleConflict(false)
    try {
      const r = await patchSession(id, {
        intakeJson: nextIntake,
        ifUpdatedAt: prior.updated_at,
      })
      setSession(r.session)
    } catch (err) {
      setSession(prior)
      if (err instanceof ApiError && err.status === 409) {
        setStaleConflict(true)
        await refresh()
      } else {
        setSaveError(true)
      }
    } finally {
      setSaving(false)
    }
  }

  const onWithdraw = async () => {
    if (!id || withdrawing) return
    if (!window.confirm(t.withdrawConfirm)) return
    setWithdrawing(true)
    setWithdrawError(false)
    try {
      await deleteSession(id)
      navigate(`${langPrefix}/me`, { replace: true })
    } catch {
      setWithdrawing(false)
      setWithdrawError(true)
    }
  }

  // Unified timeline: session-created + status transitions + advancements,
  // sorted ascending by timestamp. Computed before early returns so the
  // useMemo always runs in the same order (hooks-rules compliance). When
  // session is null the array is empty and the render block doesn't reach it.
  const advT = DICT[lang].sessionAdvancements
  type TimelineEntry =
    | { kind: 'created'; at: number }
    | {
        kind: 'status'
        at: number
        from: SessionStatus
        to: SessionStatus
        by: string
      }
    | { kind: 'advancement'; at: number; row: AdvancementRow }
  const timelineEntries = useMemo<TimelineEntry[]>(() => {
    if (!session) return []
    const out: TimelineEntry[] = [{ kind: 'created', at: session.created_at }]
    for (const s of parseStatusHistory(session.status_history)) {
      out.push({ kind: 'status', at: s.at, from: s.from, to: s.to, by: s.by })
    }
    for (const a of advancements ?? []) {
      out.push({ kind: 'advancement', at: a.date, row: a })
    }
    out.sort((x, y) => x.at - y.at)
    return out
  }, [session, advancements])

  // Thread items: messages + advancements flagged showInConversation,
  // chronological. Separate from the activity timeline above (which shows
  // ALL advancements regardless of flag). The flag opts an entry INTO the
  // back-and-forth conversation alongside messages.
  type ThreadItem =
    | { kind: 'message'; at: number; msg: MessageRow }
    | { kind: 'advancement'; at: number; row: AdvancementRow }
  const threadItems = useMemo<ThreadItem[]>(() => {
    const out: ThreadItem[] = []
    for (const m of messages) out.push({ kind: 'message', at: m.created_at, msg: m })
    for (const a of advancements ?? []) {
      if (a.flags.showInConversation) out.push({ kind: 'advancement', at: a.date, row: a })
    }
    out.sort((x, y) => x.at - y.at)
    return out
  }, [messages, advancements])

  // Most-recent advancement flagged showAsCurrentBuild — surfaced as a pinned
  // header pill. Falls back to null when admin hasn't pinned anything.
  const currentBuild = useMemo<AdvancementRow | null>(() => {
    if (!advancements || advancements.length === 0) return null
    const pinned = advancements.filter((a) => a.flags.showAsCurrentBuild)
    if (pinned.length === 0) return null
    // listAdvancements returns newest-first by date; pick the freshest pin.
    return pinned.reduce((a, b) => (a.date >= b.date ? a : b))
  }, [advancements])

  if (authLoading || (!session && !error)) {
    return (
      <div className="app" data-feature={PAGE_FEATURE['page.session-page']}>
        <Header lang={lang} variant="session" />
        <main id="main-content">
          <article className="section intake session-frame">
            <div className="section__inner">
              <p className="session-frame__pending">{t.loading}</p>
            </div>
          </article>
        </main>
        <Footer lang={lang} />
      </div>
    )
  }

  if (error === 'notfound') {
    return (
      <div className="app" data-feature={PAGE_FEATURE['page.session-page']}>
        <Header lang={lang} variant="session" />
        <main id="main-content">
          <article className="section intake session-frame">
            <div className="section__inner">
              <div className="intake__step">
                <SectionEyebrow lang={lang} feature={PAGE_FEATURE['page.session-page']}>
                  {t.eyebrow}
                </SectionEyebrow>
                <h1 className="session-frame__title">{t.notFound}</h1>
              </div>
            </div>
          </article>
        </main>
        <Footer lang={lang} />
      </div>
    )
  }

  // Before the forbidden branch, whose `!session` would otherwise tell someone
  // with a dropped connection that they have no access.
  if (loadFailed) {
    return (
      <div className="app" data-feature={PAGE_FEATURE['page.session-page']}>
        <Header lang={lang} variant="session" />
        <main id="main-content">
          <article className="section intake session-frame">
            <div className="section__inner">
              <div className="intake__step">
                <SectionEyebrow lang={lang} feature={PAGE_FEATURE['page.session-page']}>
                  {t.eyebrow}
                </SectionEyebrow>
                <h1 className="session-frame__title">{t.loadFailed}</h1>
                {/* The text swaps while a retry runs, so a second failure is
                    announced again instead of looking like a dead button. */}
                <p role="alert">{refreshing ? t.loading : t.loadFailedBody}</p>
                {/* aria-disabled, not disabled: a disabled button drops keyboard
                    focus to the body, and it would be gone after a failure. */}
                <Btn
                  aria-disabled={refreshing}
                  onClick={() => {
                    if (!refreshing) void refresh()
                  }}
                >
                  {t.loadRetry}
                </Btn>
              </div>
            </div>
          </article>
        </main>
        <Footer lang={lang} />
      </div>
    )
  }

  if (error === 'forbidden' || !session) {
    return (
      <div className="app" data-feature={PAGE_FEATURE['page.session-page']}>
        <Header lang={lang} variant="session" />
        <main id="main-content">
          <article className="section intake session-frame">
            <div className="section__inner">
              <div className="intake__step">
                <SectionEyebrow lang={lang} feature={PAGE_FEATURE['page.session-page']}>
                  {t.eyebrow}
                </SectionEyebrow>
                <h1 className="session-frame__title">{t.forbidden}</h1>
              </div>
            </div>
          </article>
        </main>
        <Footer lang={lang} />
      </div>
    )
  }

  const backHref = isAdmin ? `${langPrefix}/admin/inbox` : `${langPrefix}/me`
  const backLabel = isAdmin ? t.backToInbox : t.backToMe
  const intakeText = session.intake_json
  const parsed = tryParseIntake(intakeText)
  // P1.8: the napkin PNG now lives as a kind='napkin' R2 attachment. Old
  // sessions still carry it inline as a data URL in intake_json.napkin.png;
  // new ones leave that field empty and rely on session.napkin_attachment_id.
  // Fill `png` here so NapkinSection stays URL-agnostic.
  if (parsed?.napkin && !parsed.napkin.png && session.napkin_attachment_id) {
    parsed.napkin.png = attachmentUrl(session.id, session.napkin_attachment_id)
  }
  // A napkin with neither a stored data URL nor an attachment id is a no-op
  // (the visitor never drew); drop it so NapkinSection doesn't render an
  // empty image element.
  if (parsed?.napkin && !parsed.napkin.png) {
    parsed.napkin = undefined
  }
  // Fallback only when parse fails — let users see the raw stored payload.
  let intakePretty: string | null = null
  if (!parsed && intakeText) {
    try {
      intakePretty = JSON.stringify(JSON.parse(intakeText), null, 2)
    } catch {
      intakePretty = intakeText
    }
  }
  // Visitor edits their own; admin can edit any. Server enforces this too.
  const canEditIntake = !!parsed && (isAdmin || session.email === email)
  // The language the visitor filled the form in; older rows have none.
  const visitorLang: Lang = parsed?.lang ?? lang

  const sla = computeSla(session)
  // The client sees a countdown ("dans 3 jours"); the operator sees the day it
  // is due, which is what he schedules around.
  const slaPill = sla.active ? (
    <span className={`me-portal__sla mono${sla.overdue ? ' me-portal__sla--overdue' : ''}`}>
      {isAdmin
        ? `${sla.overdue ? t.slaOverdueAdmin : t.slaDueAdmin} ${formatDueDate(sla.deadline, lang)}${sla.overdue ? '' : ` · ${t.slaLeftAdmin(hoursLeft(sla.msLeft))}`}`
        : `${t.slaPrefix} ${sla.overdue ? t.slaOverdue : formatRelativeWindow(sla.msLeft, lang)}`}
    </span>
  ) : null

  const activeTab = resolveActiveTab(`#${requestedTab}`, tabs)
  const tabsValue: SessionTabsState = {
    tabs,
    activeTab,
    onSelect: onSelectTab,
    lang,
  }

  return (
    <SessionTabsContext.Provider value={tabsValue}>
      <div className="app" data-feature={PAGE_FEATURE['page.session-page']}>
        <Header lang={lang} variant="session" />
        <main id="main-content">
          <article className="section intake session-frame">
            <div className="section__inner">
              <Link className="showcase-page__back" to={backHref}>
                {backLabel}
              </Link>

              {/* Persistent chrome: the title + live status read first, on every
                  tab. The tab bar itself lives in the sticky Header
                  (SessionSubHeader), fed by SessionTabsContext. */}
              <SessionHeader
                lang={lang}
                feature={PAGE_FEATURE['page.session-page']}
                eyebrow={
                  parsed
                    ? `${localized(getSchemaForType(parsed.type).title, lang)} · ${STATUS_LABEL[lang][session.status]}`
                    : `${t.eyebrow} · ${STATUS_LABEL[lang][session.status]}`
                }
                title={requestTitle(session.intake_json, lang) ?? t.title}
                idTag={session.id.slice(0, 8)}
                meta={
                  <>
                    <span
                      className={`session-frame__status-pill session-frame__status-pill--${session.status}`}
                    >
                      {STATUS_LABEL[lang][session.status]}
                    </span>
                    {slaPill}
                    {currentBuild &&
                      (currentBuild.build_url ? (
                        <a
                          className="session-frame__current-build mono"
                          href={`${currentBuild.build_url}${currentBuild.iframe_path ?? ''}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {advT.currentLabel}: {currentBuild.label} ↗
                        </a>
                      ) : (
                        <span className="session-frame__current-build session-frame__current-build--pending mono">
                          {advT.currentLabel}: {currentBuild.label} ({advT.pillPendingStamp})
                        </span>
                      ))}
                    <span
                      className="mono session-frame__refresh"
                      role="status"
                      aria-live="polite"
                      hidden={!refreshing}
                    >
                      {refreshing ? t.refreshing : ''}
                    </span>
                  </>
                }
              />

              {/* Statut: the home tab. Status, what's next, and a quiet withdraw
                  at the foot. The default landing for a newcomer. */}
              {activeTab === 'session-statut' && (
                <div
                  role="tabpanel"
                  id="session-statut-panel"
                  aria-labelledby="session-statut-tab"
                  tabIndex={0}
                  className="session-frame__tabpanel"
                >
                  <SessionStatusStrip
                    lang={lang}
                    status={session.status}
                    onPick={isAdmin ? onStatusChange : undefined}
                    busy={changingStatus}
                  />
                  {isAdmin && (
                    <p className="field__hint session-frame__strip-hint">{t.statusHint}</p>
                  )}
                  {isAdmin && capacityBlocked && (
                    <p className="mono session-page__save-error" role="alert" aria-live="assertive">
                      {t.capacityBlocked}
                    </p>
                  )}

                  <SessionWhatsNext
                    session={session}
                    summary={summary}
                    isAdmin={isAdmin}
                    lang={lang}
                  />

                  {/* Hosting preference: asked once I've said yes (status active),
                      not in the intake form. Visitors only; the operator reads the
                      answer in the intake recap. */}
                  {!isAdmin && parsed && canEditIntake && session.status === 'active' && (
                    <HandoffPreference
                      lang={lang}
                      value={parsed.formData[HANDOFF_MODE_KEY]}
                      busy={saving}
                      onPick={(mode) =>
                        void onIntakeChange({
                          account: parsed.account,
                          values: { ...parsed.formData, [HANDOFF_MODE_KEY]: mode },
                        })
                      }
                    />
                  )}

                  {/* The generous no — a rejected session is not a dead end. */}
                  {session.status === 'rejected' && (
                    <DeclinePanel
                      session={session}
                      lang={lang}
                      copy={t}
                      isAdmin={isAdmin}
                      onSaved={setSession}
                    />
                  )}

                  {/* The napkin as the through-line — pinned high on the session,
                and at shipped it completes into a from-sketch-to-shipped
                pairing. */}
                  {parsed?.napkin && (
                    <NapkinArc
                      lang={lang}
                      copy={t}
                      napkin={parsed.napkin}
                      session={session}
                      currentBuild={currentBuild}
                      onNapkinReplaced={async () => {
                        // After a successful re-upload, re-fetch the session so the
                        // new napkin_attachment_id surfaces and NapkinSection
                        // renders the new R2 URL. Failure is non-fatal — the upload
                        // succeeded; only the local view is stale.
                        if (!id) return
                        try {
                          const r = await getSession(id)
                          setSession(r.session)
                        } catch {
                          // Stale state; visitor can reload the page.
                        }
                      }}
                    />
                  )}

                  {/* Handoff certificate — a downloadable keepsake, once shipped. */}
                  {session.status === 'shipped' && (
                    <section className="surface intake__step session-frame__panel session-certificate">
                      <h2>{t.certificateHeading}</h2>
                      <p className="session-certificate__body">{t.certificateBody}</p>
                      <a
                        className="session-certificate__btn mono"
                        href={`/og/certificate/${session.id}?lang=${lang}`}
                        download="certificat-passation.png"
                      >
                        {t.certificateDownload}
                      </a>
                    </section>
                  )}

                  {/* Withdraw sits at the foot of the home tab: a quiet danger
                      affordance, not a CTA. Both the owner and the admin can
                      pull a session; the server enforces it either way. */}
                  {(isAdmin || session.email === email) && (
                    <section className="session-page__danger">
                      <button
                        type="button"
                        className="link-btn mono session-page__withdraw"
                        onClick={onWithdraw}
                        disabled={withdrawing}
                      >
                        {t.withdrawCta}
                      </button>
                      {withdrawError && (
                        <p
                          role="alert"
                          aria-live="assertive"
                          className="mono session-page__save-error"
                        >
                          {t.withdrawError}
                        </p>
                      )}
                    </section>
                  )}
                </div>
              )}

              {/* Intake: the original submission, read-only reference (the
                  visitor or admin can flip it to editable). */}
              {activeTab === 'session-intake' && (
                <div
                  role="tabpanel"
                  id="session-intake-panel"
                  aria-labelledby="session-intake-tab"
                  tabIndex={0}
                  className="session-frame__tabpanel"
                >
                  <section
                    id="session-intake"
                    className="surface intake__step session-frame__panel"
                  >
                    <header className="session-page__intake-head">
                      <h2>{t.intakeHeading}</h2>
                      <div className="session-page__intake-actions">
                        <span
                          role="status"
                          aria-live="polite"
                          className="mono session-page__saving"
                          hidden={!saving}
                        >
                          {saving ? t.saving : ''}
                        </span>
                        {saveError && !saving && (
                          <span
                            className="mono session-page__save-error"
                            role="alert"
                            aria-live="assertive"
                          >
                            {t.saveError}
                          </span>
                        )}
                        {canEditIntake && (
                          <button
                            type="button"
                            className="link-btn mono"
                            onClick={() => {
                              setEditing((v) => !v)
                              setSaveError(false)
                            }}
                            aria-pressed={editing}
                          >
                            {editing ? t.doneEditing : t.editIntake}
                          </button>
                        )}
                      </div>
                    </header>
                    {staleConflict && (
                      <p className="session-page__stale" role="alert" aria-live="assertive">
                        {t.staleConflict}
                      </p>
                    )}
                    {parsed ? (
                      <>
                        {editing && <p className="field__hint">{t.editHint}</p>}
                        <IntakeSummary
                          lang={lang}
                          account={parsed.account}
                          type={parsed.type}
                          values={parsed.formData}
                          submittedAt={parsed.submittedAt}
                          editable={editing}
                          editableType={editing}
                          forAdmin={isAdmin}
                          typeChangeConfirm={t.typeChangeWarn}
                          requiredEmptyConfirm={t.requiredEmptyConfirm}
                          onChange={onIntakeChange}
                        />
                        {parsed.voiceNapkin && (
                          <div className="surface session-voicenapkin">
                            <span className="mono session-voicenapkin__label">
                              🎙 {tMedia.thread.voiceLabel}
                            </span>
                            <p className="session-voicenapkin__text">
                              {parsed.voiceNapkin.transcript}
                            </p>
                          </div>
                        )}
                      </>
                    ) : intakePretty ? (
                      <pre className="mono session-page__intake">{intakePretty}</pre>
                    ) : (
                      <p>{t.noIntake}</p>
                    )}
                  </section>
                </div>
              )}

              {/* Suivi: the build advancements and the activity log, one story
                  (they used to be two tabs). */}
              {activeTab === 'session-builds' && (
                <div
                  role="tabpanel"
                  id="session-builds-panel"
                  aria-labelledby="session-builds-tab"
                  tabIndex={0}
                  className="session-frame__tabpanel"
                >
                  <div id="session-builds">
                    <SessionAdvancements
                      sessionId={session.id}
                      isAdmin={isAdmin}
                      lang={lang}
                      repoUrl="https://github.com/majeanson/marc-portal"
                      items={advancements}
                      loading={advancementsLoading}
                      loadError={advancementsError}
                      onCreated={onAdvCreated}
                      onPatched={onAdvPatched}
                      onDeleted={onAdvDeleted}
                    />
                  </div>

                  <section className="surface intake__step session-frame__panel">
                    <h2>{t.timelineHeading}</h2>
                    <ul className="session-timeline">
                      {timelineEntries.map((entry, i) => {
                        if (entry.kind === 'created') {
                          return (
                            <li key={`c-${entry.at}`} className="session-timeline__entry">
                              <span className="session-timeline__dot" aria-hidden="true" />
                              <div className="session-timeline__body">
                                <div className="mono session-timeline__when">
                                  {formatDateTime(entry.at, lang)}
                                </div>
                                <div>{t.timelineCreated(formatDateTime(entry.at, lang))}</div>
                              </div>
                            </li>
                          )
                        }
                        if (entry.kind === 'status') {
                          return (
                            <li key={`s-${entry.at}-${i}`} className="session-timeline__entry">
                              <span className="session-timeline__dot" aria-hidden="true" />
                              <div className="session-timeline__body">
                                <div className="mono session-timeline__when">
                                  {formatDateTime(entry.at, lang)}
                                </div>
                                <div>
                                  {t.timelineStatus(
                                    entry.from,
                                    entry.to,
                                    entry.by,
                                    formatDateTime(entry.at, lang),
                                  )}
                                </div>
                              </div>
                            </li>
                          )
                        }
                        // advancement
                        const row = entry.row
                        const linkHref =
                          row.build_url && row.build_url.length > 0
                            ? `${row.build_url}${row.iframe_path ?? ''}`
                            : null
                        return (
                          <li
                            key={`a-${row.id}`}
                            className="session-timeline__entry session-timeline__entry--advancement"
                          >
                            <span
                              className="session-timeline__dot session-timeline__dot--advancement"
                              aria-hidden="true"
                            />
                            <div className="session-timeline__body">
                              <div className="mono session-timeline__when">
                                {formatDateTime(entry.at, lang)}
                              </div>
                              <div>
                                <strong>{advT.timelineLabel}:</strong> {row.label}
                                {linkHref ? (
                                  <>
                                    {' · '}
                                    <a
                                      href={linkHref}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="mono"
                                    >
                                      {advT.openInNewTab}
                                      <span className="sr-only">{`, ${row.label}`}</span>
                                    </a>
                                  </>
                                ) : (
                                  <>
                                    {' · '}
                                    <span className="mono session-timeline__pending">
                                      {advT.pillPendingStamp}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                </div>
              )}

              {/* Conversation: the async thread. Often the second tab a
                  returning visitor reaches for. */}
              {activeTab === 'session-conversation' && (
                <div
                  role="tabpanel"
                  id="session-conversation-panel"
                  aria-labelledby="session-conversation-tab"
                  tabIndex={0}
                  className="session-frame__tabpanel"
                >
                  <section
                    id="session-conversation"
                    className="surface intake__step session-frame__panel"
                  >
                    <h2>{t.threadHeading}</h2>
                    {(parsed || threadItems.length > 0) && (
                      <ul className="thread">
                        {/* The submitted answers open the conversation, so the
                            client sees their request where the reply will
                            land instead of an empty thread. */}
                        {parsed && (
                          <li className="thread__msg thread__msg--visitor thread__msg--first">
                            <div className="thread__head mono">
                              {isAdmin ? t.firstMsgAdmin : t.firstMsg} ·{' '}
                              {formatDateTime(session.created_at, lang)}
                            </div>
                            <dl className="thread__answers">
                              {getSchemaForType(parsed.type).fields.map((field) => {
                                const v = parsed.formData[field.id]
                                if (!v) return null
                                const opt = field.options?.find((o) => o.value === v)
                                return (
                                  <div key={field.id}>
                                    <dt>{localized(field.label, lang)}</dt>
                                    <dd>{opt ? localized(opt.label, lang) : v}</dd>
                                  </div>
                                )
                              })}
                            </dl>
                          </li>
                        )}
                        {threadItems.map((item) => {
                          if (item.kind === 'message') {
                            const m = item.msg
                            const isMe =
                              (isAdmin && m.author === 'marc') ||
                              (!isAdmin && m.author === 'visitor')
                            const authorLabel = isMe
                              ? t.you
                              : m.author === 'marc'
                                ? t.marc
                                : t.visitor
                            return (
                              <li
                                key={`m-${m.id}`}
                                className={`thread__msg thread__msg--${m.author}${isMe ? ' thread__msg--mine' : ''}`}
                              >
                                <div className="thread__head mono">
                                  {authorLabel} · {formatDateTime(m.created_at, lang)}
                                </div>
                                {m.body && <div className="thread__body">{m.body}</div>}
                                {m.attachments && m.attachments.length > 0 && (
                                  <ul className="thread__attach-list">
                                    {m.attachments.map((a) => (
                                      <AttachmentTile
                                        key={a.id}
                                        att={a}
                                        sessionId={session.id}
                                        lang={lang}
                                        openLabel={t.attachOpen}
                                      />
                                    ))}
                                  </ul>
                                )}
                              </li>
                            )
                          }
                          // advancement bubble — visually distinct from messages so
                          // a build announcement reads as a *milestone*, not chat.
                          const row = item.row
                          const linkHref =
                            row.build_url && row.build_url.length > 0
                              ? `${row.build_url}${row.iframe_path ?? ''}`
                              : null
                          return (
                            <li key={`a-${row.id}`} className="thread__msg thread__msg--build">
                              <div className="thread__head mono">
                                {advT.timelineLabel} · {formatDateTime(row.date, lang)}
                              </div>
                              <div className="thread__build-label">{row.label}</div>
                              {row.body && <div className="thread__body">{row.body}</div>}
                              {linkHref ? (
                                <a
                                  className="thread__build-link mono"
                                  href={linkHref}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {advT.openInNewTab}
                                  <span className="sr-only">{`, ${row.label}`}</span>
                                </a>
                              ) : (
                                <span className="mono session-timeline__pending">
                                  {advT.pillPendingStamp}
                                </span>
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    )}
                    {threadItems.length === 0 && (
                      <p className="thread__empty">{isAdmin ? t.noneAdmin : t.none}</p>
                    )}

                    {isAdmin && (session.status === 'draft' || session.status === 'triage') && (
                      <div className="thread__quick" role="group" aria-label={t.quickHeading}>
                        <span className="mono thread__quick-label">{t.quickHeading}</span>
                        <div className="thread__quick-actions">
                          {(['yes', 'no', 'more'] as const).map((k) => (
                            <button
                              key={k}
                              type="button"
                              className="btn mono"
                              disabled={sending || changingStatus}
                              onClick={() => void onQuickReply(k)}
                            >
                              {k === 'yes' ? t.quickYes : k === 'no' ? t.quickNo : t.quickMore}
                            </button>
                          ))}
                        </div>
                        <p className="field__hint">{t.quickHint}</p>
                      </div>
                    )}

                    <form onSubmit={onSend} className="thread__form">
                      <textarea
                        ref={messageRef}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        aria-label={t.messageLabel}
                        placeholder={t.placeholder}
                        rows={3}
                        className="input field__input thread__input"
                      />
                      {pendingAttachments.length > 0 && (
                        <ul className="thread__attach-pending" aria-label={t.attachPendingLabel}>
                          {pendingAttachments.map((a) => {
                            const chipLabel =
                              a.kind === 'voice'
                                ? tMedia.compose.voiceChip
                                : a.kind === 'sketch'
                                  ? tMedia.compose.sketchChip
                                  : a.filename
                            return (
                              <li
                                key={a.id}
                                className={`thread__attach-chip thread__attach-chip--${a.kind}`}
                              >
                                <span className="mono thread__attach-name">{chipLabel}</span>
                                {a.kind === 'file' && (
                                  <span className="mono thread__attach-size">
                                    {formatFileSize(a.size)}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  className="link-btn mono thread__attach-remove"
                                  onClick={() => onRemoveAttachment(a)}
                                  aria-label={`${t.attachRemove} ${chipLabel}`}
                                >
                                  ×
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      )}

                      {composeMedia === 'voice' && (
                        <div className="thread__media-panel">
                          <VoiceRecorder
                            lang={lang}
                            consent={tMedia.compose.voiceConsent}
                            confirmLabel={tMedia.compose.voiceAttach}
                            busy={mediaBusy}
                            onRecorded={onVoiceRecorded}
                            onCancel={() => setComposeMedia('none')}
                          />
                        </div>
                      )}

                      {composeMedia === 'sketch' && (
                        <div className="thread__media-panel">
                          <p className="field__hint">{tMedia.compose.sketchHint}</p>
                          <Suspense
                            fallback={
                              <div className="napkin__canvas-wrap">
                                <div className="napkin__loading mono">
                                  {DICT[lang].napkin.loadingCanvas}
                                </div>
                              </div>
                            }
                          >
                            <SketchCanvas
                              loadingLabel={DICT[lang].napkin.loadingCanvas}
                              onApiReady={(api) => {
                                sketchApiRef.current = api
                              }}
                            />
                          </Suspense>
                          <div className="thread__media-panel-actions">
                            <button
                              type="button"
                              className="hero__cta"
                              disabled={mediaBusy}
                              onClick={onAttachSketch}
                            >
                              {mediaBusy ? tMedia.compose.processing : tMedia.compose.sketchAttach}
                            </button>
                            <button
                              type="button"
                              className="link-btn mono"
                              disabled={mediaBusy}
                              onClick={() => {
                                sketchApiRef.current = null
                                setComposeMedia('none')
                              }}
                            >
                              {tMedia.compose.sketchCancel}
                            </button>
                          </div>
                        </div>
                      )}

                      {sendError && (
                        <p
                          role="alert"
                          aria-live="assertive"
                          className="mono session-page__save-error"
                        >
                          {sendError}
                        </p>
                      )}

                      <div className="thread__form-actions">
                        <label className="link-btn mono thread__attach-trigger">
                          <input
                            type="file"
                            multiple
                            className="thread__attach-input"
                            disabled={
                              uploading ||
                              composeMedia !== 'none' ||
                              pendingAttachments.length >= MAX_FILES_PER_MESSAGE
                            }
                            onChange={(e) => {
                              void onAttach(e.target.files)
                              e.target.value = ''
                            }}
                          />
                          {uploading ? t.attaching : `+ ${t.attachLabel}`}
                        </label>
                        <button
                          type="button"
                          className="link-btn mono thread__media-trigger"
                          disabled={
                            composeMedia !== 'none' ||
                            pendingAttachments.length >= MAX_FILES_PER_MESSAGE
                          }
                          onClick={() => setComposeMedia('voice')}
                        >
                          {tMedia.compose.voiceTrigger}
                        </button>
                        <button
                          type="button"
                          className="link-btn mono thread__media-trigger"
                          disabled={
                            composeMedia !== 'none' ||
                            pendingAttachments.length >= MAX_FILES_PER_MESSAGE
                          }
                          onClick={() => setComposeMedia('sketch')}
                        >
                          {tMedia.compose.sketchTrigger}
                        </button>
                        <span className="field__hint thread__attach-max">{t.attachMax}</span>
                        {attachError && (
                          <span
                            role="alert"
                            aria-live="assertive"
                            className="mono session-page__save-error"
                          >
                            {attachError}
                          </span>
                        )}
                        <button
                          type="submit"
                          disabled={
                            sending ||
                            uploading ||
                            mediaBusy ||
                            (!draft.trim() && pendingAttachments.length === 0)
                          }
                          className="hero__cta"
                        >
                          {sending ? t.sending : t.send}
                        </button>
                      </div>
                    </form>
                  </section>
                </div>
              )}

              {/* Paiement: project payment and the custodian / All-yours
                  handoff decision. PaymentActions sections both internally
                  (#session-paiement + #session-livraison) — two old tabs, now
                  one money surface. Present only for active/shipped. */}
              {activeTab === 'session-paiement' && (
                <div
                  role="tabpanel"
                  id="session-paiement-panel"
                  aria-labelledby="session-paiement-tab"
                  tabIndex={0}
                  className="session-frame__tabpanel"
                >
                  <PaymentActions session={session} lang={lang} />
                </div>
              )}

              {/* Opérateur: admin-only console. The tier/pricing knobs, the
                  showcase publisher, and the private operator notes — kept off
                  the visitor-facing tabs so neither view reads as a cockpit. */}
              {activeTab === 'session-operateur' && isAdmin && (
                <div
                  role="tabpanel"
                  id="session-operateur-panel"
                  aria-labelledby="session-operateur-tab"
                  tabIndex={0}
                  className="session-frame__tabpanel"
                >
                  <section className="surface intake__step session-frame__panel">
                    <h2>{t.operatorPricingHeading}</h2>
                    {saveError && (
                      <p
                        className="mono session-page__save-error"
                        role="alert"
                        aria-live="assertive"
                      >
                        {t.saveError}
                      </p>
                    )}
                    <SessionTierStrip
                      lang={lang}
                      tier={session.tier}
                      onPick={onTierChange}
                      busy={changingTier}
                    />
                    <p className="field__hint session-frame__strip-hint">{t.tierHint}</p>

                    {session.tier === 4 && (
                      <Tier4AmountInput
                        // key resets local draft when the persisted value changes
                        // (post-save, post-409 reload). Avoids an effect+setState
                        // pattern the lint rule rejects.
                        key={String(session.tier4_amount_cents ?? '')}
                        copy={t}
                        cents={session.tier4_amount_cents}
                        onSave={onTier4AmountChange}
                      />
                    )}

                    {session.tier === 3 && (
                      <Tier3SplitInput
                        copy={t}
                        split={session.tier3_split}
                        onSave={onTier3SplitChange}
                      />
                    )}

                    {/* Community pricing — only meaningful once a build tier is
                        set. The `frozen` prop pre-locks the toggle when a build
                        leg is paid so the admin sees the locked state on render,
                        not after a failed click; the server's atomic guard stays
                        the source of truth. */}
                    {session.tier != null && session.tier > 0 && (
                      <CommunityDiscountToggle
                        copy={t}
                        on={Boolean(session.community_discount)}
                        frozen={(summary?.build?.paidCount ?? 0) > 0}
                        onSave={onCommunityDiscountChange}
                      />
                    )}
                  </section>

                  <SessionShowcase
                    session={session}
                    lang={lang}
                    onPatched={(next) => setSession(next)}
                  />

                  <OperatorNotesPanel sessionId={session.id} lang={lang} />
                </div>
              )}
            </div>
          </article>
        </main>
        <Footer lang={lang} />
      </div>
    </SessionTabsContext.Provider>
  )
}
