// QUIOSQUE DIGITAL (experimento).
// Renderização híbrida: fotografia real do quiosque + prateleiras em HTML/CSS com
// as fotos reais das peças. Nenhum WebGL aqui; o 3D continua na página da peça.
import { $, $$, CALMO, aviso, mostrarReserva, aviseMe, porNaSacola, lerFavs } from './ui.js';
import { whats, brl } from './config.js';
import { CORES, FORMATOS } from './dados.js';
import { achar, visiveis, de, canais, selo, precoHtml, precoFinal, nomeMarca, aoMudar } from './estoque.js';
import { PLANOGRAMA } from './planograma.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- nível gráfico ----------
   universal: tudo estático (movimento reduzido, economia de dados ou aparelho modesto)
   essencial: profundidade leve e a animação de pegar a peça */
const modesto = CALMO || navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);
const NIVEL = new URLSearchParams(location.search).get('grafico') || (modesto ? 'universal' : 'essencial');
document.documentElement.dataset.grafico = NIVEL;
const ANIMA = NIVEL !== 'universal';

/* ---------- foto de prateleira ---------- */
function variante(p, pedida) {
  if (pedida) return pedida;
  if (p.marca === 'illesteva') return 'frente';
  if (p.fotos.some((f) => f.includes('armacao'))) return 'tres-quartos';
  if (p.fotos[0].includes('img/light/')) return 'kit';
  return 'livre';
}
const fotoDe = (p, v) => (v === 'tres-quartos' ? p.fotos.find((f) => f.includes('armacao')) : p.fotos[0]);
// a foto do kit mostra caixa, estojo e óculos: na prateleira entra só o óculos
function enquadrar(img) {
  const f = () => { const r = img.naturalHeight / img.naturalWidth; img.closest('.kq-foto-peca').style.setProperty('--prop', r.toFixed(4)); img.closest('.kq-foto-peca').dataset.kit = r > 0.8 ? 'alto' : 'baixo'; };
  if (img.complete && img.naturalWidth) f(); else img.addEventListener('load', f, { once: true });
}
// foto de estúdio com fundo que não é branco: vira um cartão, em vez de "flutuar" na prateleira
function fundo(img) {
  const f = () => { try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 8, 8); const d = x.getImageData(0, 0, 1, 1).data; if (Math.min(d[0], d[1], d[2]) < 236) img.closest('.kq-foto-peca').dataset.fundo = 'cor'; } catch { /* sem canvas: fica como está */ } };
  if (img.complete && img.naturalWidth) f(); else img.addEventListener('load', f, { once: true });
}
const preparar = (raiz) => { $$('.kq-foto-peca[data-v=kit] img', raiz).forEach(enquadrar); $$('.kq-foto-peca:not([data-v=kit]) img', raiz).forEach(fundo); };
const nomeCurto = (p) => (p.marca === 'illesteva' ? p.nome.replace(/^ILLESTEVA\s+/i, '') : p.nome.replace(/\s+—\s+(Leitura|Sol)$/, ''));
const usoDe = (p) => (p.tipo === 'sol' ? 'Sol' : p.tipo === 'leitura' ? 'Leitura' : 'Receituário');

/* ---------- planograma -> prateleiras ---------- */
function resolver(pr) {
  if (pr.regra) return visiveis().filter((p) => de(p.id)[pr.regra]).slice(0, pr.limite || 12).map((p) => ({ p, v: variante(p) }));
  return [...pr.itens].filter((i) => i.publicado !== false).sort((a, b) => a.pos - b.pos || a.prioridade - b.prioridade)
    .map((i) => ({ p: achar(i.sku), v: i.variante })).filter((x) => x.p && !de(x.p.id).oculto).map((x) => ({ p: x.p, v: variante(x.p, x.v) }));
}
function peca({ p, v }) {
  const s = selo(p.id);
  return `<li class="kq-peca" data-id="${p.id}">
    <a href="produto.html?id=${p.id}" data-pegar="${p.id}" aria-label="${esc(nomeMarca(p))}, ${esc(p.nome)}, ${brl(precoFinal(p))}. ${esc(s.texto)}">
      <span class="kq-foto-peca" data-v="${v}"><img src="${fotoDe(p, v)}" alt="" loading="lazy" decoding="async" width="400" height="200"></span>
      <span class="kq-etiqueta"><b>${esc(nomeCurto(p))}</b><span>${usoDe(p)} · ${precoHtml(p)}</span><i class="${s.estado}">${esc(s.texto)}</i></span>
    </a></li>`;
}
function desenhar() {
  const lista = $('#kq-lista'), foco = document.activeElement?.dataset?.pegar;
  const rolagens = Object.fromEntries($$('.kq-trilho', lista).map((t) => [t.id, t.scrollLeft]));
  lista.innerHTML = PLANOGRAMA.expositores.map((ex) => {
    const prs = ex.prateleiras.map((pr) => ({ pr, itens: resolver(pr) })).filter((x) => x.itens.length);
    if (!prs.length) return '';
    return `<article class="kq-expositor" id="expositor-${ex.id}" aria-labelledby="t-${ex.id}">
      <header class="kq-letreiro"><h2 id="t-${ex.id}">${esc(ex.nome)}</h2><p>${esc(ex.descricao || '')}</p></header>
      ${prs.map(({ pr, itens }) => `<section class="kq-prateleira" aria-labelledby="t-${pr.id}">
        <header><h3 id="t-${pr.id}">${esc(pr.titulo)} <small>${itens.length} ${itens.length === 1 ? 'peça' : 'peças'}</small></h3>
          <span class="kq-setas"><button type="button" data-rolar="-1" aria-controls="${pr.id}" aria-label="Peças anteriores de ${esc(pr.titulo)}">←</button><button type="button" data-rolar="1" aria-controls="${pr.id}" aria-label="Próximas peças de ${esc(pr.titulo)}">→</button></span>
          <a class="kq-ver" href="${pr.catalogo}">Ver no catálogo</a></header>
        <ul class="kq-trilho" id="${pr.id}" tabindex="-1">${itens.map(peca).join('')}</ul>
      </section>`).join('')}
    </article>`;
  }).join('') || '<p class="kq-carregando">Nenhuma peça publicada. <a href="colecao.html">Abrir o catálogo</a>.</p>';
  preparar(lista);
  for (const t of $$('.kq-trilho', lista)) { if (rolagens[t.id]) t.scrollLeft = rolagens[t.id]; setas(t); t.addEventListener('scroll', () => setas(t), { passive: true }); }
  if (foco) $(`[data-pegar="${foco}"]`, lista)?.focus();
  $('#kq-atalhos').innerHTML = PLANOGRAMA.expositores.filter((ex) => $(`#expositor-${ex.id}`)).map((ex) => `<a href="#expositor-${ex.id}">${esc(ex.nome)}</a>`).join('');
  marcarMesa();
}
function setas(t) {
  const [a, b] = $$('[data-rolar]', t.parentElement), max = t.scrollWidth - t.clientWidth;
  a.disabled = t.scrollLeft < 4; b.disabled = t.scrollLeft > max - 4; t.parentElement.classList.toggle('cabe', max < 4);
}
$('#kq-lista').addEventListener('click', (e) => {
  const r = e.target.closest('[data-rolar]');
  if (r) { const t = $('#' + r.getAttribute('aria-controls')); t.scrollBy({ left: +r.dataset.rolar * t.clientWidth * 0.8, behavior: ANIMA ? 'smooth' : 'auto' }); return; }
  const a = e.target.closest('[data-pegar]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; // ctrl+clique abre a página da peça
  e.preventDefault(); pegar(a.dataset.pegar, a);
});

/* ---------- PICK UP: pegar a peça da prateleira ---------- */
let aberta = null, origem = null;
function pegar(id, de_onde, comHistorico = true) {
  const p = achar(id); if (!p) return;
  fecharPickup(false);
  aberta = id; origem = de_onde || $(`[data-pegar="${id}"]`);
  const v = variante(p), s = de(p.id), c = CORES[p.cor], f = FORMATOS[p.formato], naLoja = s.cj + s.ig > 0;
  const linhaLeitura = p.marca === 'propria' && p.tipo === 'leitura';
  const principal = fotoDe(p, v);
  const vistas = [{ src: principal, v, rot: 'Só a armação' }, ...p.fotos.filter((ft) => v === 'kit' || ft !== principal).map((ft) => ({ src: ft, v: ft.includes('armacao') ? 'tres-quartos' : 'inteira', rot: ft === p.fotos[0] && p.marca === 'propria' ? 'Com caixa e estojo' : 'Outra foto' }))];
  const fatos = [['Marca', nomeMarca(p)], ['Para', usoDe(p)], f && ['Desenho', f.nome], c && ['Cor', c.nome], p.codigo && ['Código', p.codigo]].filter(Boolean);
  const el = document.createElement('div'); el.className = 'kq-pickup'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'kq-pk-nome');
  el.innerHTML = `<div class="kq-pk-fundo" data-fechar></div>
    <div class="kq-pk-caixa">
      <button type="button" class="kq-pk-x" data-fechar aria-label="Devolver à prateleira">×</button>
      <div class="kq-pk-palco">
        <span class="kq-foto-peca grande" data-v="${v}"><img src="${fotoDe(p, v)}" alt="${esc(p.nome)}" width="800" height="400"></span>
        ${vistas.length > 1 ? `<div class="kq-pk-fotos">${vistas.map((x, i) => `<button type="button" data-foto="${x.src}" data-fv="${x.v}" aria-pressed="${i === 0}" aria-label="${x.rot}"><img src="${x.src}" alt="" loading="lazy" width="80" height="60"></button>`).join('')}</div>` : ''}
      </div>
      <div class="kq-pk-info">
        <p class="olho">${esc(nomeMarca(p))} · ${usoDe(p)}</p>
        <h2 id="kq-pk-nome">${esc(p.nome)}</h2>
        <p class="kq-pk-preco">${precoHtml(p)}</p>
        <dl class="kq-pk-fatos">${fatos.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
        <ul class="kq-pk-onde" aria-label="Onde tem hoje">${canais(p.id).map((x) => `<li class="${x.estado}"><i></i><b>${x.curto}</b><span>${x.texto}</span></li>`).join('')}</ul>
        <div class="kq-pk-acoes">
          ${naLoja ? '<button type="button" class="btn whats largo" data-a="reservar">Reservar para experimentar</button>' : '<button type="button" class="btn cheio largo" data-a="avise">Avise-me quando chegar</button>'}
          ${linhaLeitura ? `<a class="btn cheio largo" href="produto.html?id=${p.id}">Escolher o grau e comprar</a>` : `<button type="button" class="btn cheio largo" data-a="sacola" ${s.on ? '' : 'disabled'}>${s.on ? 'Adicionar à sacola' : 'Indisponível on-line'}</button>`}
        </div>
        <div class="kq-pk-mais">
          <button type="button" data-fav="${p.id}" aria-pressed="${lerFavs().includes(p.id)}"><span>Favoritar</span></button>
          <button type="button" data-a="mesa" aria-pressed="${mesa().includes(p.id)}"><span>${mesa().includes(p.id) ? 'Está na mesa' : 'Pôr na mesa'}</span></button>
          <a href="${whats(`Olá! Estou no quiosque digital e queria saber mais sobre:\n• ${p.nome}${p.codigo ? ` (cód. ${p.codigo})` : ''}`)}" target="_blank" rel="noopener">Perguntar no WhatsApp <span aria-hidden="true">↗</span></a>
          <a href="produto.html?id=${p.id}">${p.marca === 'propria' && f ? 'Página da peça e giro 360°' : 'Página da peça'}</a>
        </div>
        <p class="nota">Demonstração: quantidades e sacola não são reais.</p>
      </div>
    </div>`;
  document.body.append(el); document.documentElement.classList.add('travado');
  preparar(el);
  $('#expositores').classList.add('pegando'); origem?.closest('.kq-peca')?.classList.add('pega');
  if (comHistorico) history.pushState({ peca: id }, '', `#peca=${id}`);
  requestAnimationFrame(() => el.classList.add('on'));
  voar(origem, el);
  $('.kq-pk-x', el).focus({ preventScroll: true });
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-fechar]')) { fecharPickup(); return; }
    const ft = e.target.closest('[data-foto]');
    if (ft) { const g = $('.kq-foto-peca.grande', el); g.dataset.v = ft.dataset.fv; delete g.dataset.fundo; delete g.dataset.kit; $('img', g).src = ft.dataset.foto; preparar(el); $$('[data-foto]', el).forEach((b) => b.setAttribute('aria-pressed', b === ft)); return; }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'reservar') mostrarReserva(`Olá! Vi no quiosque digital e gostaria de reservar para experimentar:\n• ${p.nome}${p.codigo ? ` (cód. ${p.codigo})` : ''}\n${s.cj > 0 ? 'Podem separar para mim?' : 'Vi que está no acervo. Podem levar ao quiosque para eu experimentar?'}`, 'Reservar no quiosque');
    else if (a === 'avise') aviseMe(p.nome);
    else if (a === 'sacola') { porNaSacola({ id: p.id, grau: null, qtd: 1, presente: false }); aviso('Adicionado à sacola (demonstração).'); }
    else if (a === 'mesa') { alternarMesa(p.id); const b = e.target.closest('[data-a]'); b.setAttribute('aria-pressed', mesa().includes(p.id)); $('span', b).textContent = mesa().includes(p.id) ? 'Está na mesa' : 'Pôr na mesa'; }
  });
  // foco preso dentro do painel enquanto ele está aberto
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return; const fs = $$('a[href], button:not([disabled])', el); if (!fs.length) return;
    if (e.shiftKey && document.activeElement === fs[0]) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === fs[fs.length - 1]) { e.preventDefault(); fs[0].focus(); }
  });
}
// a foto "sai" da prateleira e pousa no palco; é enfeite: o painel já está pronto e clicável
function voar(de_onde, el) {
  const a = de_onde && $('.kq-foto-peca', de_onde), b = $('.kq-foto-peca.grande', el);
  if (!ANIMA || !a || !b.animate) return;
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); if (!ra.width || !rb.width) return;
  b.animate([{ transform: `translate(${ra.left - rb.left}px, ${ra.top - rb.top}px) scale(${ra.width / rb.width})`, opacity: 0.9 }, { transform: 'translateY(-10px) scale(1.03)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }],
    { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.catch(() => {});
  b.style.transformOrigin = '0 0'; setTimeout(() => { b.style.transformOrigin = ''; }, 540);
}
function fecharPickup(voltar = true) {
  const el = $('.kq-pickup'); if (!el) return;
  el.remove(); document.documentElement.classList.remove('travado');
  $('#expositores').classList.remove('pegando'); $$('.kq-peca.pega').forEach((x) => x.classList.remove('pega'));
  if (voltar && history.state?.peca) history.back(); else if (voltar && location.hash.startsWith('#peca=')) history.replaceState(null, '', location.pathname + location.search);
  (origem && document.contains(origem) ? origem : $(`[data-pegar="${aberta}"]`))?.focus({ preventScroll: true });
  aberta = null;
}
addEventListener('popstate', () => { const id = location.hash.startsWith('#peca=') ? location.hash.slice(6) : null; if (id && id !== aberta) pegar(id, null, false); else if (!id) fecharPickup(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('.kq-andar') && !$('.kq-pickup') && !$('.kq-mesa')) return; if ($('.kq-mesa')) fecharMesa(); else if ($('.kq-pickup') && !$('.folha')) fecharPickup(); } });

/* ---------- FRAME TABLE: a mesa ---------- */
const CH_MESA = 'visionari-demo-mesa';
const mesa = () => { try { return (JSON.parse(localStorage.getItem(CH_MESA)) || []).filter(achar); } catch { return []; } };
function gravarMesa(m) { try { localStorage.setItem(CH_MESA, JSON.stringify(m)); } catch { /* sem armazenamento */ } marcarMesa(); }
function marcarMesa() {
  const m = mesa(); $('#kq-mesa-n').textContent = m.length; $('#kq-mesa-btn').classList.toggle('tem', m.length > 0);
  $$('.kq-peca').forEach((li) => li.classList.toggle('na-mesa', m.includes(li.dataset.id)));
}
function alternarMesa(id) {
  const m = mesa(), i = m.indexOf(id);
  if (i >= 0) m.splice(i, 1); else { if (m.length >= 4) { aviso('A mesa comporta quatro armações. Tire uma para pôr outra.'); return; } m.push(id); }
  gravarMesa(m); aviso(i >= 0 ? 'Tirada da mesa.' : m.length === 1 ? 'Na mesa. Ponha mais uma para comparar.' : `Na mesa: ${m.length} armações.`);
}
function abrirMesa() {
  fecharMesa(); const ps = mesa().map(achar);
  const linha = (rot, fn) => `<tr><th scope="row">${rot}</th>${ps.map((p) => `<td>${fn(p)}</td>`).join('')}</tr>`;
  const el = document.createElement('div'); el.className = 'kq-mesa'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'kq-mesa-t');
  el.innerHTML = `<div class="kq-pk-fundo" data-fechar></div><div class="kq-mesa-caixa">
    <button type="button" class="kq-pk-x" data-fechar aria-label="Fechar a mesa">×</button>
    <p class="olho">A mesa</p><h2 id="kq-mesa-t">${ps.length ? 'Suas escolhas, lado a lado' : 'A mesa está vazia'}</h2>
    ${ps.length ? `<div class="kq-tampo" style="--n:${ps.length}">${ps.map((p) => { const v = variante(p); return `<figure><span class="kq-foto-peca" data-v="${v}"><img src="${fotoDe(p, v)}" alt="${esc(p.nome)}" width="400" height="200"></span>
        <figcaption><b>${esc(nomeCurto(p))}</b><span>${brl(precoFinal(p))}</span></figcaption>
        <button type="button" data-tirar="${p.id}" aria-label="Tirar ${esc(p.nome)} da mesa">×</button></figure>`; }).join('')}</div>
      ${ps.length < 2 ? '<p class="nota">Ponha pelo menos mais uma armação na mesa para comparar.</p>' : `<div class="kq-comp-rolo"><table class="kq-comp"><caption class="so-leitor">Comparação das armações que estão na mesa</caption>
        <thead><tr><td></td>${ps.map((p) => `<th scope="col">${esc(nomeCurto(p))}</th>`).join('')}</tr></thead><tbody>
        ${linha('Marca', (p) => esc(nomeMarca(p)))}${linha('Preço', (p) => brl(precoFinal(p)))}${linha('Para', usoDe)}
        ${linha('Desenho', (p) => FORMATOS[p.formato]?.nome || '—')}${linha('Cor', (p) => (CORES[p.cor] ? esc(CORES[p.cor].curto) : '—'))}
        ${linha('Onde tem hoje', (p) => canais(p.id).filter((c) => c.estado !== 'zero').map((c) => c.curto).join(', ') || 'Esgotado')}
        <tr><th scope="row">Escolher</th>${ps.map((p) => `<td><a class="btn cheio" href="produto.html?id=${p.id}">Esta</a> <button type="button" class="kq-fav" data-fav="${p.id}" aria-pressed="${lerFavs().includes(p.id)}">Favoritar</button></td>`).join('')}</tr>
        </tbody></table></div><p class="nota">Medidas e material ainda não estão no catálogo; entram na comparação quando a loja informar.</p>`}
      <a class="btn whats" target="_blank" rel="noopener" href="${whats(`Olá! Estou em dúvida entre estas armações:\n${ps.map((p) => `• ${p.nome}${p.codigo ? ` (cód. ${p.codigo})` : ''}`).join('\n')}\nPodem me ajudar a escolher?`)}">Pedir opinião da equipe ↗</a>`
    : '<p>Toque numa armação da prateleira e escolha "Pôr na mesa". Cabem até quatro.</p><button type="button" class="btn cheio" data-fechar>Voltar às prateleiras</button>'}
  </div>`;
  document.body.append(el); document.documentElement.classList.add('travado'); requestAnimationFrame(() => el.classList.add('on'));
  preparar(el); $('.kq-pk-x', el).focus({ preventScroll: true });
  el.addEventListener('click', (e) => { if (e.target.closest('[data-fechar]')) fecharMesa(); const t = e.target.closest('[data-tirar]'); if (t) { alternarMesa(t.dataset.tirar); abrirMesa(); } });
}
function fecharMesa() { const el = $('.kq-mesa'); if (!el) return; el.remove(); if (!$('.kq-pickup')) document.documentElement.classList.remove('travado'); $('#kq-mesa-btn').focus({ preventScroll: true }); }
$('#kq-mesa-btn').addEventListener('click', abrirMesa); $('#kq-abrir-mesa').addEventListener('click', abrirMesa);

/* ---------- LOJA EM PRIMEIRA PESSOA (baixa o 3D só quando a pessoa entra) ---------- */
let entrando = false;
async function andar() {
  if (entrando || $('.kq-andar')) return; entrando = true; const bs = $$('[data-andar]'); bs.forEach((b) => b.setAttribute('aria-busy', 'true'));
  try {
    const m = await import('./andar.js'); await document.fonts?.ready;
    m.abrir({ anima: ANIMA, aoPegar: (id) => pegar(id, null),
      expositores: PLANOGRAMA.expositores.map((ex) => ({ id: ex.id, nome: ex.nome, prateleiras: ex.prateleiras.map((pr) => ({ titulo: pr.titulo, itens: resolver(pr).map(({ p, v }) => ({ id: p.id, nome: nomeCurto(p), preco: brl(precoFinal(p)), valor: precoFinal(p), foto: fotoDe(p, v), v, modelo: p.marca === 'propria' && p.formato && ANIMA ? { formato: p.formato, cor: p.cor, lente: p.tipo } : null })) })).filter((x) => x.itens.length) })).filter((x) => x.prateleiras.length) });
  } catch (e) { $('.kq-andar')?.remove(); document.documentElement.classList.remove('andando'); aviso('Este aparelho não abriu a loja em 3D. As prateleiras continuam logo abaixo.'); }
  entrando = false; bs.forEach((b) => b.removeAttribute('aria-busy'));
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-andar]')) andar(); });

/* ---------- partida ---------- */
desenhar(); aoMudar(desenhar);
addEventListener('storage', (e) => { if (e.key === CH_MESA) marcarMesa(); });
if (location.hash.startsWith('#peca=')) pegar(location.hash.slice(6), null, false);
if (location.hash === '#andar') andar();
// profundidade leve na chegada (só no nível essencial): a foto anda mais devagar que a página
if (ANIMA) { const img = $('.kq-foto img'); let pedido = 0; addEventListener('scroll', () => { if (pedido) return; pedido = requestAnimationFrame(() => { pedido = 0; if (scrollY < innerHeight) img.style.transform = `translateY(${scrollY * 0.18}px) scale(${1.04 + scrollY / innerHeight * 0.05})`; }); }, { passive: true }); }
