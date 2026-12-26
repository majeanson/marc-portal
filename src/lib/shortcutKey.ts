/**
 * The modifier to print in a keyboard hint: ⌘ on Apple platforms, Ctrl
 * everywhere else. Display only: the handlers accept both, so a wrong guess
 * mislabels a key and never disables one.
 *
 * userAgentData comes first because `navigator.platform` is deprecated, but
 * Safari and Firefox only have the latter. No navigator (a non-browser
 * runtime) reads as "not Apple".
 */

interface PlatformSource {
  platform?: string
  userAgentData?: { platform?: string }
}

export function shortcutKey(
  nav: PlatformSource | undefined = typeof navigator === 'undefined' ? undefined : navigator,
): '⌘' | 'Ctrl' {
  const platform = nav?.userAgentData?.platform || nav?.platform || ''
  return /mac|iphone|ipad|ipod|ios/i.test(platform) ? '⌘' : 'Ctrl'
}
