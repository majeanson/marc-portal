# Voice and copy rules

How marc.portal sounds, and the checks that keep AI-sounding text off the site.
Most of the text here is drafted with Claude; visitors notice the tells (em
dashes, "not X, it's Y", "seamless", "au cœur de") within a sentence, and this
site sells one person's work. Read this before writing or changing any text a
visitor, client or email recipient will see.

## The voice

- **French first, Québécois register.** Write the French, then the English,
  and rewrite rather than translate. "Tu" everywhere except the legal pages
  (`/confidentialite`, `/pia`). CLAUDE.md "House voice: copy" has the
  register in detail (what to lean into, what to drop, French punctuation
  spacing with `frPunct()`).
- **One person talking.** First person, plain words, short sentences. Marc
  says what he does, what it costs, and what happens next.
- **Concrete over impressive.** Prices, days, steps, names of the tools. No
  claims a reader can't check.
- **Promises stated as facts.** Say what happens ("your site keeps running"),
  not what won't ("no lock-in, no leverage play"), and don't tell the reader
  how to feel about it.

## Where text lives

All visitor-facing text is in `src/i18n.ts`, in the `FR` and `EN` objects
(`typeof FR` keeps the two in step). Components read it with `DICT[lang]`.
Don't put text in components, `COPY` objects or `lang === 'fr' ? … : …`
ternaries: the copy lint only reads `i18n.ts`, so text anywhere else goes
unchecked. (Migration of the older pages is in progress; see "Status".)

## The copy lint

`npm run lint:copy` runs [Vale](https://vale.sh) over every string in
`src/i18n.ts` and reports the key and line of each problem. CI runs it in
`check.yml`.

- **Install Vale 3.28.1** (same version as CI): `winget install --id
  errata-ai.Vale --version 3.28.1 --exact` then `winget pin add --id
  errata-ai.Vale --version 3.28.1`. On macOS/Linux, the release tarball from
  GitHub. Or point `VALE_BIN` at any Vale binary.
- **Levels:** errors and warnings fail; suggestions are printed and never fail
  (they're for a human to judge: "really" in "Is the price really that price?"
  is how people talk).
- `node scripts/copy-lint.mjs --only handoff,hero` checks some keys only;
  `--json` for tooling.

### What it flags

| Rule | Level | Example | Instead |
|---|---|---|---|
| `Portal.Dash` (both languages) | error | `Resend — account access transferred` | `Resend: account access transferred`. Ranges like `1–4` pass. |
| `PortalEN.Banned` | error | `no leverage play` | Say the plain thing: `your site keeps running` |
| `PortalEN.Filler` | warning | `when it comes to pricing` | `Pricing:` or start with the point |
| `PortalEN.Setup` | warning | `Forget raw files and jargon: here is…` | `Here is…` |
| `PortalEN.Puffery`, `IngTail` | warning | `…, highlighting our commitment` | What actually happens |
| `AiTells.*` (vendored, EN) | mostly suggestion | `Concrete prices, never "request a quote."` | `Prices are listed up front` |
| `PortalFR.Tics` | warning | `au cœur de`, `véritable`, `incontournable` | Dis la chose simplement |
| `PortalFR.OQLF` | warning | `checklist`, `bug`, `meetings`, `side-gig` | `liste de vérification`, `bogue`, `réunions`, `projet parallèle` |
| `PortalFR.Contraste`, `Adverbes` | suggestion | `pas de coupure, pas de chantage` | Ce qui se passe vraiment |

The rules are in `.vale/styles/`. `AiTells` is vendored from
[vale-ai-tells](https://github.com/krishnasunkam/vale-ai-tells) (MIT); its
README there lists what was kept and why. Change a rule in its own commit,
with the example that prompted it.

### What it can't catch

A lint matches patterns. It passed "That's what keeps our evenings ours, both
sides of the screen" (a mic-drop ending) and "Neither traps you" (raising a
fear to dismiss it). After a lint pass, read new text once for:

- endings that tell the reader what to conclude ("…makes this mode honest");
- contrasts with an imaginary objection ("Forget X:", "Not a Y");
- three abstract nouns in a row, symmetrical sentence pairs, stacked fragments.

## Conventions

- **Page titles** are the page's name only: `Comment ça finit`, not
  `Comment ça finit — Marc`. Home is `№ 01 · Marc, dev québécois`.
- **Separator** in labels and titles: `·` (`Tier 0 · Free`).
- **Every English revision gets a French one** that follows the same rules,
  and the other way round. If the French can't follow without changing the
  meaning, ask Marc rather than guess.

## Status

- Done: Home, Handoff, page titles site-wide (dry run, 2026-12-06).
- Next, one PR per batch: public pages → client portal (me, intake, session)
  → admin → emails (`functions/_lib/email.ts`). When the last batch lands,
  remove `continue-on-error` from the copy-lint step in `check.yml`.
