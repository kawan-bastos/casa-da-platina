export const raizDasMidiasOficiais = 'https://kawan-bastos.github.io/casa-da-platina/midias/';

export function ehMidiaDeGuiaOficial(valor: unknown): valor is string {
  if (typeof valor !== 'string') return false;
  try {
    const url = new URL(valor);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    const pages = valor.startsWith(raizDasMidiasOficiais) && url.href.startsWith(raizDasMidiasOficiais);
    const steam = url.hostname === 'shared.fastly.steamstatic.com'
      && /^\/(?:store_item_assets\/steam\/apps|community_assets\/images\/apps)\/\d+\//.test(url.pathname);
    const exophase = url.hostname === 'm.exophase.com' && /^\/(?:steam|psn)\/awards\//.test(url.pathname);
    return (pages || steam || exophase) && /\.(?:avif|webp|jpe?g|png)$/i.test(url.pathname);
  } catch { return false; }
}
