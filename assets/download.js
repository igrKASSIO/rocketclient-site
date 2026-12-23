// ===== downloads: pega a versão mais nova publicada e escolhe o arquivo do sistema da pessoa =====
(() => {
  const REPO = 'igrKASSIO/rocketclient-site';
  const ua = navigator.userAgent;
  const os = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ? 'mobile' : /Windows/i.test(ua) ? 'win' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : /Mac/i.test(ua) ? 'mac' : 'win';
  window.ROCKET_OS = os;
  const $ = (id) => document.getElementById(id);
  const main = $('dlMain'), label = $('dlLabel'), sub = $('dlSub'), meta = $('dlMeta'), icon = $('dlIcon');
  const ICON = {
    linux: '<path d="M12 3c-2 0-3 1.8-3 4 0 1.5.5 2.5-.5 4S5 14.5 5 17c0 2 1.5 3 3 3h8c1.5 0 3-1 3-3 0-2.5-2.5-4.5-3.5-6s-.5-2.5-.5-4c0-2.2-1-4-3-4z" fill="none" stroke="#fff" stroke-width="2"/>',
    mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.2" fill="none" stroke="#fff" stroke-width="2"/><path d="M11 18.5h2" stroke="#fff" stroke-width="2"/>',
  };
  if (main && !main.dataset.force) {
    if (os === 'linux') { label.textContent = 'Baixar para Linux'; icon.innerHTML = ICON.linux; }
    if (os === 'mac') meta.innerHTML = 'O Rocket Client ainda não tem versão para Mac. Disponível para Windows, Linux e celular.';
    if (os === 'mobile') {
      label.textContent = 'Baixar para celular'; icon.innerHTML = ICON.mobile;
      meta.innerHTML = 'Para PojavLauncher e Zalith Launcher. <a href="pojav.html">Veja o passo a passo</a>.';
    }
  }
  document.querySelectorAll('[data-dl]').forEach((a) => a.addEventListener('click', (e) => {
    if (main && main.dataset.ready) { e.preventDefault(); location.href = main.href; }
  }));

  const mb = (n) => (n / 1048576).toFixed(0) + ' MB';
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rel) => {
      const find = (re) => (rel.assets || []).find((a) => re.test(a.name));
      const assets = { win: find(/-win\.exe$/i), appimage: find(/\.AppImage$/i), deb: find(/\.deb$/i), jar: find(/^rocketclient-[\d.]+\.jar$/i) };
      const version = String(rel.tag_name || '').replace(/^v/, '');
      const date = rel.published_at ? new Date(rel.published_at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
      document.querySelectorAll('[data-version]').forEach((el) => el.textContent = version);
      if (main) {
        const pick = main.dataset.force ? assets[main.dataset.force] : os === 'linux' ? assets.appimage : os === 'mobile' ? assets.jar : assets.win;
        if (pick) { main.href = pick.browser_download_url; main.dataset.ready = '1'; sub.textContent = `Versão ${version} · ${mb(pick.size)}`; }
        if (!main.dataset.force && (os === 'win' || os === 'linux')) meta.innerHTML = `Versão ${version}${date ? ', publicada em ' + date : ''}. Requer uma conta original do Minecraft: Java Edition.`;
      }
      const ri = $('relInfo'); if (ri) ri.textContent = `Versão ${version}${date ? ' · ' + date : ''}`;
      document.querySelectorAll('[data-asset]').forEach((card) => {
        const a = assets[card.dataset.asset]; if (!a) return;
        card.href = a.browser_download_url;
        const s = card.querySelector('.size'); if (s) s.textContent = '· ' + mb(a.size);
      });
    })
    .catch(() => { /* sem API: os botões levam para a página de downloads do GitHub */ });
})();
