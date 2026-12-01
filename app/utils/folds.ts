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
