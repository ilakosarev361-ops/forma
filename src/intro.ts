export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function seenIntro() {
  try {
    return !!sessionStorage.getItem('forma-seen')
  } catch {
    return false
  }
}
export function remember() {
  try {
    sessionStorage.setItem('forma-seen', '1')
  } catch {
    /* Storage may be disabled. */
  }
}
export const play = !seenIntro() && !reduced.matches && !location.hash
