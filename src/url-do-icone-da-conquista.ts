export function urlDoIconeDaConquista(arquivo: string | null, idAplicativo: number): string | null {
  if (!arquivo) return null;
  if (/^[a-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(arquivo)) {
    return `https://shared.fastly.steamstatic.com/community_assets/images/apps/${idAplicativo}/${arquivo}`;
  }
  try {
    const url = new URL(arquivo);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const exophase = url.hostname === 'm.exophase.com' && /^\/(steam|psn)\/awards\//.test(url.pathname);
    const steam = ['shared.fastly.steamstatic.com', 'shared.akamai.steamstatic.com'].includes(url.hostname)
      && url.pathname.startsWith(`/community_assets/images/apps/${idAplicativo}/`);
    return exophase || steam ? arquivo : null;
  } catch {
    return null;
  }
}
