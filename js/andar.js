// LOJA EM PRIMEIRA PESSOA (experimento).
// Ambiente imaginado com os materiais do quiosque real (madeira ripada, nicho iluminado).
// As peças nas prateleiras são as fotos reais do catálogo. Só é baixado quando a pessoa entra.
import * as T from '../vendor/three.module.min.js';

const CREME = '#f4ecdc';
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

function texMadeira() {
  const [c, x] = tela(256, 64);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#6f4d30' : '#7b5738'; x.fillRect(i * 16, 0, 13, 64); x.fillStyle = '#3f2815'; x.fillRect(i * 16 + 13, 0, 3, 64); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function texPiso() {
  const [c, x] = tela(256, 256); x.fillStyle = '#d9cdb8'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { x.fillStyle = ['#c4b69c', '#e8dfcf', '#b3a48a', '#f1eadc'][i % 4]; x.fillRect((i * 97) % 256, (i * 57 + (i * i) % 31) % 256, 2 + (i % 3), 2 + (i % 2)); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 5); return t;
}
function texParede() {
  const [c, x] = tela(8, 256); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#3a2f25'); g.addColorStop(0.5, '#2a221b'); g.addColorStop(1, '#17120e'); x.fillStyle = g; x.fillRect(0, 0, 8, 256); return tex(c);
}
function texNicho() {
  const [c, x] = tela(8, 128); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff3d0'); g.addColorStop(0.42, CREME); g.addColorStop(1, CREME); x.fillStyle = g; x.fillRect(0, 0, 8, 128); return tex(c);
}
function texTexto(txt, { w = 512, h = 128, fonte = '400 92px Anton, sans-serif', cor = '#fff6e4', fundo = null, brilho = false } = {}) {
  const [c, x] = tela(w, h); if (fundo) { x.fillStyle = fundo; x.fillRect(0, 0, w, h); }
  x.font = fonte; x.textBaseline = 'middle'; x.fillStyle = cor; if (brilho) { x.shadowColor = 'rgba(255,210,122,.7)'; x.shadowBlur = 18; }
  x.fillText(txt, 8, h / 2 + 4, w - 16); return tex(c);
}
function texEtiqueta(it) {
  const [c, x] = tela(384, 96); x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 384, 96); x.fillStyle = '#231a12'; x.textBaseline = 'middle';
  x.font = '600 26px Inter, sans-serif'; let n = it.nome; while (x.measureText(n).width > 360 && n.length > 6) n = n.slice(0, -2); if (n !== it.nome) n = n.trimEnd() + '…';
  x.fillText(n, 12, 32); x.font = '500 24px Inter, sans-serif'; x.fillStyle = '#5c4a38'; x.fillText(it.preco, 12, 68); return tex(c);
}
// a foto real, recortada: o fundo de estúdio (branco ou cinza) sai e fica só o óculos na prateleira
function texFoto(it, pronto) {
  const [c, x] = tela(512, 256); const t = tex(c);
  const im = new Image(); im.decoding = 'async';
  im.onload = () => {
    const W = im.naturalWidth, H = im.naturalHeight; x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256); // foto que já vem sem fundo ganha o mesmo branco das outras antes do recorte
    if (it.v === 'kit') { const alto = H / W > 0.8, sw = W / 2.35, sh = sw / 2; x.drawImage(im, (alto ? 0.515 : 0.5) * W - sw / 2, (alto ? 0.79 : 0.822) * H - sh / 2, sw, sh, 0, 0, 512, 256); }
    else if (it.v === 'frente') { const sh = W / 2; x.drawImage(im, 0, (H - sh) / 2, W, sh, 0, 0, 512, 256); }
    else { x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256); const e = Math.min(512 / W, 256 / H), w = W * e, h = H * e; x.drawImage(im, (512 - w) / 2, (256 - h) / 2, w, h); }
    try {
      const d = x.getImageData(0, 0, 512, 256), p = d.data, f = [0, 0, 0];
      // cor do fundo: mediana das bordas de cima e de baixo (o óculos nunca encosta nelas)
      const am = [[], [], []]; for (let n = 0; n < 32; n++) for (const lin of [1, 254]) { const i = (lin * 512 + 8 + n * 16) * 4; am[0].push(p[i]); am[1].push(p[i + 1]); am[2].push(p[i + 2]); }
      for (let k = 0; k < 3; k++) { am[k].sort((u, v) => u - v); f[k] = am[k][32]; }
      for (let i = 0; i < p.length; i += 4) {
        const dist = Math.max(Math.abs(p[i] - f[0]), Math.abs(p[i + 1] - f[1]), Math.abs(p[i + 2] - f[2]));
        let a = (dist - 12) / 34; a = a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a);
        if (a > 0 && a < 1) for (let k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, (p[i + k] - f[k] * (1 - a)) / a)); // tira o halo do fundo na borda
        p[i + 3] = Math.round(a * 255);
      }
      x.putImageData(d, 0, 0);
    } catch { /* sem leitura de pixels: fica a foto com o fundo */ }
    t.needsUpdate = true; pronto();
  };
  im.src = it.foto; return t;
}
function texSombra() {
  const [c, x] = tela(128, 32); const g = x.createRadialGradient(64, 16, 0, 64, 16, 64); g.addColorStop(0, 'rgba(60,40,20,.5)'); g.addColorStop(0.6, 'rgba(60,40,20,.14)'); g.addColorStop(1, 'rgba(60,40,20,0)');
  x.setTransform(1, 0, 0, 0.25, 0, 12); x.fillStyle = g; x.beginPath(); x.arc(64, 16, 64, 0, 7); x.fill(); return tex(c);
}

export function abrir({ expositores, aoPegar, anima = true }) {
  if (document.querySelector('.kq-andar')) return;
  const el = document.createElement('div'); el.className = 'kq-andar'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Loja em primeira pessoa');
  el.innerHTML = `<canvas tabindex="0" aria-label="Loja em três dimensões. Arraste para olhar em volta, use as setas ou W A S D para andar e toque numa armação para pegá-la. A mesma seleção está nas prateleiras da página, sem 3D."></canvas>
    <div class="kq-an-topo"><button type="button" class="kq-an-sair">← Sair da loja</button><p>Ambiente imaginado · não é a planta do quiosque<br>Óculos Ozi: modelo 3D ilustrativo</p></div>
    <p class="kq-an-dica">Arraste para olhar · alavanca ou setas para andar · toque numa armação</p>
    <div class="kq-an-alavanca" aria-hidden="true"><i></i></div>
    <div class="kq-an-ir"><span>Ir até</span>${expositores.map((ex, i) => `<button type="button" data-ir="${i}">${ex.nome}</button>`).join('')}</div>`;
  document.body.append(el); document.documentElement.classList.add('andando');
  const canvas = el.querySelector('canvas');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // se o aparelho não tiver WebGL, estoura aqui e quem chamou avisa
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(max-width:760px)').matches ? 1.5 : 2));
  const cena = new T.Scene(); cena.background = new T.Color('#14110e'); cena.fog = new T.Fog('#14110e', 7, 15);
  const cam = new T.PerspectiveCamera(62, 1, 0.05, 40); cam.rotation.order = 'YXZ';
  let suja = true; const sujar = () => { suja = true; };
  const B = (o) => new T.MeshBasicMaterial(o), descartar = [];
  const malha = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); descartar.push(geo, mat); if (mat.map) descartar.push(mat.map); return m; };

  /* ---------- a sala ---------- */
  const L = 4.2, madeira = texMadeira(), parede = texParede(), nicho = texNicho();
  const chao = malha(new T.PlaneGeometry(L * 2, L * 2), B({ map: texPiso() })); chao.rotation.x = -Math.PI / 2; cena.add(chao);
  const teto = malha(new T.PlaneGeometry(L * 2, L * 2), B({ color: '#0f0c09' }), 0, 3, 0); teto.rotation.x = Math.PI / 2; cena.add(teto);
  [[0, -L, 0], [0, L, Math.PI], [-L, 0, Math.PI / 2], [L, 0, -Math.PI / 2]].forEach(([x, z, r]) => { const p = malha(new T.PlaneGeometry(L * 2, 3), B({ map: parede }), x, 1.5, z); p.rotation.y = r; cena.add(p); });
  for (const z of [-2.2, 0, 2.2]) { const f = malha(new T.PlaneGeometry(5.6, 0.14), B({ color: '#ffe9b8' }), 0, 2.99, z); f.rotation.x = Math.PI / 2; cena.add(f); } // rasgos de luz
  // o balcão do meio lembra o quiosque real: ripado, letreiro e tampo de vidro
  const ilha = new T.Group(); const mIlha = madeira.clone(); mIlha.repeat.set(3, 1); mIlha.needsUpdate = true;
  ilha.add(malha(new T.BoxGeometry(2.4, 0.96, 0.9), B({ map: mIlha }), 0, 0.48, 0));
  ilha.add(malha(new T.BoxGeometry(2.46, 0.04, 0.96), B({ color: '#eef3f1', transparent: true, opacity: 0.82 }), 0, 0.98, 0));
  const letra = malha(new T.PlaneGeometry(1.5, 0.375), B({ map: texTexto('VISIONARI', { cor: '#1a130c', fonte: '400 104px Anton, sans-serif' }), transparent: true }), 0, 0.5, 0.455); ilha.add(letra);
  cena.add(ilha);

  /* ---------- estantes a partir do planograma ---------- */
  const pegaveis = [], comVolume = [], PASSO = 0.36;
  const gSombra = new T.PlaneGeometry(0.3, 0.11), mSombra = B({ map: texSombra(), transparent: true, depthWrite: false }); descartar.push(gSombra, mSombra, mSombra.map);
  const lugares = [{ x: 0, z: -L + 0.06, r: 0 }, { x: -L + 0.06, z: 0, r: Math.PI / 2 }, { x: L - 0.06, z: 0, r: -Math.PI / 2 }, { x: 0, z: L - 0.06, r: Math.PI }];
  const ordem = expositores.map((ex, i) => ({ ex, i }));
  const paradas = [];
  ordem.forEach(({ ex, i }, k) => {
    const lg = lugares[k % lugares.length], g = new T.Group(); g.position.set(lg.x, 0, lg.z); g.rotation.y = lg.r; cena.add(g);
    const linhas = ex.prateleiras.slice(0, 4), maior = Math.max(...linhas.map((p) => Math.min(p.itens.length, 9)));
    const larg = Math.max(maior * PASSO + 0.3, 2.2), y0 = linhas.length >= 3 ? 1.84 : 1.62, mM = madeira.clone(); mM.repeat.set(larg * 1.6, 1); mM.needsUpdate = true;
    g.add(malha(new T.BoxGeometry(larg + 0.36, 2.62, 0.08), B({ map: mM }), 0, 1.31, 0));
    g.add(malha(new T.PlaneGeometry(1.6, 0.4), B({ map: texTexto(ex.nome.toUpperCase(), { brilho: true }), transparent: true }), -larg / 2 + 0.86, 2.36, 0.05));
    linhas.forEach((pr, j) => {
      const y = y0 - j * 0.44, itens = pr.itens.slice(0, 9);
      g.add(malha(new T.PlaneGeometry(larg, 0.4), B({ map: nicho }), 0, y + 0.08, 0.045));
      g.add(malha(new T.PlaneGeometry(larg * 0.94, 0.014), B({ color: '#fffbe6' }), 0, y + 0.272, 0.05));
      g.add(malha(new T.BoxGeometry(larg, 0.022, 0.17), B({ color: '#fffdf6' }), 0, y - 0.101, 0.125));
      g.add(malha(new T.PlaneGeometry(0.9, 0.06), B({ map: texTexto(pr.titulo.toUpperCase(), { w: 480, h: 32, fonte: '600 22px Inter, sans-serif', cor: '#5c4a38' }), transparent: true }), -larg / 2 + 0.5, y + 0.185, 0.052));
      itens.forEach((it, n) => {
        const x = (n - (itens.length - 1) / 2) * PASSO;
        const f = malha(new T.PlaneGeometry(0.31, 0.155), B({ map: texFoto(it, sujar), transparent: true, alphaTest: 0.03 }), x, y - 0.014, 0.13); f.rotation.x = -0.08; f.userData.id = it.id;
        const sb = new T.Mesh(gSombra, mSombra); sb.rotation.x = -Math.PI / 2; sb.position.set(x, y - 0.0885, 0.14); sb.renderOrder = -1; g.add(sb);
        const e = malha(new T.PlaneGeometry(0.3, 0.075), B({ map: texEtiqueta(it) }), x, y - 0.152, 0.213); e.userData.id = it.id; e.userData.foto = f;
        f.userData.foto = f; g.add(f, e); pegaveis.push(f, e);
        if (it.modelo) comVolume.push({ it, g, f, e, x, y });
      });
    });
    const s = Math.sin(lg.r), c = Math.cos(lg.r); paradas[i] = { x: lg.x + s * 2.05, z: lg.z + c * 2.05, yaw: lg.r };
  });

  /* ---------- óculos com volume (linha da casa) ----------
     O modelo é o mesmo da página da peça: ilustrativo, feito em código a partir do desenho e da cor.
     Entra aos poucos, depois que a sala já está na tela; até lá fica a foto. */
  let m3d = null, vivo = true;
  if (comVolume.length) import('./oculos3d.js').then((m) => {
    if (!vivo) return; m3d = m; cena.environment = m.ambiente(renderer); m.luzes(cena); sujar();
    const alvo = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), gAlvo = new T.PlaneGeometry(0.33, 0.2), caixa = new T.Box3(), tam = new T.Vector3();
    descartar.push(alvo, gAlvo);
    const fila = [...comVolume];
    const proximo = () => {
      if (!vivo) return; const lote = fila.splice(0, 3); if (!lote.length) return;
      for (const { it, g, f, e, x, y } of lote) {
        const o = m.criarOculos(it.modelo);
        // na prateleira o óculos fica com as hastes fechadas; as pecinhas de metal saem (não se veem daqui e pesam)
        const fora = []; o.traverse((c) => { if (c.isMesh && c.material.metalness === 1) fora.push(c); if (c.isMesh && c.material.blending === T.CustomBlending && !c.material.userData.loja) { c.material.userData.loja = true; c.material.envMapIntensity *= 0.3; } if (c.name === 'haste') c.rotation.y = c.position.x > 0 ? 1.5 : -1.43; });
        fora.forEach((c) => c.parent.remove(c));
        caixa.setFromObject(o); caixa.getSize(tam); const k = 0.275 / tam.x; o.scale.setScalar(k); o.rotation.x = -0.1;
        o.position.set(0, 0, 0); o.updateMatrixWorld(true); caixa.setFromObject(o);
        o.position.set(x - (caixa.min.x + caixa.max.x) / 2, (y - 0.09) - caixa.min.y, 0.135 - (caixa.min.z + caixa.max.z) / 2);
        o.userData.base = k; o.userData.id = it.id;
        const a = new T.Mesh(gAlvo, alvo); a.position.set(x, y, 0.2); a.userData.id = it.id; a.userData.foto = o; e.userData.foto = o;
        g.remove(f); const i = pegaveis.indexOf(f); if (i >= 0) pegaveis.splice(i, 1); g.add(o, a); pegaveis.push(a); volumes.push(o);
      }
      sujar(); setTimeout(proximo, 30);
    };
    proximo();
  }).catch(() => { /* sem o módulo 3D ficam as fotos */ });
  const volumes = [];

  /* ---------- andar e olhar ---------- */
  const eu = { x: 0, z: 3.3, yaw: 0, pitch: -0.04 }, teclas = new Set(), alav = { x: 0, y: 0 }; let voo = null;
  const limitar = () => {
    eu.x = Math.max(-L + 0.9, Math.min(L - 0.9, eu.x)); eu.z = Math.max(-L + 0.9, Math.min(L - 0.5, eu.z));
    const ax = 1.2 + 0.42, az = 0.45 + 0.42; // não atravessar o balcão
    if (Math.abs(eu.x) < ax && Math.abs(eu.z) < az) { if (ax - Math.abs(eu.x) < az - Math.abs(eu.z)) eu.x = Math.sign(eu.x || 1) * ax; else eu.z = Math.sign(eu.z || 1) * az; }
  };
  const aplicar = () => { cam.position.set(eu.x, 1.6, eu.z); cam.rotation.set(eu.pitch, eu.yaw, 0); };
  const medir = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 76 : 60; cam.updateProjectionMatrix(); sujar(); };
  const raio = new T.Raycaster(); raio.far = 7; const pt = new T.Vector2(); let sobre = null;
  const mirar = (e) => { const r = canvas.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(pt, cam); return raio.intersectObjects(pegaveis, false)[0]?.object || null; };
  const destacar = (o) => { const f = o?.userData.foto || null; if (f === sobre) return; if (sobre) sobre.scale.setScalar(sobre.userData.base || 1); sobre = f; if (f) f.scale.setScalar((f.userData.base || 1) * 1.12); canvas.style.cursor = f ? 'pointer' : 'grab'; sujar(); };
  let toque = null;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true }); toque = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), id: e.pointerId }; voo = null; el.classList.add('usou'); });
  canvas.addEventListener('pointermove', (e) => {
    if (toque && e.pointerId === toque.id) { eu.yaw += (e.clientX - toque.x) * 0.0045; eu.pitch = Math.max(-0.6, Math.min(0.5, eu.pitch + (e.clientY - toque.y) * 0.0035)); toque.x = e.clientX; toque.y = e.clientY; sujar(); }
    else if (e.pointerType === 'mouse') destacar(mirar(e));
  });
  const soltar = (e) => { if (!toque || e.pointerId !== toque.id) return; const parado = Math.hypot(e.clientX - toque.x0, e.clientY - toque.y0) < 9 && performance.now() - toque.t < 500; toque = null; if (parado && e.type === 'pointerup') { const o = mirar(e); if (o) aoPegar(o.userData.id); } };
  canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);
  // alavanca de andar (toque)
  const al = el.querySelector('.kq-an-alavanca'), pino = al.firstElementChild; let alId = null;
  const mexer = (e) => { const r = al.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } alav.x = x; alav.y = y; pino.style.transform = `translate(${x * 26}px, ${y * 26}px)`; };
  al.addEventListener('pointerdown', (e) => { alId = e.pointerId; al.setPointerCapture(alId); voo = null; el.classList.add('usou'); mexer(e); e.preventDefault(); });
  al.addEventListener('pointermove', (e) => { if (e.pointerId === alId) mexer(e); });
  const largar = (e) => { if (e.pointerId !== alId) return; alId = null; alav.x = alav.y = 0; pino.style.transform = ''; };
  al.addEventListener('pointerup', largar); al.addEventListener('pointercancel', largar);
  const ocupado = () => document.querySelector('.kq-pickup, .kq-mesa, .folha');
  const tecla = (e) => {
    if (ocupado()) return; const k = e.key.toLowerCase();
    if (e.type === 'keydown' && k === 'escape') { e.stopPropagation(); sair(); return; }
    if (!['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k) || e.target.closest?.('button')) return;
    e.preventDefault(); if (e.type === 'keydown') { teclas.add(k); voo = null; el.classList.add('usou'); } else teclas.delete(k);
  };
  addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true);
  const irAte = (i) => { const p = paradas[i]; if (!p) return; if (!anima) { Object.assign(eu, p, { pitch: -0.02 }); sujar(); return; } let d = p.yaw - eu.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); voo = { de: { ...eu }, para: { ...p, yaw: eu.yaw + d, pitch: -0.02 }, t: 0 }; };
  el.querySelector('.kq-an-ir').addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) irAte(+b.dataset.ir); });
  el.querySelector('.kq-an-sair').addEventListener('click', () => sair());

  let quadro = 0, antes = performance.now(), aberto = true;
  const passo = (agora) => {
    if (!aberto) return; quadro = requestAnimationFrame(passo); const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
    if (voo) { voo.t = Math.min(1, voo.t + dt / 0.8); const k = voo.t * voo.t * (3 - 2 * voo.t); for (const c of ['x', 'z', 'yaw', 'pitch']) eu[c] = voo.de[c] + (voo.para[c] - voo.de[c]) * k; if (voo.t >= 1) voo = null; sujar(); }
    let f = -alav.y, s = alav.x * 0.8, g = 0;
    if (teclas.has('w') || teclas.has('arrowup')) f += 1; if (teclas.has('s') || teclas.has('arrowdown')) f -= 1;
    if (teclas.has('a')) s -= 1; if (teclas.has('d')) s += 1; if (teclas.has('arrowleft')) g += 1; if (teclas.has('arrowright')) g -= 1;
    if (f || s || g) { const v = 1.9 * dt; eu.yaw += g * 1.6 * dt; eu.x += (-Math.sin(eu.yaw) * f + Math.cos(eu.yaw) * s) * v; eu.z += (-Math.cos(eu.yaw) * f - Math.sin(eu.yaw) * s) * v; limitar(); sujar(); }
    if (suja) { suja = false; aplicar(); renderer.render(cena, cam); }
  };
  const obs = new ResizeObserver(medir); obs.observe(el); medir(); quadro = requestAnimationFrame(passo);
  canvas.focus({ preventScroll: true });
  function sair() {
    aberto = false; vivo = false; cancelAnimationFrame(quadro); if (m3d) volumes.forEach((o) => m3d.descartar(o)); cena.environment?.dispose?.(); obs.disconnect(); removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true);
    descartar.forEach((d) => d.dispose?.()); madeira.dispose(); parede.dispose(); nicho.dispose(); renderer.dispose(); renderer.forceContextLoss?.();
    el.remove(); document.documentElement.classList.remove('andando');
    if (location.hash === '#andar') history.replaceState(null, '', location.pathname + location.search);
    document.querySelector('[data-andar]')?.focus({ preventScroll: true });
  }
  return { sair, irAte, estado: () => ({ ...eu }), pegaveis: pegaveis.length };
}
