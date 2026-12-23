// Liga a rolagem da página às filmagens, à foto dos talhões, ao celular e aos textos.
// "t" é o ponto da história: 0 = começo, 20 = fim.
const FORMAS = {"T1":["M576 163L700 143L860 115L960 70L1060 22L1160 4L1399 0L1399 673L993 673L842 500L675 300Z",[990,330]],"T2":["M166 372L180 300L218 200L322 156L552 157L660 295L464 340L445 332Z",[410,245]],"T3":["M474 349L662 308L822 505L598 612L540 470Z",[655,455]],"T4":["M545 40L570 28L700 26L728 3L845 3L943 45L800 90L660 112L620 118Z",[728,80]],"T5":["M2 428L445 342L590 612L500 672L2 672Z",[315,510]],"T6":["M700 597L838 522L962 673L740 673Z",[835,598]],"T7":["M350 105L390 60L525 42L592 112L555 138L450 150L362 128Z",[475,98]]}
const INFO = { T1: ['Milho', '#E0B43A', '8d', 'm'], T2: ['Soja', '#8BAA3C', '2d', 'o'], T3: ['Soja', '#8BAA3C', '14d', 'm'], T4: ['Trigo', '#D98E32', '11d', 'm'], T5: ['Café', '#8A5A3B', '5d', 'o'], T6: ['Feijão', '#B8453E', 'hoje', 'o'], T7: ['Couve-flor', '#7FC4B8', 'hoje', 'o'] }
const TOM = { o: '#B9F6A0', m: '#FFE27A' }, NS = 'http://www.w3.org/2000/svg'

const $ = (s) => document.querySelector(s), todos = (s) => [...document.querySelectorAll(s)], FIM = 20
const filme = $('#filme'), palco = $('#palco'), fone = $('#fone'), vidro = $('.vidro'), calmo = matchMedia('(prefers-reduced-motion:reduce)')
const limite = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k
const suave = (x) => { x = limite(x); return x * x * x * (x * (x * 6 - 15) + 10) }
const retrato = () => innerWidth <= 820 || innerHeight > innerWidth
const trecho = (l, t) => { let i = 0; while (i < l.length - 2 && t > l[i + 1].t) i++; return [l[i], l[i + 1], suave((t - l[i].t) / (l[i + 1].t - l[i].t))] }
const por = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.style[k] = v } }

// ── cenas ao fundo: entra em "de", sai em "ate"; jeito = como entra; z = zoom do começo ao fim
const CENAS = [
  { n: 'sol', v: 'sol', de: -1, ate: 1.3, z: [1, 1.14], sai: .55 },
  { n: 'terra', v: 'terra', de: .7, ate: 7.3, z: [1.09, 1] },
  { n: 'campo', v: 'campo', de: 9.95, ate: 13.35, z: [1.2, 1.19], sobe: 1, x: 9 },
  { n: 'galpao', de: 12.8, ate: 16.4, z: [1.2, 1.02], sobe: 1 },
  { n: 'gado', v: 'gado', de: 15.85, ate: 18.75, z: [1.07, 1], sobe: 1 },
  { n: 'fim', v: 'sol', de: 18.2, ate: 21, z: [1.12, 1], sobe: 1 },
].map((c) => { const el = $(`[data-cena=${c.n}]`); return { ...c, el, m: el.firstElementChild, filme: null } })
const MUDA = .55

function cenas(m) {
  for (const c of CENAS) {
    const ver = t > c.de && t < c.ate; por(c.el, 'visibility', ver ? 'visible' : 'hidden')
    if (c.v && t > c.de - 1.6 && t < c.ate + .5 && !c.filme && !calmo.matches && pronto) {
      const v = c.filme = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', '')
      v.addEventListener('playing', () => v.classList.add('toca')); v.src = `video/${c.v}${m ? '-m' : ''}.mp4`; c.m.append(v)
    }
    if (c.filme) { const quer = ver && !document.hidden && naTela; if (quer && c.filme.paused) c.filme.play().catch(() => {}); else if (!quer && !c.filme.paused) c.filme.pause() }
    if (!ver) continue
    const p = limite((t - Math.max(0, c.de)) / (c.ate - Math.max(0, c.de))), e = c.sobe ? suave((t - c.de) / MUDA) : 1
    por(c.m, 'transform', `translate3d(calc(${m ? 0 : c.x ?? 0}% + ${(ponteiro.sx * -14).toFixed(1)}px),${((1 - e) * 22 + ponteiro.sy * -.8).toFixed(2)}%,0) scale(${mix(c.z[0], c.z[1], p).toFixed(4)})`)
    if (c.sobe) por(c.el, 'clipPath', `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`)
    if (c.sai) por(c.el, 'opacity', String(1 - suave((t - c.ate + c.sai) / c.sai)))
  }
}

// ── celular: x e y do centro (0 a 1 da tela), giro, escala. c = computador, m = celular
const FONE = [
  { t: 3.2, c: [.74, .54, 0, 1.12], m: [.5, .64, 0, 1.1] },
  { t: 4, c: [.74, .54, 0, 1], m: [.5, .64, 0, 1] },
  { t: 6.4, c: [.74, .54, 0, 1], m: [.5, .64, 0, 1] },
  { t: 7.15, c: [.74, 1.6, 5, 1], m: [.5, 1.7, 0, 1] },
  { t: 8.7, c: [.86, 1.6, 6, .84], m: [.74, 1.7, 4, .62] },
  { t: 9.2, c: [.86, .56, 2, .84], m: [.76, 1.7, 4, .62] },
  { t: 9.9, c: [.86, .55, 2, .84], m: [.76, 1.7, 4, .62] },
  { t: 10.3, c: [.8, 1.6, 5, .92], m: [.5, 1.7, 0, .8] },
  { t: 11, c: [.79, .54, 2, .92], m: [.5, .8, 0, .86] },
  { t: 12.6, c: [.79, .53, 1, .92], m: [.5, .77, 0, .86] },
  { t: 13.2, c: [.76, 1.6, 6, .92], m: [.5, 1.7, 0, .8] },
  { t: 13.8, c: [.74, .54, -2, .92], m: [.5, .74, 0, .86] },
  { t: 15.6, c: [.74, .53, -1, .92], m: [.5, .72, 0, .86] },
  { t: 16.2, c: [.76, 1.6, 6, .92], m: [.5, 1.7, 0, .7] },
  { t: 16.9, c: [.8, .54, 2, .9], m: [.5, .82, 0, .8] },
  { t: 18, c: [.8, .53, 1, .9], m: [.5, .8, 0, .8] },
  { t: 18.6, c: [.8, 1.6, 5, .9], m: [.5, 1.7, 0, .7] },
]
const TELAS = { 'chrome-aplic': [3.2, 7.2], ficha: [5.2, 7.2], 'custo-t3': [7.2, 10.35], registrar2: [10.35, 11.75], offline: [11.75, 13.2], nota: [13.2, 14.75], estoque: [14.75, 16.2], gado: [16.2, 19] }

// ── talhões desenhados sobre a foto ──────────────────────────────────
const svg = $('#talhoes'), vivo = $('#mapa-vivo'), chao = $('#chao'), fora = $('#fora'), borda = $('#borda'), novo = (n) => document.createElementNS(NS, n)
const FOLHA = 'M-3000-3000H6000V6000H-3000Z'
const polis = Object.entries(FORMAS).map(([k, [d, c]], i) => {
  const path = novo('path'), g = novo('g'), nome = novo('text'), sub = novo('text')
  path.setAttribute('d', d); path.setAttribute('pathLength', 1); path.style.fill = INFO[k][1]; sub.setAttribute('class', 's'); sub.textContent = INFO[k][0]
  g.append(nome, sub); $('#polis').append(path); $('#nomes').append(g)
  path.addEventListener('click', () => { if (t > 2.9 && t < 6.5) { escolhido = k; tEscolha = t; pedir() } })
  return { k, i, path, g, nome, sub, c }
})
$('#recorte path').setAttribute('d', FORMAS.T3[0]); borda.setAttribute('d', FORMAS.T3[0])
const camadas = todos('#camadas rect'), etiquetas = todos('#custos span'), soma = $('#soma'), VAL = [10260, 10150, 10092]
const TOPO = 308, BASE = 612, DEITADO = 90 // no celular a foto gira para caber em pé
let escolhido = null, tEscolha = 0, fichaAtual = 'T3'

// menor zoom em que a foto cobre a tela toda, com o ponto (x,y) dela no lugar (px,py) da tela
function cobrir(x, y, px, py, r) {
  const [e, d, c, b] = r ? [675 - y, y, x - 100, 1300 - x] : [x - 100, 1300 - x, y, 675 - y]
  return Math.max(px / e, (W - px) / d, py / c, (H - py) / b)
}
// r = 90 leva (x,y) para (-y,x)
function mapa(m, f) {
  const ver = t > 1.95 && t < 10.55; por(vivo, 'visibility', ver ? 'visible' : 'hidden'); por($('#custos'), 'visibility', t > 7 && t < 10.2 ? 'visible' : 'hidden'); if (!ver) return
  por(vivo, 'opacity', String(suave((t - 1.95) / .5)))
  const g0 = m ? DEITADO : 0, px = W / 2, py = H / 2
  // 1: a foto toda na tela
  const A = { x: 700, y: 337, px, py, r: g0 }; A.s = cobrir(700, 337, px, py, g0) * mix(1.16, 1, suave((t - 1.95) / 1.3))
  // 2: a foto dentro do celular
  const B = { x: 700, y: 345, px: f.x, py: f.y, r: DEITADO, s: f.lw / 620 }
  // 3: de perto, um talhão só
  const C = { x: 648, y: 462, px: m ? W * .5 : W * .6, py: m ? H * .63 : H * .53, r: g0 }; C.s = Math.max(cobrir(C.x, C.y, C.px, C.py, g0), (m ? Math.min(W * .86 / 310, H * .5 / 350) : H * .66 / 310)) * mix(1, 1.05, limite((t - 7) / 3))
  const entra = suave((t - 3.2) / .8), volta = suave((t - 6.45) / .85), dentro = entra * (1 - volta)
  const a = t < 6 ? A : C, k = dentro, L = (n) => mix(a[n], B[n], k); let s = Math.exp(mix(Math.log(a.s), Math.log(B.s), k)); const r = L('r') * Math.PI / 180
  const X = L('x'), Y = L('y'), PX = L('px'), PY = L('py'), jan = [mix(0, f.x - f.lw / 2, k), mix(0, f.y - f.lh / 2, k), mix(W, f.x + f.lw / 2, k), mix(H, f.y + f.lh / 2, k)]
  // enquanto gira, aproxima o bastante para a foto nunca deixar canto vazio
  for (const wx of [jan[0], jan[2]]) for (const wy of [jan[1], jan[3]]) {
    const lx = Math.cos(r) * (wx - PX) + Math.sin(r) * (wy - PY), ly = Math.cos(r) * (wy - PY) - Math.sin(r) * (wx - PX)
    s = Math.max(s, lx > 0 ? lx / (1400 - X) : -lx / X, ly > 0 ? ly / (675 - Y) : -ly / Y)
  }
  const cs = Math.cos(r) * s, sn = Math.sin(r) * s, ox = PX - (cs * X - sn * Y), oy = PY - (sn * X + cs * Y)
  chao.style.transform = `matrix(${cs / 2},${sn / 2},${-sn / 2},${cs / 2},${ox},${oy})`
  // a janela fecha da tela inteira até o vidro do celular
  por(vivo, 'clipPath', k > 0 ? `inset(${jan[1].toFixed(1)}px ${(W - jan[2]).toFixed(1)}px ${(H - jan[3]).toFixed(1)}px ${jan[0].toFixed(1)}px round ${mix(0, f.raio, k).toFixed(1)}px)` : 'none')
  const nasce = (t - 2.45) / .85, dias = t > 4.05, custo = suave((t - 6.7) / .6), sel = f.sel, traco = 1 / s
  let d = FOLHA
  for (const o of polis) {
    const q = limite(nasce * 1.9 - o.i * .15); d += custo > .5 ? (o.k === 'T3' ? FORMAS.T3[0] : '') : FORMAS[o.k][0]
    o.path.style.strokeDashoffset = 1 - q; o.path.style.strokeWidth = (sel === o.k ? 4 : 2.6) * traco; o.path.style.fillOpacity = limite(q * 2 - 1) * .56 * (1 - custo); o.path.style.strokeOpacity = q > 0 ? 1 - custo : 0
    o.path.style.pointerEvents = q === 1 && !custo ? 'auto' : 'none'; o.path.classList.toggle('sel', sel === o.k && !custo)
    o.g.setAttribute('transform', `translate(${o.c[0]} ${o.c[1]}) rotate(${-r * 180 / Math.PI}) scale(${traco})`); o.g.style.opacity = limite(q * 3 - 2) * (1 - custo)
    o.nome.setAttribute('y', dias ? 6 : 0); o.sub.setAttribute('y', 15); o.nome.textContent = dias ? INFO[o.k][2] : o.k; o.nome.style.fill = dias ? TOM[INFO[o.k][3]] : '#fff'; o.sub.style.opacity = dias ? 0 : 1
  }
  fora.setAttribute('d', d); fora.style.opacity = Math.max(limite(nasce) * .3 * (1 - dentro), custo * .62)
  borda.style.strokeWidth = 3 * traco; borda.style.opacity = custo
  // o custo enche o talhão, produto por produto
  const enche = VAL.map((_, i) => suave((t - 7.45 - i * .42) / .42)), faixaH = (BASE - TOPO) / 3
  let total = 0
  camadas.forEach((c, i) => {
    // no computador as faixas sobem; no celular a foto está deitada e elas andam no outro eixo
    const n = enche[i], tam = m ? 348 / 3 : faixaH; total += VAL[i] * n
    const at = m ? { x: 822 - tam * (i + n), y: 0, width: tam * n + 1, height: 675 } : { x: 0, y: BASE - tam * (i + n), width: 1400, height: tam * n + 1 }
    for (const p in at) c.setAttribute(p, Math.max(0, at[p])); c.style.opacity = n > 0 ? .78 : 0
    const cx = m ? 822 - tam * (i + .5) : [652, 652, 622][i], cy = m ? [487, 450, 445][i] : BASE - tam * (i + .5), e = etiquetas[i]
    por(e, 'opacity', String(limite(n * 2 - 1) * limite((10.1 - t) / .2)))
    e.style.transform = `translate(${(cs * cx - sn * cy + ox).toFixed(1)}px,${(sn * cx + cs * cy + oy).toFixed(1)}px) translate(-50%,-50%)`
  })
  soma.textContent = 'R$ ' + Math.round(total).toLocaleString('pt-BR')
}

const telas = todos('[data-tela]'), ficha = $('#ficha')
function celular(m) {
  const [A, B, k] = trecho(FONE, t), a = m ? A.m : A.c, b = m ? B.m : B.c, noMapa = t > 3.2 && t < 7.2, h = alturaFone, w = larguraFone
  const e = mix(a[3], b[3], k); let x = mix(a[0], b[0], k) * W, y = mix(a[1], b[1], k) * H
  if (!m) x = limite(x, W * .36 + w / 2, W - w / 2 - 14)
  if (!noMapa) { x += ponteiro.sx * 12; y += ponteiro.sy * 8 }
  const tocou = escolhido && Math.abs(t - tEscolha) < .45 && t < 6.5; if (escolhido && !tocou) escolhido = null
  const sel = escolhido ?? (t > 5.15 && t < 7.2 ? 'T3' : null), aberta = escolhido && t > 3.9 ? 1 : suave((t - 5.55) / .35)
  // onde a foto encaixa: acompanha o celular só até ele começar a sair
  const fx = m ? .5 * W : limite(.74 * W, W * .36 + w / 2, W - w / 2 - 14), f = { x: fx, y: (m ? .64 : .54) * H, lw: w - 2 * folga, lh: h - 2 * folga, raio: raioVidro, sel }
  const ver = t > 3.2 && t < 18.6 && y - h * e / 2 < H; por(fone, 'visibility', ver ? 'visible' : 'hidden')
  if (ver) {
    por(fone, 'opacity', String(t < 4.05 ? suave((t - 3.55) / .45) : 1))
    fone.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px,0) rotate(${mix(a[2], b[2], k).toFixed(2)}deg) scale(${e.toFixed(3)})`
    fone.classList.toggle('furado', noMapa)
    if (sel && sel !== fichaAtual) { fichaAtual = sel; ficha.src = `img/ficha${sel[1]}.webp` }
    for (const i of telas) {
      const n = i.dataset.tela, [p, q] = TELAS[n]
      if (n === 'ficha') { por(i, 'opacity', sel && noMapa ? '1' : '0'); por(i, 'clipPath', `inset(${(100 - 78.5 * aberta).toFixed(1)}% 0 0 0)`); por(i, 'translate', `0 ${((1 - aberta) * 60).toFixed(1)}%`); continue }
      por(i, 'opacity', String(n === 'chrome-aplic' ? (noMapa ? 1 : 0) : t > p && t <= q ? limite((t - p) / .12) : t > q && t < q + .14 ? 1 : 0))
    }
  }
  return f
}

const falas = todos('.fala').map((el) => ({ el, de: +el.dataset.de, ate: +el.dataset.ate }))
function textos(m) {
  let v = 0
  for (const f of falas) {
    const o = f.de < 0 ? limite((f.ate - t) / .3) : limite((t - f.de) / .22) * limite((f.ate - t) / .22), y = f.de < 0 ? (o - 1) * 60 : t < f.de + .3 ? (1 - o) * 36 : (o - 1) * 36
    por(f.el, 'opacity', String(o)); por(f.el, 'visibility', o > 0 ? 'visible' : 'hidden'); por(f.el, 'transform', `translateY(${y.toFixed(1)}px)`)
    if (f.de > 0) v = Math.max(v, o)
  }
  // o fundo escurece de vez quando o mapa já está dentro do celular
  const noFone = suave((t - 3.2) / .8) * (1 - suave((t - 6.45) / .85))
  $('#veu').style.setProperty('--veu', t > 18.4 ? 0 : t < 1 ? 0 : v * (t > 2.2 && t < 3.6 ? .7 : 1)); por($('#escuro'), 'opacity', String(noFone * .3))
  // o aviso fica no começo e volta sempre que a pessoa para de rolar no meio do caminho
  role.classList.toggle('ver', t < .15 || (parado && t < 19.3)); role.classList.toggle('comeco', t < .15); por($('#trilho'), 'opacity', t < .15 ? '0' : '1')
}

// ── rolagem ──────────────────────────────────────────────────────────
let t = 0, alvo = 0, W = 1, H = 1, alturaFone = 1, larguraFone = 1, folga = 0, raioVidro = 0, ultimo = 0, pedido = false, naTela = true, pronto = false
const ponteiro = { x: 0, y: 0, sx: 0, sy: 0 }
if (matchMedia('(hover:hover)').matches && !calmo.matches) addEventListener('pointermove', (e) => { ponteiro.x = e.clientX / innerWidth - .5; ponteiro.y = e.clientY / innerHeight - .5; pedir() }, { passive: true })

function medir() {
  W = palco.clientWidth; H = palco.clientHeight; alturaFone = fone.offsetHeight; larguraFone = fone.offsetWidth; folga = parseFloat(getComputedStyle(fone).paddingTop); raioVidro = parseFloat(getComputedStyle(vidro).borderTopLeftRadius)
  todos('.ancora').forEach((a) => { a.style.top = `${a.dataset.t / FIM * (filme.offsetHeight - H)}px` }); aoRolar()
}
function aoRolar() {
  const r = filme.getBoundingClientRect(), raiz = document.documentElement.classList
  parado = false; clearTimeout(espera); espera = setTimeout(() => { parado = true; pedir() }, 2600); $('#trilho i').style.scale = `1 ${limite(-r.top / (filme.offsetHeight - H)).toFixed(4)}`
  raiz.toggle('solido', r.bottom < 60); raiz.toggle('rolou', scrollY > innerHeight * .7); naTela = r.bottom > 0
  alvo = limite(-r.top / (filme.offsetHeight - H)) * FIM; pedir()
}
const role = $('#role'); let parado = false, espera = 0
// tocar no aviso também anda até a próxima cena
const PARADAS = [1.55, 3, 4.6, 6, 9.6, 11.4, 14.2, 17.2, 19.5]
role.addEventListener('click', () => { const p = PARADAS.find((x) => x > alvo + .1) ?? FIM; scrollTo({ top: scrollY + filme.getBoundingClientRect().top + p / FIM * (filme.offsetHeight - H), behavior: calmo.matches ? 'auto' : 'smooth' }) })
function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(quadro) } }
function quadro(agora) {
  pedido = false
  const dt = Math.min(.1, (agora - ultimo) / 1000 || .016); ultimo = agora
  t += (alvo - t) * (calmo.matches ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(alvo - t) < .0005) t = alvo
  const p = 1 - Math.exp(-dt * 4); ponteiro.sx += (ponteiro.x - ponteiro.sx) * p; ponteiro.sy += (ponteiro.y - ponteiro.sy) * p
  const m = retrato(); textos(m); cenas(m); mapa(m, celular(m))
  if (t !== alvo || Math.abs(ponteiro.x - ponteiro.sx) + Math.abs(ponteiro.y - ponteiro.sy) > .002) pedir()
}
addEventListener('scroll', aoRolar, { passive: true }); addEventListener('resize', medir); document.addEventListener('visibilitychange', () => { ultimo = performance.now(); pedir() })
medir()
const depois = () => { pronto = true; telas.forEach((i) => { i.src = `img/${i.dataset.tela === 'ficha' ? 'ficha3' : i.dataset.tela}.webp` }); document.documentElement.classList.add('pronto'); medir() }
document.readyState === 'complete' ? depois() : addEventListener('load', depois)
