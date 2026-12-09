// Which @emnapi/* lockfile entries this lockfile really needs, shared by
// check-lockfile.mjs (the pre-push gate) and fix-lockfile.mjs (the repair).
//
// The failure being guarded: `npm install` on Windows prunes the Linux-only
// @emnapi entries but keeps the packages that depend on them, and `npm ci` on
// CI's Linux runner then refuses the lockfile (EUSAGE). So the rule is "every
// @emnapi package some entry depends on has an entry", not a fixed list: the
// fixed list (core + runtime) outlived the dependency. Dependabot's #74
// (2026-12-07, generated on Linux) dropped @emnapi/core because nothing uses
// it any more; CI and deploy stayed green, but the gate refused every push
// after that, including DevHub's, which couldn't land anything for two days.

const DEP_FIELDS = ['dependencies', 'optionalDependencies']

// npm's lookup from `from` (a lockfile key like node_modules/a/node_modules/b):
// its own node_modules first, then each parent's, then the root.
function resolves(packages, from, name) {
  let base = from
  for (;;) {
    if (packages[`${base ? `${base}/` : ''}node_modules/${name}`]) return true
    if (!base) return false
    const i = base.lastIndexOf('/node_modules/')
    base = i === -1 ? '' : base.slice(0, i)
  }
}

// [{ from, name }] for each @emnapi dependency with no entry it resolves to.
// Only what other packages ask for: a Windows prune drops every @emnapi entry
// at once, and an @emnapi entry's own deps may dangle harmlessly (the old
// fix script copied in a stale @emnapi/core whose @emnapi/wasi-threads was
// never there, and npm ci on Linux accepted it).
export function missingEmnapi(lock) {
  const packages = lock?.packages ?? {}
  const missing = []
  for (const [from, entry] of Object.entries(packages)) {
    if (/(^|\/)node_modules\/@emnapi\/[^/]+$/.test(from)) continue
    for (const field of DEP_FIELDS) {
      for (const name of Object.keys(entry?.[field] ?? {})) {
        if (name.startsWith('@emnapi/') && !resolves(packages, from, name))
          missing.push({ from, name })
      }
    }
  }
  return missing
}
