const guildId = '1045687794477056060'
const apiBase = 'https://discord.lundbot69.com/api/traffic'
const visitStorageKey = `community-visit:${guildId}`

let shouldRecordVisit = true
try {
  shouldRecordVisit = localStorage.getItem(visitStorageKey) === null
  if (shouldRecordVisit) {
    localStorage.setItem(visitStorageKey, 'pending')
  }
} catch {
  // Storage may be unavailable; still record the visit for this page load.
}

if (shouldRecordVisit) {
  void fetch(apiBase + '/visit', {
    method: 'POST',
    mode: 'cors',
    credentials: 'omit',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guildId }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Visit endpoint returned ${response.status}`)
      }

      try {
        localStorage.setItem(visitStorageKey, 'tracked')
      } catch {
        // The visit was recorded; storage may remain unavailable.
      }
    })
    .catch((error: unknown) => {
      try {
        localStorage.removeItem(visitStorageKey)
      } catch {
        // Storage may be unavailable.
      }
      console.warn('Unable to record community visit.', error)
    })
}

document.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof Element)) return

  const inviteLink = target.closest<HTMLAnchorElement>('a[data-track-invite]')
  if (!inviteLink) return

  void fetch(apiBase + '/invite-click', {
    method: 'POST',
    mode: 'cors',
    credentials: 'omit',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guildId }),
  }).catch(() => undefined)
})
