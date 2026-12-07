// LOJA EM PRIMEIRA PESSOA (experimento).
// Quiosque de shopping inspirado na fotografia do quiosque real: balcão de carvalho ripado, nicho âmbar,
// estantes claras e espelhos, com o shopping desfocado ao fundo. Luz, sombra e reflexo calculados. As peças vêm do planograma: foto real recortada
// ou, na linha da casa, o modelo 3D ilustrativo. Só é baixado quando a pessoa entra.
import * as T from '../vendor/three.module.min.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

const sorte = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647; // sorteio com semente: a loja sai sempre igual

function texPiso() { // porcelanato polido, placas grandes com veios leves
  const [c, x] = tela(512, 512), r = sorte(11); const g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#ece7de'); g.addColorStop(1, '#ded8cd'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(150,138,120,${0.05 + r() * 0.1})`; x.lineWidth = 0.6 + r() * 2.4; x.beginPath(); x.moveTo(r() * 512, 0); x.bezierCurveTo(r() * 512, 170, r() * 512, 340, r() * 512, 512); x.stroke(); }
  x.strokeStyle = '#b9b1a3'; x.lineWidth = 3; x.strokeRect(0, 0, 512, 512);
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
function texMadeira() { // carvalho claro, veio na vertical
  const [c, x] = tela(256, 512), r = sorte(5); x.fillStyle = '#b39c80'; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 220; i++) { const px = r() * 256, l = 0.4 + r() * 2.2; x.strokeStyle = r() > 0.5 ? `rgba(96,62,30,${0.05 + r() * 0.16})` : `rgba(236,206,160,${0.05 + r() * 0.14})`; x.lineWidth = l; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + (r() - 0.5) * 16, 170, px + (r() - 0.5) * 16, 340, px + (r() - 0.5) * 10, 512); x.stroke(); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function texRipado(largura) { // painel ripado: uma ripa de 4,5 cm e a fresta escura, repetidas
  const [c, x] = tela(64, 64), r = sorte(3); const g = x.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, '#3b2a18'); g.addColorStop(0.14, '#3b2a18'); g.addColorStop(0.2, '#a68a66'); g.addColorStop(0.5, '#c6ab85'); g.addColorStop(0.9, '#b0946f'); g.addColorStop(1, '#6e583d'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(40,24,12,${0.04 + r() * 0.1})`; x.fillRect(14 + r() * 48, 0, 0.6 + r() * 1.4, 64); }
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(largura / 0.045, 1); t.anisotropy = 8; return t;
}
function texMall(pronto) { // o shopping ao fundo: a própria fotografia do quiosque, muito desfocada, dando a volta
  const [c, x] = tela(1024, 256); x.fillStyle = '#d6cfc3'; x.fillRect(0, 0, 1024, 256); const t = tex(c); t.wrapS = T.RepeatWrapping;
  const im = new Image(); im.decoding = 'async';
  im.onload = () => {
    const [p, y] = tela(144, 36); // desfoque: reduz bastante e amplia de volta
    for (let i = 0; i < 4; i++) { y.save(); if (i % 2) { y.translate((i + 1) * 36, 0); y.scale(-1, 1); } else y.translate(i * 36, 0); y.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * 0.5, 0, 0, 36, 36); y.restore(); }
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(p, 0, 0, 1024, 256);
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(230,226,218,1)'); g.addColorStop(0.22, 'rgba(230,226,218,.75)'); g.addColorStop(0.5, 'rgba(230,226,218,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 256); // o alto se dissolve no teto
    t.needsUpdate = true; pronto();
  };
  im.src = 'img/marca/loja-visionari-720.webp'; return t;
}
function texMarmore() { // mármore verde dos blocos
  const [c, x] = tela(256, 128), r = sorte(21); x.fillStyle = '#2c5843'; x.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 40; i++) { x.fillStyle = r() > 0.5 ? `rgba(16,44,30,${0.1 + r() * 0.25})` : `rgba(90,140,110,${0.08 + r() * 0.18})`; x.beginPath(); x.ellipse(r() * 256, r() * 128, 10 + r() * 40, 4 + r() * 14, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 12; i++) { x.strokeStyle = `rgba(236,244,236,${0.2 + r() * 0.4})`; x.lineWidth = 0.4 + r() * 1.2; x.beginPath(); x.moveTo(r() * 256, 0); x.bezierCurveTo(r() * 256, 40, r() * 256, 90, r() * 256, 128); x.stroke(); }
  return tex(c);
}
function texLuz() { // fundo da prateleira, aceso por trás
  const [c, x] = tela(8, 128); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.5, '#fff3c4'); g.addColorStop(1, '#ffe7a0'); x.fillStyle = g; x.fillRect(0, 0, 8, 128); return tex(c);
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
    <div class="kq-an-topo"><button type="button" class="kq-an-sair">← Sair da loja</button><p>Inspirado no quiosque real · medidas estimadas, não é réplica<br>Óculos Ozi: modelo 3D ilustrativo</p></div>
    <p class="kq-an-dica">Arraste para olhar · alavanca ou setas para andar · toque numa armação ou num espelho</p>
    <div class="kq-an-alavanca" aria-hidden="true"><i></i></div>
    <div class="kq-an-ir"><span>Ir até</span>${expositores.map((ex, i) => `<button type="button" data-ir="${i}">${ex.nome}</button>`).join('')}<button type="button" data-ir="premium">Seleção</button><button type="button" data-espelho>Espelho</button></div>`;
  document.body.append(el); document.documentElement.classList.add('andando');
  const canvas = el.querySelector('canvas');
  const CEL = matchMedia('(max-width:760px)').matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // se o aparelho não tiver WebGL, estoura aqui e quem chamou avisa
  renderer.setPixelRatio(Math.min(devicePixelRatio, CEL ? 1.5 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; // sombras só são refeitas quando algo muda
  const FL = renderer.capabilities.isWebGL2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
  const NOITE = '#e6e2da';
  const cena = new T.Scene(); cena.background = new T.Color(NOITE); cena.fog = new T.Fog(NOITE, 9, 26);
  const cam = new T.PerspectiveCamera(62, 1, 0.05, 40); cam.rotation.order = 'YXZ';
  let suja = true; const sujar = () => { suja = true; };
  const mudou = () => { renderer.shadowMap.needsUpdate = true; suja = true; };
  const descartar = [];
  const guarda = (geo, mat) => { descartar.push(geo, mat); if (mat.map) descartar.push(mat.map); };
  const B = (o) => new T.MeshBasicMaterial(o);                                                        // o que emite luz, letreiros e alvos de toque
  const P = (cor, r = 0.6, o = {}) => new T.MeshStandardMaterial({ color: cor, roughness: r, ...o });  // o que recebe luz e sombra
  const brilho = (cor, k) => new T.Color(cor).multiplyScalar(k);
  const malha = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); guarda(geo, mat); return m; };
  const caixaM = (w, h, d, mat, x, y, z) => malha(new T.BoxGeometry(w, h, d), typeof mat === 'string' ? P(mat) : mat, x, y, z);
  const PF = (it, dupla, em = 0.3) => { const t = texFoto(it, mudou); return new T.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: em, roughness: 0.5, transparent: true, alphaTest: 0.2, side: dupla ? T.DoubleSide : T.FrontSide }); };

  /* ---------- câmera: brilho das luzes, curva de filme, vinheta e grão ----------
     A cena é desenhada em alta faixa (as luzes valem mais que o branco) e só no fim vira imagem,
     como numa câmera. Sem suporte no aparelho, cai para o desenho direto. */
  const pos = FL ? (() => {
    const alvo = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: CEL ? 2 : 4 }), a = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, depthBuffer: false }), b = a.clone();
    const cq = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), gq = new T.PlaneGeometry(2, 2), tam = new T.Vector2();
    const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const passe = (fs, u) => { const m = new T.Mesh(gq, new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false })); m.frustumCulled = false; return m; };
    const claro = passe(`uniform sampler2D t; uniform vec2 d; varying vec2 v;
      vec3 q(vec2 o){ vec3 c = texture2D(t, v + o * d).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(1.0, 2.2, l); }
      void main(){ gl_FragColor = vec4((q(vec2(-1., -1.)) + q(vec2(1., -1.)) + q(vec2(-1., 1.)) + q(vec2(1., 1.))) * .25, 1.); }`, { t: { value: alvo.texture }, d: { value: new T.Vector2() } });
    const borra = passe(`uniform sampler2D t; uniform vec2 d; varying vec2 v;
      void main(){ vec3 c = texture2D(t, v).rgb * .227; c += (texture2D(t, v + d * 1.385).rgb + texture2D(t, v - d * 1.385).rgb) * .316; c += (texture2D(t, v + d * 3.231).rgb + texture2D(t, v - d * 3.231).rgb) * .07; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, d: { value: new T.Vector2() } });
    const final = passe(`uniform sampler2D t; uniform sampler2D g; uniform vec2 r; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(t, v).rgb + texture2D(g, v).rgb * .6; vec2 q = v - .5; c *= .8 * (1. - dot(q, q) * .6);
        c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
        c += (h(floor(v * r)) - .5) * .02; gl_FragColor = vec4(c, 1.); }`, { t: { value: alvo.texture }, g: { value: a.texture }, r: { value: new T.Vector2(1, 1) } });
    const ir = (m, rt) => { renderer.setRenderTarget(rt); renderer.render(m, cq); };
    return {
      medir() { renderer.getDrawingBufferSize(tam); alvo.setSize(tam.x, tam.y); const w = Math.max(2, tam.x >> 2), h = Math.max(2, tam.y >> 2); a.setSize(w, h); b.setSize(w, h); claro.material.uniforms.d.value.set(1 / tam.x, 1 / tam.y); final.material.uniforms.r.value.copy(tam); },
      desenhar() { renderer.setRenderTarget(alvo); renderer.render(cena, cam); ir(claro, a); const u = borra.material.uniforms; for (const k of [1, 2.2]) { u.t.value = a.texture; u.d.value.set(k / a.width, 0); ir(borra, b); u.t.value = b.texture; u.d.value.set(0, k / a.height); ir(borra, a); } ir(final, null); },
      fim() { [alvo, a, b, gq, claro.material, borra.material, final.material].forEach((o) => o.dispose()); },
    };
  })() : null;
  if (!pos) { renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1; }
  const desenhar = () => { if (pos) pos.desenhar(); else renderer.render(cena, cam); };

  /* ---------- materiais e luz ---------- */
  const L = 1.9, ALT = 2.95; // meia largura do quiosque e altura da cobertura
  const tMad = texMadeira(), tPiso = texPiso(), luz = texLuz(); tPiso.repeat.set(24, 24);
  const mMad = P('#ffffff', 0.4, { map: tMad }), mEscuro = P('#7d5d3c', 0.5), mLatao = P('#c9a35a', 0.26, { metalness: 1 }), mPreto = P('#0b0b0b', 0.45, { metalness: 0.5 }), mLaca = P('#0d0b09', 0.12), mCamurca = P('#efe6d2', 0.9), mAcrilico = P('#ffffff', 0.08), mTabua = P('#fbf8f1', 0.4, { emissive: '#ffe9c0', emissiveIntensity: 0.12 }), mMarmore = P('#ffffff', 0.22, { map: texMarmore() });
  const mLed = B({ color: brilho('#fff0cc', 3.4) }), mLuz = B({ map: luz, color: brilho('#ffffff', 1.1) });
  const cubo = new T.WebGLCubeRenderTarget(CEL ? 256 : 512, { type: FL ? T.HalfFloatType : T.UnsignedByteType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), camCubo = new T.CubeCamera(0.1, 30, cubo); camCubo.position.set(0, 1.5, 0.1); cena.add(camCubo);
  const pm = new T.PMREMGenerator(renderer); let envRT = null;
  const mEspelho = B({ envMap: cubo.texture, color: '#ececec', fog: false }); // o espelho reflete a foto do ambiente
  descartar.push(mMad, mEscuro, mLatao, mPreto, mLaca, mCamurca, mAcrilico, mTabua, mLed, mLuz, mEspelho, mMarmore, mMarmore.map, tMad, luz);
  cena.add(new T.HemisphereLight('#ffffff', '#d8d0c4', 0.55));
  const foco = (pai, x, y, z, tx, ty, tz, i, ang) => { const s = new T.SpotLight('#fff8ee', i, 8, ang, 0.8, 1.5); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.01; s.shadow.camera.near = 0.3; s.shadow.camera.far = 8; pai.add(s, s.target); return s; };

  /* ---------- o shopping em volta ----------
     Piso do corredor, teto alto com pontos de luz e o shopping ao longe fora de foco.
     O fundo é a fotografia real do quiosque, bem desfocada. */
  const chao = malha(new T.PlaneGeometry(26, 26), P('#dcc8ac', 0.24, { map: tPiso })); chao.rotation.x = -Math.PI / 2; cena.add(chao);
  cena.add(malha(new T.CylinderGeometry(12.5, 12.5, 7, 48, 1, true), B({ map: texMall(sujar), side: T.BackSide, fog: false }), 0, 3.5, 0));
  const tetoMall = malha(new T.PlaneGeometry(26, 26), B({ color: '#e6e2da' }), 0, 7, 0); tetoMall.rotation.x = Math.PI / 2; cena.add(tetoMall);
  const gPonto = new T.CircleGeometry(0.11, 16); descartar.push(gPonto);
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const p = new T.Mesh(gPonto, mLed); p.position.set(i * 2.6 + 1.3, 6.98, j * 2.6); p.rotation.x = Math.PI / 2; cena.add(p); }
  const reflexos = new T.Group(); reflexos.scale.y = -1; cena.add(reflexos);
  const comReflexo = (g) => { cena.add(g); return g; }; // sobre o tablado de madeira não há reflexo a copiar
  const sombrear = () => {
    cena.traverse((o) => { if (!o.isMesh) return; const m = o.material, fis = !!m.isMeshStandardMaterial; o.receiveShadow = fis; o.castShadow = fis && o !== chao && o !== tetoMall && !(m.transparent && !m.map); });
    reflexos.traverse((o) => { o.castShadow = o.receiveShadow = false; }); renderer.shadowMap.needsUpdate = true;
  };

  /* ---------- o quiosque, à maneira do quiosque real: ilha aberta sobre um tablado de madeira ----------
     Balcão de carvalho ripado com o nome na vertical, nicho de luz âmbar com as peças de maior valor
     sobre blocos de mármore verde, tampo de vidro, vasos de flores secas e espelhos de mesa.
     É inspirado na fotografia do quiosque; medidas e planta são estimadas, não é réplica. */
  const tTab = texMadeira(); tTab.repeat.set(9, 4);
  cena.add(caixaM(2 * L + 0.92, 0.026, 2 * L + 0.72, P('#2a221b', 0.5), 0, 0.013, 0));
  cena.add(caixaM(2 * L + 0.8, 0.03, 2 * L + 0.6, P('#ffffff', 0.45, { map: tTab }), 0, 0.015, 0));
  const ripa = (larg) => { const t = texRipado(larg); return P('#ffffff', 0.5, { map: t, bumpMap: t, bumpScale: 1 }); };
  const ILHA = { x: 0, z: 1.6, mx: 1.1, mz: 0.3 }, NX0 = -0.35, NX1 = 1.0, NY0 = 0.59, NY1 = 0.85, NM = (NX0 + NX1) / 2, NL = NX1 - NX0;
  const ilha = new T.Group(); ilha.position.set(ILHA.x, 0, ILHA.z);
  ilha.add(caixaM(2.24, 0.08, 0.56, P('#f3f0ea', 0.6), 0, 0.04, 0));                                    // rodapé claro
  ilha.add(caixaM(NX0 + 1.1, 0.84, 0.6, ripa(NX0 + 1.1), (NX0 - 1.1) / 2, 0.5, 0));                      // corpo à esquerda do nicho
  ilha.add(caixaM(1.1 - NX1, 0.84, 0.6, ripa(1.1 - NX1), (NX1 + 1.1) / 2, 0.5, 0));                      // à direita
  ilha.add(caixaM(NL, NY0 - 0.08, 0.6, ripa(NL), NM, (NY0 + 0.08) / 2, 0));                              // abaixo
  ilha.add(caixaM(NL, 0.92 - NY1, 0.6, ripa(NL), NM, (NY1 + 0.92) / 2, 0));                              // acima
  ilha.add(caixaM(NL, NY1 - NY0, 0.24, mMad, NM, (NY0 + NY1) / 2, -0.18));                               // fundo do nicho
  ilha.add(malha(new T.PlaneGeometry(NL, NY1 - NY0), B({ color: brilho('#ffc24a', 1.5) }), NM, (NY0 + NY1) / 2, -0.058));
  ilha.add(caixaM(NL, 0.004, 0.36, P('#e9c98a', 0.5, { emissive: '#ffb62e', emissiveIntensity: 0.4 }), NM, NY0 + 0.002, 0.12));
  ilha.add(caixaM(NL - 0.04, 0.008, 0.012, B({ color: brilho('#ffb62e', 3.2) }), NM, NY1 - 0.006, 0.27)); // fita de LED âmbar
  ilha.add(caixaM(2.2, 0.006, 0.6, mMad, 0, 0.922, 0));                                                  // tampo de madeira sob o vidro
  ilha.add(caixaM(2.26, 0.02, 0.66, P('#dfeee8', 0.05, { transparent: true, opacity: 0.32, envMapIntensity: 1.5 }), 0, 0.936, 0)); // tampo de vidro
  const nome = malha(new T.PlaneGeometry(0.76, 0.19), B({ map: texTexto('VISIONARI', { cor: '#2a2019', centro: true }), transparent: true }), -0.73, 0.5, 0.302); nome.rotation.z = Math.PI / 2; ilha.add(nome);
  // vasos de flores secas
  const gHaste = new T.CylinderGeometry(0.0025, 0.0025, 1, 4), gFlor = new T.SphereGeometry(1, 6, 5), mHaste = P('#b79a6a', 0.9), mFlor = [P('#d8c39a', 0.95), P('#c9a878', 0.95), P('#e9dfc8', 0.95), P('#a9b39a', 0.95)], mVaso = P('#efebe2', 0.85, { side: T.DoubleSide });
  const gVaso = new T.LatheGeometry([[0.001, 0], [0.07, 0], [0.105, 0.05], [0.12, 0.12], [0.105, 0.19], [0.07, 0.235], [0.062, 0.26], [0.07, 0.275]].map(([a, b]) => new T.Vector2(a, b)), 28);
  descartar.push(gHaste, gFlor, mHaste, ...mFlor, mVaso, gVaso);
  const vaso = (x, z, sem) => {
    const v = new T.Group(), r = sorte(sem); v.position.set(x, 0.94, z); v.add(new T.Mesh(gVaso, mVaso));
    for (let i = 0; i < 36; i++) {
      const h = new T.Group(), q = new T.Group(), comp = 0.2 + r() * 0.3, e = 0.011 + r() * 0.016; h.position.y = 0.26; h.rotation.y = r() * 6.283; q.rotation.z = 0.08 + r() * 0.6; h.add(q);
      const st = new T.Mesh(gHaste, mHaste); st.scale.y = comp; st.position.y = comp / 2; const fl = new T.Mesh(gFlor, mFlor[i % 4]); fl.scale.set(e, e * (1.6 + r() * 1.8), e); fl.position.y = comp; q.add(st, fl); v.add(h);
    }
    return v;
  };
  ilha.add(vaso(-0.93, 0.02, 3), vaso(0.96, -0.04, 9));
  // espelhos redondos de mesa (tocar neles abre o espelho com a câmera, se a pessoa quiser)
  const espBalcao = [];
  for (const x of [-0.3, 0.5]) {
    const e = new T.Group(); e.userData.foraDoCubo = true; e.position.set(x, 0.946, -0.06); e.rotation.y = x < 0 ? 0.25 : -0.2;
    e.add(malha(new T.CylinderGeometry(0.05, 0.055, 0.012, 24), mPreto, 0, 0.006, 0), malha(new T.CylinderGeometry(0.005, 0.005, 0.16, 8), mPreto, 0, 0.09, 0));
    const aro = malha(new T.CylinderGeometry(0.1, 0.1, 0.012, 40), mPreto, 0, 0.26, 0); aro.rotation.x = Math.PI / 2 - 0.2;
    const vid = malha(new T.CircleGeometry(0.092, 40), mEspelho, 0, 0.262, 0.0075); vid.rotation.x = -0.2; vid.userData.espelho = true; e.add(aro, vid); ilha.add(e); espBalcao.push(vid);
  }
  cena.add(ilha); foco(cena, ILHA.x, 3.4, ILHA.z + 1.1, ILHA.x, 0.8, ILHA.z, 13, 0.7);

  /* ---------- estantes a partir do planograma ----------
     Cada estante tem sempre 5 prateleiras cheias. O número de colunas sai da quantidade de peças;
     se sobrar lugar, entra um bloco com a marca, como nas óticas. */
  const pegaveis = [], comVolume = [], espelhos = [], PASSO = 0.42, LINHAS = 5, PASSO_Y = 0.27, Y0 = 0.86, FUNDO = 0.4, HT = 2.36;
  const gSombra = new T.PlaneGeometry(0.3, 0.12), mSombra = B({ map: texSombra(), transparent: true, depthWrite: false }); guarda(gSombra, mSombra);
  const lugares = [{ x: 0, z: -L, r: 0 }, { x: -L, z: 0, r: Math.PI / 2 }, { x: L, z: 0, r: -Math.PI / 2 }];
  const paradas = []; espelhos.push(...espBalcao);
  /* As peças de maior valor não ficam na prateleira comum: vão para expositores individuais no balcão,
     cada uma com sua base e seu spot. O preço é o do catálogo; a regra é "as 4 mais caras, a partir de R$ 2.500". */
  const unicos = new Map(); expositores.forEach((ex) => ex.prateleiras.forEach((p) => p.itens.forEach((it) => unicos.set(it.id, it))));
  const premium = [...unicos.values()].filter((it) => it.valor >= 2500).sort((a, b) => b.valor - a.valor).slice(0, 4), idsPremium = new Set(premium.map((it) => it.id));
  if (premium.length) {
    const gp = new T.Group(); gp.position.set(ILHA.x, 0, ILHA.z); cena.add(gp);
    premium.forEach((it, n) => {
      const x = 0.325 + (n - (premium.length - 1) / 2) * 0.33;
      gp.add(malha(new T.BoxGeometry(0.27, 0.035, 0.16), mMarmore, x, 0.6115, 0.13));
      const f = malha(new T.PlaneGeometry(0.28, 0.14), PF(it, true, 0.8), x, 0.7, 0.12); f.rotation.x = -0.42; f.userData.id = it.id; f.userData.foto = f;
      const e = malha(new T.PlaneGeometry(0.2, 0.042), P('#ffffff', 0.8, { map: texEtiqueta(it) }), x, 0.6, 0.272); e.rotation.x = -1.2; e.userData.id = it.id; e.userData.foto = f;
      gp.add(f, e); pegaveis.push(f, e);
    });
    paradas.premium = { x: ILHA.x + 0.32, z: ILHA.z + 1.75, yaw: 0, pitch: -0.46 };
  }
  expositores.slice(0, 3).forEach((ex, i) => {
    const lg = lugares[i], itens = ex.prateleiras.flatMap((p) => p.itens).filter((it) => !idsPremium.has(it.id)).slice(0, LINHAS * 5);
    // estante sempre fechada: poucas peças viram menos prateleiras, e o alto do móvel recebe um painel da marca
    const cols = itens.length > 15 ? 5 : 3, usadas = Math.max(1, Math.min(LINHAS, Math.ceil(itens.length / cols))), livres = LINHAS - usadas, larg = cols * PASSO + 0.1;
    const est = new T.Group(), g = new T.Group(); for (const o of [est, g]) { o.position.set(lg.x, 0, lg.z); o.rotation.y = lg.r; }
    // móvel: laterais e fundo escuros, gaveteiro embaixo, letreiro em cima
    est.add(caixaM(larg + 0.12, HT, 0.05, mMad, 0, HT / 2, 0.025));
    for (const s of [-1, 1]) est.add(caixaM(0.06, HT, FUNDO + 0.06, mMad, s * (larg / 2 + 0.03), HT / 2, (FUNDO + 0.06) / 2));
    est.add(caixaM(larg, 0.7, FUNDO + 0.12, mMad, 0, 0.35, (FUNDO + 0.12) / 2));
    for (let n = 1; n < cols; n++) est.add(caixaM(0.008, 0.62, 0.01, mEscuro, -larg / 2 + n * (larg / cols), 0.35, FUNDO + 0.125)); // frisos das portas
    est.add(caixaM(larg, 0.012, 0.012, mLatao, 0, 0.706, FUNDO + 0.122));
    est.add(caixaM(larg + 0.12, 0.14, FUNDO + 0.08, mMad, 0, HT - 0.07, (FUNDO + 0.08) / 2));
    est.add(malha(new T.PlaneGeometry(0.5, 0.1), B({ map: texTexto(ex.nome.toUpperCase(), { w: 640, cor: '#2a2019', centro: true }), transparent: true }), 0, HT - 0.07, FUNDO + 0.082));
    if (livres) { // painel aceso com a marca, no lugar das prateleiras que não seriam preenchidas
      const h = livres * PASSO_Y - 0.03, yc = Y0 + usadas * PASSO_Y + h / 2;
      est.add(malha(new T.PlaneGeometry(larg, h), mLuz, 0, yc, 0.052));
      est.add(malha(new T.PlaneGeometry(larg * 0.8, larg * 0.8 * 0.22), B({ map: texTexto('VISIONARI', { w: 640, h: 140, cor: '#1d1712', centro: true }), transparent: true }), 0, yc, 0.056));
    }
    for (let j = 0; j < usadas; j++) {
      const y = Y0 + (usadas - 1 - j) * PASSO_Y;
      est.add(malha(new T.PlaneGeometry(larg, PASSO_Y), mLuz, 0, y + PASSO_Y / 2 - 0.012, 0.052));                  // painel aceso
      est.add(caixaM(larg, 0.02, FUNDO, mTabua, 0, y - 0.01, 0.05 + FUNDO / 2));                                     // tábua
      est.add(caixaM(larg, 0.052, 0.014, mMad, 0, y - 0.026, 0.05 + FUNDO + 0.007));                              // testeira escura
      est.add(caixaM(larg * 0.97, 0.007, 0.012, mLed, 0, y + PASSO_Y - 0.034, FUNDO - 0.02));                         // fita de LED
      for (let n = 0; n < cols; n++) {
        const it = itens[j * cols + n], x = (n - (cols - 1) / 2) * PASSO;
        const sb = new T.Mesh(gSombra, mSombra); sb.rotation.x = -Math.PI / 2; sb.position.set(x, y + 0.0015, 0.27); g.add(sb);
        if (!it) { // lugar que sobrou: bloco de acrílico com a marca
          g.add(caixaM(0.26, 0.15, 0.05, mAcrilico, x, y + 0.075, 0.24));
          g.add(malha(new T.PlaneGeometry(0.24, 0.06), B({ map: texTexto(ex.nome.toUpperCase(), { w: 384, h: 96, fonte: '400 62px Anton, sans-serif', cor: '#1d1712', centro: true }), transparent: true }), x, y + 0.078, 0.266));
          continue;
        }
        const f = malha(new T.PlaneGeometry(0.32, 0.16), PF(it), x, y + 0.076, 0.26); f.rotation.x = -0.1; f.userData.id = it.id; f.userData.foto = f;
        const e = malha(new T.PlaneGeometry(0.2, 0.042), P('#ffffff', 0.8, { map: texEtiqueta(it) }), x, y - 0.026, 0.05 + FUNDO + 0.0155); e.userData.id = it.id; e.userData.foto = f;
        g.add(f, e); pegaveis.push(f, e);
        if (it.modelo) comVolume.push({ it, g, f, e, x, y });
      }
    }
    // a luz vem do teto do shopping, apontada para a estante: é dela a sombra das peças
    foco(g, 0, 3.5, 1.5, 0, 1.2, 0.2, 16, 0.66);
    // espelhos de corpo inteiro dos dois lados da estante
    for (const s of [-1, 1]) {
      if (lg.r && s !== (lg.r > 0 ? -1 : 1)) continue; // nas laterais, só do lado da entrada
      const mw = cols > 3 ? 0.56 : 0.7, cx = s * (larg / 2 + 0.12 + mw / 2);
      if (Math.abs(cx) + mw / 2 > L - 0.02) continue;
      est.add(caixaM(mw + 0.05, 1.91, 0.03, mMad, cx, 1.03, 0.02));
      const m = malha(new T.PlaneGeometry(mw, 1.86), mEspelho, cx, 1.03, 0.037); m.userData.espelho = true; est.add(m);
      const alvo = malha(new T.PlaneGeometry(mw, 1.86), B({ colorWrite: false, depthWrite: false }), cx, 1.03, 0.04); alvo.userData.espelho = true; g.add(alvo); espelhos.push(alvo);
    }
    comReflexo(est); cena.add(g);
    const sn = Math.sin(lg.r), cs = Math.cos(lg.r); paradas[i] = { x: lg.x + sn * 1.6, z: lg.z + cs * 1.6, yaw: lg.r, pitch: -0.14 };
  });

  /* ---------- óculos com volume (linha da casa) ----------
     O modelo é o mesmo da página da peça: ilustrativo, feito em código a partir do desenho e da cor.
     Entra aos poucos, depois que a sala já está na tela; até lá fica a foto. Hastes abertas, apoiado na tábua. */
  let m3d = null, vivo = true; const volumes = [];
  if (comVolume.length) import('./oculos3d.js').then((m) => {
    if (!vivo) return; m3d = m; sujar();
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
      sombrear(); sujar(); if (fila.length) setTimeout(proximo, 30); else setTimeout(capturar, 60);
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
  const eu = { x: 0, z: L + 2.5, yaw: 0, pitch: -0.08 }, teclas = new Set(), alav = { x: 0, y: 0 }; let voo = null;
  const limitar = () => {
    const mx = eu.z > L + 0.25 ? 2.4 : L - 0.72; eu.x = Math.max(-mx, Math.min(mx, eu.x)); eu.z = Math.max(-L + 1.0, Math.min(L + 3, eu.z)); // dentro do quiosque o espaço é curto; fora, um passo para cada lado
    const ax = ILHA.mx + 0.28, az = ILHA.mz + 0.3, dx = eu.x - ILHA.x, dz = eu.z - ILHA.z; // não atravessar o balcão
    if (Math.abs(dx) < ax && Math.abs(dz) < az) { if (ax - Math.abs(dx) < az - Math.abs(dz)) eu.x = ILHA.x + Math.sign(dx || 1) * ax; else eu.z = ILHA.z + Math.sign(dz || 1) * az; }
  };
  const aplicar = () => { cam.position.set(eu.x, 1.6, eu.z); cam.rotation.set(eu.pitch, eu.yaw, 0); };
  const medir = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); pos?.medir(); cam.aspect = w / h; cam.fov = w < h ? 76 : 60; cam.updateProjectionMatrix(); sujar(); };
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
  el.querySelector('.kq-an-ir').addEventListener('click', (e) => { el.classList.add('usou'); if (e.target.closest('[data-espelho]')) { espelho(); return; } const b = e.target.closest('[data-ir]'); if (b) irAte(b.dataset.ir === 'premium' ? 'premium' : +b.dataset.ir); });
  el.querySelector('.kq-an-sair').addEventListener('click', () => sair());

  let quadro = 0, antes = performance.now(), aberto = true;
  const passo = (agora) => {
    if (!aberto) return; quadro = requestAnimationFrame(passo); const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
    if (voo) { voo.t = Math.min(1, voo.t + dt / 0.8); const k = voo.t * voo.t * (3 - 2 * voo.t); for (const c of ['x', 'z', 'yaw', 'pitch']) eu[c] = voo.de[c] + (voo.para[c] - voo.de[c]) * k; if (voo.t >= 1) voo = null; sujar(); }
    let f = -alav.y, s = alav.x * 0.8, g = 0;
    if (teclas.has('w') || teclas.has('arrowup')) f += 1; if (teclas.has('s') || teclas.has('arrowdown')) f -= 1;
    if (teclas.has('a')) s -= 1; if (teclas.has('d')) s += 1; if (teclas.has('arrowleft')) g += 1; if (teclas.has('arrowright')) g -= 1;
    if (f || s || g) { const v = 1.9 * dt; eu.yaw += g * 1.6 * dt; eu.x += (-Math.sin(eu.yaw) * f + Math.cos(eu.yaw) * s) * v; eu.z += (-Math.cos(eu.yaw) * f - Math.sin(eu.yaw) * s) * v; limitar(); sujar(); }
    if (suja) { suja = false; aplicar(); desenhar(); }
  };
  /* O ambiente é fotografado de dentro (um cubo de 6 vistas) e vira duas coisas: o reflexo dos espelhos
     e a luz ambiente de tudo. Repete algumas vezes porque as fotos e os óculos chegam aos poucos. */
  const capturar = () => {
    if (!aberto) return; const esc = [];
    cena.traverse((o) => { if ((o.userData.foraDoCubo || (o.isMesh && o.material === mEspelho)) && o.visible) { o.visible = false; esc.push(o); } });
    camCubo.update(renderer, cena); esc.forEach((o) => { o.visible = true; });
    const novo = pm.fromCubemap(cubo.texture); cena.environment = novo.texture; envRT?.dispose(); envRT = novo; sujar();
  };
  sombrear(); capturar(); capturar(); [900, 2600, 5200].forEach((t) => setTimeout(capturar, t));
  const obs = new ResizeObserver(medir); obs.observe(el); medir(); quadro = requestAnimationFrame(passo);
  canvas.focus({ preventScroll: true });
  function sair() {
    aberto = false; vivo = false; cancelAnimationFrame(quadro); fecharEspelho(); if (m3d) volumes.forEach((o) => m3d.descartar(o)); obs.disconnect(); removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true);
    envRT?.dispose(); pm.dispose(); cubo.dispose(); pos?.fim(); cena.traverse((o) => { if (o.isLight && o.shadow?.map) o.shadow.map.dispose(); });
    descartar.forEach((d) => d.dispose?.()); renderer.dispose(); renderer.forceContextLoss?.();
    el.remove(); document.documentElement.classList.remove('andando');
    if (location.hash === '#andar') history.replaceState(null, '', location.pathname + location.search);
    document.querySelector('[data-andar]')?.focus({ preventScroll: true });
  }
  return { sair, irAte, estado: () => ({ ...eu }), pegaveis: pegaveis.length };
}
