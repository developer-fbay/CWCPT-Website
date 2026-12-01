// Testing tools turned on from the address, for this tab only: ?<name> turns one on, so it stays on while you
// click around and reload; ?<name>=off turns it off. Visitors never see them (they only run on the dev server).
//   ?folds   the screen guides (components/dev/FoldGuides.vue)
//   ?settle  sections settle into view after a scroll (plugins/section-settle.client.ts)
export function devFlagWanted(name: string): boolean {
  const key = `cwcpt-${name}`
  const q = new URLSearchParams(location.search).get(name)
  try {
    if (q === 'off') sessionStorage.removeItem(key)
    else if (q !== null) sessionStorage.setItem(key, '1')
    return sessionStorage.getItem(key) === '1'
  } catch {
    return q !== null && q !== 'off'
  }
}

export const foldsWanted = () => devFlagWanted('folds')

/**
 * The tour popup with a dummy calendar (components/ui/CalendlyPreview.vue), to see it before the Calendly link is set
 * (data/tour.ts). On by default on the local dev server (?tourpreview=off turns it off for the tab); on the live site
 * only for a tab opened with ?tourpreview, so visitors keep getting the contact form until Calendly is ready.
 */
export function tourPreviewWanted(): boolean {
  const key = 'cwcpt-tourpreview'
  const q = new URLSearchParams(location.search).get('tourpreview')
  try {
    if (q === 'off') sessionStorage.setItem(key, 'off')
    else if (q !== null) sessionStorage.setItem(key, 'on')
    const v = sessionStorage.getItem(key)
    return v ? v === 'on' : import.meta.dev
  } catch {
    return q !== null ? q !== 'off' : import.meta.dev
  }
}
