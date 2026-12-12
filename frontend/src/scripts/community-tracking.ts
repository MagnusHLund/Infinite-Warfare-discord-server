const guildId = '1045687794477056060';
const apiBase = 'https://discord.lundbot69.com/api/traffic';

void fetch(apiBase + '/visit', {
  method: 'POST',
  mode: 'cors',
  credentials: 'omit',
  keepalive: true,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ guildId }),
}).catch(() => undefined);

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const inviteLink = target.closest<HTMLAnchorElement>('a[data-track-invite]');
  if (!inviteLink) return;

  void fetch(apiBase + '/invite-click', {
    method: 'POST',
    mode: 'cors',
    credentials: 'omit',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guildId }),
  }).catch(() => undefined);
});
