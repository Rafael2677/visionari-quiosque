// LOJA EM PRIMEIRA PESSOA (experimento).
// Boutique imaginada, no estilo das óticas de referência: estantes iluminadas por trás,
// trilho de spots, piso polido e espelhos. As peças vêm do planograma: foto real recortada
// ou, na linha da casa, o modelo 3D ilustrativo. Só é baixado quando a pessoa entra.
import * as T from '../vendor/three.module.min.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

function texPiso() { // porcelanato claro, placas grandes
  const [c, x] = tela(256, 256); const g = x.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, '#f1eee8'); g.addColorStop(1, '#e4e0d8'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#cfcac0'; x.lineWidth = 2; x.strokeRect(0, 0, 256, 256);
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function texLuz() { // fundo da prateleira, aceso por trás
  const [c, x] = tela(8, 128); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.5, '#fff3c4'); g.addColorStop(1, '#ffe7a0'); x.fillStyle = g; x.fillRect(0, 0, 8, 128); return tex(c);
}
function texEspelho() { // reflexo sugerido: claro em cima, o piso embaixo, um brilho em diagonal
  const [c, x] = tela(128, 512); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#f6f4ee'); g.addColorStop(0.45, '#cfc9be'); g.addColorStop(0.72, '#b7b0a4'); g.addColorStop(0.74, '#dedad2'); g.addColorStop(1, '#eeebe5'); x.fillStyle = g; x.fillRect(0, 0, 128, 512);
  const b = x.createLinearGradient(0, 0, 128, 300); b.addColorStop(0.3, 'rgba(255,255,255,0)'); b.addColorStop(0.5, 'rgba(255,255,255,.5)'); b.addColorStop(0.62, 'rgba(255,255,255,0)'); x.fillStyle = b; x.fillRect(0, 0, 128, 512);
  return tex(c);
}
function texTexto(txt, { w = 512, h = 128, fonte = '400 92px Anton, sans-serif', cor = '#ffffff', fundo = null, centro = false } = {}) {
  const [c, x] = tela(w, h); if (fundo) { x.fillStyle = fundo; x.fillRect(0, 0, w, h); }
  x.font = fonte; x.textBaseline = 'middle'; x.fillStyle = cor; x.textAlign = centro ? 'center' : 'left';
  x.fillText(txt, centro ? w / 2 : 8, h / 2 + 4, w - 16); return tex(c);
}
function texEtiqueta(it) {
  const [c, x] = tela(384, 80); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 384, 80); x.fillStyle = '#1d1712'; x.textBaseline = 'middle';
  x.font = '600 25px Inter, sans-serif'; let n = it.nome; while (x.measureText(n).width > 362 && n.length > 6) n = n.slice(0, -2); if (n !== it.nome) n = n.trimEnd() + '…';
  x.fillText(n, 11, 26); x.font = '500 23px Inter, sans-serif'; x.fillStyle = '#6a5a48'; x.fillText(it.preco, 11, 57); return tex(c);
}
// a foto real, recortada: o fundo de estúdio (branco ou cinza) sai e fica só o óculos na prateleira
function texFoto(it, pronto) {
  const [c, x] = tela(512, 256); const t = tex(c);
  const im = new Image(); im.decoding = 'async';
  im.onload = () => {
    const W = im.naturalWidth, H = im.naturalHeight; x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256); // foto que já vem sem fundo ganha o mesmo branco das outras antes do recorte
    if (it.v === 'kit') { const alto = H / W > 0.8, sw = W / 2.35, sh = sw / 2; x.drawImage(im, (alto ? 0.515 : 0.5) * W - sw / 2, (alto ? 0.79 : 0.822) * H - sh / 2, sw, sh, 0, 0, 512, 256); }
    else if (it.v === 'frente') { const sh = W / 2; x.drawImage(im, 0, (H - sh) / 2, W, sh, 0, 0, 512, 256); }
    else { const e = Math.min(512 / W, 256 / H), w = W * e, h = H * e; x.drawImage(im, (512 - w) / 2, (256 - h) / 2, w, h); }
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
  const [c, x] = tela(128, 32); const g = x.createRadialGradient(64, 16, 0, 64, 16, 64); g.addColorStop(0, 'rgba(70,45,10,.55)'); g.addColorStop(0.6, 'rgba(70,45,10,.15)'); g.addColorStop(1, 'rgba(70,45,10,0)');
  x.setTransform(1, 0, 0, 0.25, 0, 12); x.fillStyle = g; x.beginPath(); x.arc(64, 16, 64, 0, 7); x.fill(); return tex(c);
}

export function abrir({ expositores, aoPegar, anima = true }) {
  if (document.querySelector('.kq-andar')) return;
  const el = document.createElement('div'); el.className = 'kq-andar'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Loja em primeira pessoa');
  el.innerHTML = `<canvas tabindex="0" aria-label="Loja em três dimensões. Arraste para olhar em volta, use as setas ou W A S D para andar e toque numa armação para pegá-la. A mesma seleção está nas prateleiras da página, sem 3D."></canvas>
    <div class="kq-an-topo"><button type="button" class="kq-an-sair">← Sair da loja</button><p>Ambiente imaginado · não é a planta do quiosque<br>Óculos Ozi: modelo 3D ilustrativo</p></div>
    <p class="kq-an-dica">Arraste para olhar · alavanca ou setas para andar · toque numa armação ou num espelho</p>
    <div class="kq-an-alavanca" aria-hidden="true"><i></i></div>
    <div class="kq-an-ir"><span>Ir até</span>${expositores.map((ex, i) => `<button type="button" data-ir="${i}">${ex.nome}</button>`).join('')}<button type="button" data-ir="premium">Seleção</button><button type="button" data-espelho>Espelho</button></div>`;
  document.body.append(el); document.documentElement.classList.add('andando');
  const canvas = el.querySelector('canvas');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // se o aparelho não tiver WebGL, estoura aqui e quem chamou avisa
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(max-width:760px)').matches ? 1.5 : 2));
  const PAREDE = '#cfc8bc';
  const cena = new T.Scene(); cena.background = new T.Color(PAREDE); cena.fog = new T.Fog(PAREDE, 9, 22);
  const cam = new T.PerspectiveCamera(62, 1, 0.05, 40); cam.rotation.order = 'YXZ';
  let suja = true; const sujar = () => { suja = true; };
  const B = (o) => new T.MeshBasicMaterial(o), descartar = [];
  const guarda = (geo, mat) => { descartar.push(geo, mat); if (mat.map) descartar.push(mat.map); };
  const malha = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); guarda(geo, mat); return m; };
  const caixaM = (w, h, d, cor, x, y, z, extra) => malha(new T.BoxGeometry(w, h, d), B({ color: cor, ...extra }), x, y, z);

  /* ---------- a sala ----------
     O piso polido é meio transparente e, por baixo dele, há uma cópia espelhada dos móveis:
     é assim que aparece o reflexo, sem custo de um espelho de verdade. */
  const L = 3.3, ALT = 3.05;
  const mPiso = texPiso(); mPiso.repeat.set(L * 2 / 0.8, L * 2 / 0.8);
  const chao = malha(new T.PlaneGeometry(L * 2, L * 2), B({ map: mPiso, transparent: true, opacity: 0.8 })); chao.rotation.x = -Math.PI / 2; chao.renderOrder = 1; cena.add(chao);
  const teto = malha(new T.PlaneGeometry(L * 2, L * 2), B({ color: '#f7f4ee' }), 0, ALT, 0); teto.rotation.x = Math.PI / 2; cena.add(teto);
  const sanca = malha(new T.PlaneGeometry(L * 2 - 1.6, L * 2 - 1.6), B({ color: '#fffaf0' }), 0, ALT - 0.01, 0); sanca.rotation.x = Math.PI / 2; cena.add(sanca);
  [[0, -L, 0], [0, L, Math.PI], [-L, 0, Math.PI / 2], [L, 0, -Math.PI / 2]].forEach(([x, z, r]) => { const p = malha(new T.PlaneGeometry(L * 2, ALT * 2), B({ color: PAREDE }), x, 0, z); p.rotation.y = r; cena.add(p); const rd = caixaM(L * 2, 0.1, 0.02, '#2a211a', x, 0.05, z); rd.rotation.y = r; rd.translateZ(0.011); cena.add(rd); });
  const reflexos = new T.Group(); reflexos.scale.y = -1; cena.add(reflexos);
  const comReflexo = (g) => { cena.add(g); const c = g.clone(); reflexos.add(c); return g; };

  // balcão central: base escura, tampo de vidro e letreiro
  const ILHA = { x: 0, z: 1.2, mx: 1.2, mz: 0.36 };
  const ilha = new T.Group(); ilha.position.set(ILHA.x, 0, ILHA.z);
  ilha.add(caixaM(2.4, 0.9, 0.72, '#2a211a', 0, 0.45, 0)); ilha.add(caixaM(2.46, 0.035, 0.78, '#e9efec', 0, 0.92, 0, { transparent: true, opacity: 0.86 }));
  ilha.add(caixaM(2.4, 0.012, 0.012, '#c9a35a', 0, 0.86, 0.362));
  ilha.add(malha(new T.PlaneGeometry(1.05, 0.26), B({ map: texTexto('VISIONARI', { cor: '#f4efe6', centro: true }), transparent: true }), 0, 0.46, 0.362));
  comReflexo(ilha);

  /* ---------- estantes a partir do planograma ----------
     Cada estante tem sempre 5 prateleiras cheias. O número de colunas sai da quantidade de peças;
     se sobrar lugar, entra um bloco com a marca, como nas óticas. */
  const pegaveis = [], comVolume = [], espelhos = [], PASSO = 0.42, LINHAS = 5, PASSO_Y = 0.3, Y0 = 0.96, FUNDO = 0.4;
  const gSombra = new T.PlaneGeometry(0.3, 0.12), mSombra = B({ map: texSombra(), transparent: true, depthWrite: false }); guarda(gSombra, mSombra);
  const luz = texLuz(), mEsp = texEspelho(); descartar.push(luz, mEsp);
  const lugares = [{ x: 0, z: -L, r: 0 }, { x: -L, z: 0, r: Math.PI / 2 }, { x: L, z: 0, r: -Math.PI / 2 }];
  const paradas = [];
  /* As peças de maior valor não ficam na prateleira comum: vão para expositores individuais no balcão,
     cada uma com sua base e seu spot. O preço é o do catálogo; a regra é "as 4 mais caras, a partir de R$ 2.500". */
  const unicos = new Map(); expositores.forEach((ex) => ex.prateleiras.forEach((p) => p.itens.forEach((it) => unicos.set(it.id, it))));
  const premium = [...unicos.values()].filter((it) => it.valor >= 2500).sort((a, b) => b.valor - a.valor).slice(0, 4), idsPremium = new Set(premium.map((it) => it.id));
  if (premium.length) {
    const gp = new T.Group(); gp.position.set(ILHA.x, 0, ILHA.z); cena.add(gp);
    premium.forEach((it, n) => {
      const x = (n - (premium.length - 1) / 2) * 0.56;
      gp.add(malha(new T.CylinderGeometry(0.145, 0.15, 0.05, 40), B({ color: '#1d1712' }), x, 0.963, 0));
      gp.add(malha(new T.CylinderGeometry(0.152, 0.152, 0.012, 40), B({ color: '#c9a35a' }), x, 0.992, 0));
      gp.add(malha(new T.CylinderGeometry(0.138, 0.138, 0.012, 40), B({ color: '#f3ecdc' }), x, 1.0, 0));
      gp.add(malha(new T.CylinderGeometry(0.006, 0.006, 0.1, 8), B({ color: '#c9a35a' }), x, 1.05, -0.02));
      const f = malha(new T.PlaneGeometry(0.36, 0.18), B({ map: texFoto(it, sujar), transparent: true, alphaTest: 0.03, side: T.DoubleSide }), x, 1.13, 0); f.rotation.x = -0.1; f.userData.id = it.id; f.userData.foto = f;
      const e = malha(new T.PlaneGeometry(0.22, 0.046), B({ map: texEtiqueta(it) }), x, 0.947, 0.25); e.rotation.x = -1.15; e.userData.id = it.id; e.userData.foto = f;
      gp.add(f, e); pegaveis.push(f, e);
      const d = malha(new T.CircleGeometry(0.05, 20), B({ color: '#fff6d8' }), x, ALT - 0.012, 0); d.rotation.x = Math.PI / 2; gp.add(d);
    });
    paradas.premium = { x: ILHA.x, z: ILHA.z + 1.35, yaw: 0, pitch: -0.28 };
  }
  expositores.slice(0, 3).forEach((ex, i) => {
    const lg = lugares[i], itens = ex.prateleiras.flatMap((p) => p.itens).filter((it) => !idsPremium.has(it.id)).slice(0, LINHAS * 5);
    // estante sempre fechada: poucas peças viram menos prateleiras, e o alto do móvel recebe um painel da marca
    const cols = itens.length > 15 ? 5 : 3, usadas = Math.max(1, Math.min(LINHAS, Math.ceil(itens.length / cols))), livres = LINHAS - usadas, larg = cols * PASSO + 0.1;
    const est = new T.Group(), g = new T.Group(); for (const o of [est, g]) { o.position.set(lg.x, 0, lg.z); o.rotation.y = lg.r; }
    // móvel: laterais e fundo escuros, gaveteiro embaixo, letreiro em cima
    est.add(caixaM(larg + 0.12, 2.72, 0.05, '#1f1813', 0, 1.36, 0.025));
    for (const s of [-1, 1]) est.add(caixaM(0.06, 2.72, FUNDO + 0.06, '#2a211a', s * (larg / 2 + 0.03), 1.36, (FUNDO + 0.06) / 2));
    est.add(caixaM(larg, 0.8, FUNDO + 0.12, '#2a211a', 0, 0.4, (FUNDO + 0.12) / 2));
    for (let n = 1; n < cols; n++) est.add(caixaM(0.008, 0.72, 0.01, '#16110d', -larg / 2 + n * (larg / cols), 0.4, FUNDO + 0.125)); // frisos das portas
    est.add(caixaM(larg, 0.012, 0.012, '#c9a35a', 0, 0.806, FUNDO + 0.122));
    est.add(caixaM(larg + 0.12, 0.3, FUNDO + 0.08, '#17120e', 0, 2.57, (FUNDO + 0.08) / 2));
    est.add(malha(new T.PlaneGeometry(Math.min(larg * 0.86, 1.5), Math.min(larg * 0.86, 1.5) * 0.2), B({ map: texTexto(ex.nome.toUpperCase(), { w: 640, cor: '#f4efe6', centro: true }), transparent: true }), 0, 2.57, FUNDO + 0.082));
    if (livres) { // painel aceso com a marca, no lugar das prateleiras que não seriam preenchidas
      const h = livres * PASSO_Y - 0.03, yc = Y0 + usadas * PASSO_Y + h / 2;
      est.add(malha(new T.PlaneGeometry(larg, h), B({ map: luz }), 0, yc, 0.052));
      est.add(malha(new T.PlaneGeometry(larg * 0.8, larg * 0.8 * 0.22), B({ map: texTexto('VISIONARI', { w: 640, h: 140, cor: '#1d1712', centro: true }), transparent: true }), 0, yc, 0.056));
    }
    for (let j = 0; j < usadas; j++) {
      const y = Y0 + (usadas - 1 - j) * PASSO_Y;
      est.add(malha(new T.PlaneGeometry(larg, PASSO_Y), B({ map: luz }), 0, y + PASSO_Y / 2 - 0.012, 0.052));       // painel aceso
      est.add(caixaM(larg, 0.02, FUNDO, '#fff8e2', 0, y - 0.01, 0.05 + FUNDO / 2));                                  // tábua
      est.add(caixaM(larg, 0.052, 0.014, '#3a2f26', 0, y - 0.026, 0.05 + FUNDO + 0.007));                            // testeira escura
      est.add(caixaM(larg * 0.97, 0.007, 0.012, '#fffdf2', 0, y + PASSO_Y - 0.034, FUNDO - 0.02));                    // fita de LED
      for (let n = 0; n < cols; n++) {
        const it = itens[j * cols + n], x = (n - (cols - 1) / 2) * PASSO;
        const sb = new T.Mesh(gSombra, mSombra); sb.rotation.x = -Math.PI / 2; sb.position.set(x, y + 0.0015, 0.27); g.add(sb);
        if (!it) { // lugar que sobrou: bloco de acrílico com a marca
          g.add(caixaM(0.26, 0.15, 0.05, '#ffffff', x, y + 0.075, 0.24));
          g.add(malha(new T.PlaneGeometry(0.24, 0.06), B({ map: texTexto(ex.nome.toUpperCase(), { w: 384, h: 96, fonte: '400 62px Anton, sans-serif', cor: '#1d1712', centro: true }), transparent: true }), x, y + 0.078, 0.266));
          continue;
        }
        const f = malha(new T.PlaneGeometry(0.32, 0.16), B({ map: texFoto(it, sujar), transparent: true, alphaTest: 0.03 }), x, y + 0.076, 0.26); f.rotation.x = -0.1; f.userData.id = it.id; f.userData.foto = f;
        const e = malha(new T.PlaneGeometry(0.2, 0.042), B({ map: texEtiqueta(it) }), x, y - 0.026, 0.05 + FUNDO + 0.0155); e.userData.id = it.id; e.userData.foto = f;
        g.add(f, e); pegaveis.push(f, e);
        if (it.modelo) comVolume.push({ it, g, f, e, x, y });
      }
    }
    // trilho de spots no teto, apontado para a estante
    g.add(caixaM(larg + 0.3, 0.035, 0.035, '#111', 0, ALT - 0.02, 1.15));
    for (let n = 0; n < Math.max(3, cols); n++) { const x = (n - (Math.max(3, cols) - 1) / 2) * (larg / Math.max(3, cols)); const s = malha(new T.CylinderGeometry(0.04, 0.045, 0.17, 14), B({ color: '#141414' }), x, ALT - 0.13, 1.1); s.rotation.x = -0.5; g.add(s); const d = malha(new T.CircleGeometry(0.034, 16), B({ color: '#fff6d8' }), x, ALT - 0.205, 1.062); d.rotation.x = Math.PI / 2 - 0.5; g.add(d); }
    // espelhos de corpo inteiro dos dois lados da estante
    for (const s of [-1, 1]) {
      const cx = s * (larg / 2 + 0.62);
      if (Math.abs(cx) + 0.4 > L - 0.25) continue;
      est.add(caixaM(0.74, 2.14, 0.03, '#c9a35a', cx, 1.17, 0.02));
      const m = malha(new T.PlaneGeometry(0.7, 2.1), B({ map: mEsp }), cx, 1.17, 0.037); m.userData.espelho = true; est.add(m);
      const alvo = malha(new T.PlaneGeometry(0.7, 2.1), B({ colorWrite: false, depthWrite: false }), cx, 1.17, 0.04); alvo.userData.espelho = true; g.add(alvo); espelhos.push(alvo);
    }
    comReflexo(est); cena.add(g);
    const sn = Math.sin(lg.r), cs = Math.cos(lg.r); paradas[i] = { x: lg.x + sn * 2.25, z: lg.z + cs * 2.25, yaw: lg.r };
  });

  /* ---------- óculos com volume (linha da casa) ----------
     O modelo é o mesmo da página da peça: ilustrativo, feito em código a partir do desenho e da cor.
     Entra aos poucos, depois que a sala já está na tela; até lá fica a foto. Hastes abertas, apoiado na tábua. */
  let m3d = null, vivo = true; const volumes = [];
  if (comVolume.length) import('./oculos3d.js').then((m) => {
    if (!vivo) return; m3d = m; cena.environment = m.ambiente(renderer); m.luzes(cena); sujar();
    const alvo = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), gAlvo = new T.PlaneGeometry(0.36, 0.22), caixa = new T.Box3(), tam = new T.Vector3();
    descartar.push(alvo, gAlvo);
    const fila = [...comVolume];
    const proximo = () => {
      if (!vivo) return; const lote = fila.splice(0, 3); if (!lote.length) return;
      for (const { it, g, f, e, x, y } of lote) {
        const o = m.criarOculos(it.modelo);
        const fora = []; o.traverse((c) => { if (c.isMesh && c.material.metalness === 1 && c.geometry.type !== 'TorusGeometry') fora.push(c); if (c.isMesh && c.material.blending === T.CustomBlending && !c.material.userData.loja) { c.material.userData.loja = true; c.material.envMapIntensity *= 0.3; } });
        fora.forEach((c) => c.parent.remove(c)); // rebites e dobradiças não se veem daqui e pesam
        caixa.setFromObject(o); caixa.getSize(tam); const k = 0.26 / tam.x; o.scale.setScalar(k); o.rotation.set(-0.06, ((x * 7 + y * 13) % 1) * 0.16 - 0.08, 0);
        o.position.set(0, 0, 0); o.updateMatrixWorld(true); caixa.setFromObject(o);
        o.position.set(x - (caixa.min.x + caixa.max.x) / 2, y - caixa.min.y, FUNDO + 0.02 - caixa.max.z);
        o.userData.base = k; o.userData.id = it.id;
        const a = new T.Mesh(gAlvo, alvo); a.position.set(x, y + 0.09, FUNDO + 0.06); a.userData.id = it.id; a.userData.foto = o; e.userData.foto = o;
        g.remove(f); const i = pegaveis.indexOf(f); if (i >= 0) pegaveis.splice(i, 1); g.add(o, a); pegaveis.push(a); volumes.push(o);
      }
      sujar(); setTimeout(proximo, 30);
    };
    proximo();
  }).catch(() => { /* sem o módulo 3D ficam as fotos */ });

  /* ---------- espelho: a câmera da frente, só com o "sim" da pessoa ---------- */
  let fluxo = null;
  const fecharEspelho = () => { fluxo?.getTracks().forEach((t) => t.stop()); fluxo = null; el.querySelector('.kq-espelho')?.remove(); canvas.focus({ preventScroll: true }); };
  function espelho() {
    if (el.querySelector('.kq-espelho')) return;
    const d = document.createElement('div'); d.className = 'kq-espelho';
    d.innerHTML = `<div class="kq-esp-caixa"><h2>Espelho</h2><p>Quer se ver? O espelho usa a câmera da frente do seu aparelho. A imagem aparece só para você: nada é gravado nem enviado.</p>
      <div class="kq-esp-acoes"><button type="button" class="btn claro" data-ligar>Abrir a câmera</button><button type="button" class="btn" data-fechar-esp>Agora não</button></div>
      <p class="nota">Provar a armação no rosto pela câmera ainda não existe aqui; para experimentar de verdade, reserve a peça no quiosque.</p></div>`;
    el.append(d); d.querySelector('[data-ligar]').focus();
    d.addEventListener('click', async (e) => {
      if (e.target.closest('[data-fechar-esp]')) { fecharEspelho(); return; }
      if (!e.target.closest('[data-ligar]')) return;
      const cx = d.querySelector('.kq-esp-caixa');
      try {
        fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        cx.innerHTML = '<video autoplay playsinline muted></video><div class="kq-esp-acoes"><button type="button" class="btn claro" data-fechar-esp>Fechar o espelho</button></div><p class="nota">Imagem ao vivo, só neste aparelho.</p>';
        cx.classList.add('ao-vivo'); cx.querySelector('video').srcObject = fluxo; cx.querySelector('[data-fechar-esp]').focus();
      } catch { cx.querySelector('p').textContent = 'Não foi possível abrir a câmera (sem permissão ou sem câmera neste aparelho).'; e.target.closest('[data-ligar]').remove(); }
    });
  }

  /* ---------- andar e olhar ---------- */
  const eu = { x: 0, z: L - 0.6, yaw: 0, pitch: -0.03 }, teclas = new Set(), alav = { x: 0, y: 0 }; let voo = null;
  const limitar = () => {
    eu.x = Math.max(-L + 1.05, Math.min(L - 1.05, eu.x)); eu.z = Math.max(-L + 1.05, Math.min(L - 0.5, eu.z));
    const ax = ILHA.mx + 0.42, az = ILHA.mz + 0.42, dx = eu.x - ILHA.x, dz = eu.z - ILHA.z; // não atravessar o balcão
    if (Math.abs(dx) < ax && Math.abs(dz) < az) { if (ax - Math.abs(dx) < az - Math.abs(dz)) eu.x = ILHA.x + Math.sign(dx || 1) * ax; else eu.z = ILHA.z + Math.sign(dz || 1) * az; }
  };
  const aplicar = () => { cam.position.set(eu.x, 1.6, eu.z); cam.rotation.set(eu.pitch, eu.yaw, 0); };
  const medir = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 76 : 60; cam.updateProjectionMatrix(); sujar(); };
  const raio = new T.Raycaster(); raio.far = 7; const pt = new T.Vector2(); let sobre = null;
  const mirar = (e) => { const r = canvas.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(pt, cam); return raio.intersectObjects([...pegaveis, ...espelhos], false)[0]?.object || null; };
  const destacar = (o) => { const f = o?.userData.foto || null; canvas.style.cursor = o ? 'pointer' : 'grab'; if (f === sobre) return; if (sobre) sobre.scale.setScalar(sobre.userData.base || 1); sobre = f; if (f) f.scale.setScalar((f.userData.base || 1) * 1.12); sujar(); };
  let toque = null;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true }); toque = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), id: e.pointerId }; voo = null; el.classList.add('usou'); });
  canvas.addEventListener('pointermove', (e) => {
    if (toque && e.pointerId === toque.id) { eu.yaw += (e.clientX - toque.x) * 0.0045; eu.pitch = Math.max(-0.6, Math.min(0.5, eu.pitch + (e.clientY - toque.y) * 0.0035)); toque.x = e.clientX; toque.y = e.clientY; sujar(); }
    else if (e.pointerType === 'mouse') destacar(mirar(e));
  });
  const soltar = (e) => { if (!toque || e.pointerId !== toque.id) return; const parado = Math.hypot(e.clientX - toque.x0, e.clientY - toque.y0) < 9 && performance.now() - toque.t < 500; toque = null; if (parado && e.type === 'pointerup') { const o = mirar(e); if (o?.userData.espelho) espelho(); else if (o) aoPegar(o.userData.id); } };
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
    if (e.type === 'keydown' && k === 'escape') { e.stopPropagation(); if (el.querySelector('.kq-espelho')) fecharEspelho(); else sair(); return; }
    if (el.querySelector('.kq-espelho') || !['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k) || e.target.closest?.('button')) return;
    e.preventDefault(); if (e.type === 'keydown') { teclas.add(k); voo = null; el.classList.add('usou'); } else teclas.delete(k);
  };
  addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true);
  const irAte = (i) => { const p = paradas[i]; if (!p) return; if (!anima) { Object.assign(eu, { pitch: -0.02 }, p); sujar(); return; } let d = p.yaw - eu.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); voo = { de: { ...eu }, para: { pitch: -0.02, ...p, yaw: eu.yaw + d }, t: 0 }; };
  el.querySelector('.kq-an-ir').addEventListener('click', (e) => { if (e.target.closest('[data-espelho]')) { espelho(); return; } const b = e.target.closest('[data-ir]'); if (b) irAte(b.dataset.ir === 'premium' ? 'premium' : +b.dataset.ir); });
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
    aberto = false; vivo = false; cancelAnimationFrame(quadro); fecharEspelho(); if (m3d) volumes.forEach((o) => m3d.descartar(o)); cena.environment?.dispose?.(); obs.disconnect(); removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true);
    descartar.forEach((d) => d.dispose?.()); renderer.dispose(); renderer.forceContextLoss?.();
    el.remove(); document.documentElement.classList.remove('andando');
    if (location.hash === '#andar') history.replaceState(null, '', location.pathname + location.search);
    document.querySelector('[data-andar]')?.focus({ preventScroll: true });
  }
  return { sair, irAte, estado: () => ({ ...eu }), pegaveis: pegaveis.length };
}
