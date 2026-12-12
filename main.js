'use strict'
const $ = (s) => document.querySelector(s),
  el = (tag, cls, txt) => {
    const e = document.createElement(tag)
    e.className = cls || ''
    if (txt != null) e.textContent = txt
    return e
  }
const add = (p, ...e) => {
    p.append(...e.filter((x) => x != null))
    return p
  },
  row = (...x) => add(el('div', 'row'), ...x)
const text = (t, c = '') => el('p', c, t),
  ar = (t) => {
    let e = text(t, 'ar')
    e.lang = 'ar'
    e.dir = 'rtl'
    return e
  }
const colors = ['#073947', '#007571', '#be313c', '#8445a5', '#d58408', '#235ab5']
const names = ['Kemeja', 'Celana panjang', 'Rok', 'Jaket', 'Sepatu', 'Gaun']
const words = names.map((_, i) => VOICE['w' + i][2]),
  phrase = (i) => VOICE['s' + i][2],
  question = (i) => VOICE['q' + i][2]
const all = [0, 1, 2, 3, 4, 5],
  ids = ['kimi', 'pants', 'skirt', 'jacket', 'shoes', 'gown']
const shuffle = (a) => {
  let b = [...a]
  for (let i = b.length - 1; i; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const sceneNames = [
  '',
  'Lemari Ajaibku',
  'Peta Petualangan',
  'Lulu Bersin',
  'Negeri Label',
  'Lembah Suara Ajaib',
  'Istana Tiga Pintu',
  'Kota Busana Ajaib',
  'Bengkel Label',
  'Studio Komik',
  'Festival Lemari Ajaib',
]
const iconPaths = {
  home: 'M3 11L12 3l9 8v10h-7v-7h-4v7H3Z',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',
  player: 'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 21a9 7 0 0 1 18 0',
  book: 'M2 4q5-2 10 1 5-3 10-1v16q-5-2-10 1-5-3-10-1ZM12 5v16',
  game: 'M5 6h14q2 0 3 11c0 3-3 4-7-1H9c-4 5-7 4-7 1Q3 6 5 6ZM6 11h4M8 9v4M15 11h.1M18 10h.1',
  gear: 'M3 6h4m5 0h9M3 18h9m5 0h4M12 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM17 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  cap: 'M2 9l10-5 10 5-10 5Zm4 3v5q6 5 12 0v-5m4-3v9',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  speaker: 'M3 9h4l6-5v16l-6-5H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
  lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  down: 'M12 3v12m-6-6 6 6 6-6M3 15v6h18v-6',
  edit: 'M4 15 16 3l5 5L9 20l-6 1ZM13 6l5 5',
  reset: 'M3 5v6h6M4 11a8 8 0 1 1 1 6',
}
function ico(id) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  e.setAttribute('class', 'ico')
  e.setAttribute('viewBox', '0 0 24 24')
  e.setAttribute('aria-hidden', 'true')
  const p = document.createElementNS(e.namespaceURI, 'path')
  p.setAttribute('d', iconPaths[id])
  e.append(p)
  return e
}
function btn(t, fn, cls = '', ic) {
  const b = el('button', 'btn ' + cls, t)
  if (ic) b.prepend(ico(ic))
  b.type = 'button'
  b.onclick = fn
  return b
}
function card(...items) {
  return add(el('div', 'card stack'), ...items)
}
const STORE = 'lemari.v1'
function blank(n = 'Pemain 1') {
  return {
    name: n,
    stars: 0,
    chapter: 0,
    story: 0,
    order: [0, 4, 1, 3, 2, 5],
    matched: 0,
    errs: [0, 0, 0, 0, 0, 0],
    listen: 0,
    palace: 0,
    wear: 0,
    trace: 0,
    art: { hero: 0, item: 3, bg: 1, answer: phrase(3) },
    marks: [null, null, null, null, null],
    work: {},
    seen: false,
    coins: 0,
    owned: [],
    decor: [],
    avatar: 0,
  }
}
let profiles = { index: 0, players: [blank()] },
  stored = true
try {
  const raw = JSON.parse(localStorage.getItem(STORE))
  if (raw?.players?.[raw.index]) profiles = raw
} catch {
  stored = false
}
let P = profiles.players[profiles.index]
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(profiles))
    stored = true
  } catch {
    stored = false
    flash('Memori perangkat penuh. Simpan karya sebelum menutup permainan.')
  }
}
let screenNo = 1,
  token = 0,
  noticeTimer,
  alertTimer,
  afterClose = null,
  focusBefore,
  modalID = 0,
  offlineReady = false
const scene = $('#scene'),
  root = $('#interactive'),
  dlg = $('#dialog'),
  mobile = el('aside')
mobile.id = 'mobile'
$('#frame').after(mobile)
function flash(t, ms = 3000) {
  const e = $('#alert')
  e.textContent = t
  e.hidden = false
  clearTimeout(alertTimer)
  alertTimer = setTimeout(() => (e.hidden = true), ms)
}
function notice(t, ms = 2300) {
  const e = $('#notice')
  e.textContent = t
  e.hidden = false
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (e.hidden = true), ms)
}
function modal(title, wide = false) {
  if (dlg.hidden) focusBefore = document.activeElement
  cleanup()
  snd.stop()
  modalID++
  dlg.replaceChildren()
  dlg.hidden = false
  $('#app').inert = true
  const h = el('h2', '', title)
  h.id = 'dialogTitle'
  const exit = btn('×', () => closeDialog())
  exit.className = 'close'
  exit.setAttribute('aria-label', 'Tutup')
  const body = el('div', 'content'),
    panel = add(
      el('section', 'panel' + (wide ? ' wide' : '')),
      add(el('div', 'dhead'), h, exit),
      body,
    )
  dlg.append(panel)
  exit.focus({ preventScroll: true })
  return body
}
function cleanup() {
  if (afterClose) {
    let fn = afterClose
    afterClose = null
    fn()
  }
}
function closeDialog() {
  if (dlg.hidden) return
  cleanup()
  snd.stop()
  modalID++
  dlg.hidden = true
  dlg.replaceChildren()
  $('#app').inert = false
  if (focusBefore?.isConnected) focusBefore.focus({ preventScroll: true })
}
function confirmBox(title, msg, run) {
  const b = modal(title)
  add(
    b,
    text(msg),
    row(
      btn('Kembali', closeDialog, 'light'),
      btn('Ya, lanjut', () => {
        closeDialog()
        run()
      }),
    ),
  )
}
function pos(e, x, y, w, h) {
  Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' })
  return e
}
function layer(x, y, w, h, c = '', t) {
  const e = pos(el('div', 'layer ' + c, t), x, y, w, h)
  root.append(e)
  return e
}
function hit(t, x, y, w, h, fn, cls = '') {
  const b = pos(el('button', 'hit ' + cls), x, y, w, h)
  b.setAttribute('aria-label', t)
  b.title = t
  b.onclick = fn
  root.append(b)
  return b
}
function action(t, x, y, w, h, fn) {
  let b = hit(t, x, y, w, h, fn, 'shine')
  b.textContent = t
  return b
}
function quick(t, fn, ic) {
  const b = btn(t, fn, '', ic)
  mobile.append(b)
  return b
}
function tip(t) {
  mobile.append(text(t, 'instruction'))
}
function rerender() {
  root.replaceChildren()
  mobile.replaceChildren()
  paint[screenNo]()
  updateDock()
  fit()
}
function fit() {
  const app = $('#app'),
    f = $('#frame'),
    s = getComputedStyle(app)
  const w = app.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)
  const h =
    app.clientHeight -
    parseFloat(s.paddingTop) -
    parseFloat(s.paddingBottom) -
    $('#dock').offsetHeight -
    mobile.offsetHeight -
    (parseFloat(s.gap) || 0) * 2
  const k = Math.max(0.05, Math.min(w / 1672, h / 941))
  f.style.width = k * 1672 + 'px'
  f.style.height = k * 941 + 'px'
  f.style.setProperty('--scale', k)
}
const pictures = new Map()
function pic(n) {
  if (!pictures.has(n)) {
    const im = new Image()
    im.src = 'art/' + n + '.png'
    pictures.set(n, im)
  }
  return pictures.get(n)
}
async function ready(n) {
  const im = pic(n)
  if (!im.naturalWidth) await im.decode()
  return im
}
const crops = [
  [975, 586, 205, 223],
  [751, 581, 201, 229],
  [750, 354, 201, 192],
  [979, 352, 203, 194],
  [1203, 354, 208, 193],
  [1206, 580, 202, 232],
]
function canvas(w, h) {
  const c = el('canvas')
  c.width = w
  c.height = h
  return c
}
function drawItem(c, i) {
  const draw = (im) => {
    const a = c.getContext('2d')
    a.drawImage(im, ...crops[i], 0, 0, c.width, c.height)
  }
  const im = pic(4)
  if (im.naturalWidth) draw(im)
  else
    ready(4)
      .then(draw)
      .catch(() => {})
}
function thumb(i) {
  let e = el('span', 'thumb'),
    c = canvas(214, 214)
  e.setAttribute('role', 'img')
  e.setAttribute('aria-label', names[i])
  drawItem(c, i)
  e.append(c)
  return e
}
function option(i, fn, show = true) {
  const e = btn('', fn)
  e.className = 'choice'
  e.setAttribute('aria-label', names[i])
  if (show) e.append(thumb(i))
  return e
}
function tile(i, x, y, w, h) {
  let e = layer(x, y, w, h, 'tile')
  const c = canvas(236, 236)
  e.append(c)
  drawItem(c, i)
  return e
}
function pictureButtons(list, fn) {
  const g = el('div', 'grid three')
  list.forEach((i, k) => g.append(option(i, () => fn(i, k))))
  return g
}
function localPoint(e, elem) {
  const b = elem.getBoundingClientRect()
  return [
    ((e.clientX - b.left) * elem.width) / b.width,
    ((e.clientY - b.top) * elem.height) / b.height,
  ]
}
function draggable(b, txt, drop) {
  b.classList.add('grab')
  let ghost,
    sx,
    sy,
    moved = false,
    over
  b.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    sx = e.clientX
    sy = e.clientY
    moved = false
    b.setPointerCapture(e.pointerId)
  }
  b.onpointermove = (e) => {
    if (!b.hasPointerCapture(e.pointerId) || Math.hypot(sx - e.clientX, sy - e.clientY) < 7) return
    if (!ghost) {
      ghost = el('div', 'ghost', txt)
      document.body.append(ghost)
    }
    moved = true
    ghost.style.left = e.clientX + 'px'
    ghost.style.top = e.clientY + 'px'
    over?.classList.remove('over')
    over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]')
    over?.classList.add('over')
  }
  function end(e) {
    if (!ghost) return
    ghost.remove()
    ghost = null
    over?.classList.remove('over')
    if (e.type === 'pointerup' && over) drop(over.dataset.drop)
    over = null
  }
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = end
  b.addEventListener(
    'click',
    (e) => {
      if (moved) {
        e.stopImmediatePropagation()
        moved = false
      }
    },
    true,
  )
}
function updateDock() {
  const dock = $('#dock')
  dock.replaceChildren()
  for (let [name, ic, fn] of [
    [
      screenNo === 1 ? 'Pemain' : 'Beranda',
      screenNo === 1 ? 'player' : 'home',
      () => (screenNo === 1 ? players() : go(1)),
    ],
    ['Kamus', 'book', dictionary],
    ['Bermain', 'game', playground],
    ['Belajar', 'star', passport],
    ['Guru', 'cap', teacher],
    ['Pengaturan', 'gear', settings],
  ]) {
    const b = el('button')
    add(b, ico(ic), el('span', '', name))
    b.onclick = fn
    dock.append(b)
  }
  dock.append(text('Putar HP ke posisi mendatar agar tampilan lebih besar.', 'mini'))
}
function audioButtons() {
  const posns = {
    1: [1491, 1605, 65],
    2: [1486, 1605, 62],
    3: [70, 0, 66],
    4: [1494, 1602, 68],
    5: [1505, 1611, 66],
    6: [1490, 1606, 69],
    7: [1492, 1613, 65],
    8: [1480, 1604, 59],
    9: [1493, 1609, 63],
    10: [1503, 1611, 63],
  }
  const [a, b, y] = posns[screenNo]
  for (let [x, k, title] of [
    [a, 'music', 'Musik'],
    [b, 'fx', 'Efek suara'],
  ]) {
    if (!x) continue
    const t = hit(
      title,
      x - 53,
      y - 53,
      106,
      106,
      () => {
        snd.set(k, !snd.settings[k])
        mark()
        if (snd.settings[k]) snd.fx('yes')
        notice(title + (snd.settings[k] ? ' aktif' : ' mati'), 1000)
      },
      'round',
    )
    function mark() {
      t.classList.toggle('slash', !snd.settings[k])
      t.setAttribute('aria-pressed', String(snd.settings[k]))
    }
    mark()
  }
}
function bar() {
  audioButtons()
  if ([2, 10].includes(screenNo)) hit('Kembali ke beranda', 10, 8, 105, 103, () => go(1), 'round')
  if (screenNo >= 4 && screenNo <= 9) hit('Peta petualangan', 15, 8, 118, 112, () => go(2), 'round')
  if ([2, 6, 7, 8, 9].includes(screenNo)) {
    const base = { 2: 0, 6: 2, 7: 3, 8: 4, 9: 4 }
    if (P.stars !== base[screenNo])
      layer(screenNo === 2 ? 190 : 203, 25, screenNo === 2 ? 112 : 130, 67, 'counter', P.stars + '/5')
    hit('Paspor bintang', 137, 14, 213, 91, passport, 'round')
  }
}
let fxScene
function particles() {
  if (!window.Phaser || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'fx',
    width: 1672,
    height: 941,
    transparent: true,
    banner: false,
    autoFocus: false,
    audio: { noAudio: true },
    fps: { target: 30, forceSetTimeOut: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scene: {
      create() {
        fxScene = this
        ambient(this)
        const g = this.make.graphics({ add: false })
        g.fillStyle(0xffffff).beginPath().moveTo(16, 0)
        ;[
          [20, 12],
          [32, 16],
          [20, 20],
          [16, 32],
          [12, 20],
          [0, 16],
          [12, 12],
          [16, 0],
        ].forEach(([x, y]) => g.lineTo(x, y))
        g.fillPath().generateTexture('spark', 32, 32)
        g.destroy()
        this.time.addEvent({
          delay: 225,
          loop: true,
          callback: () => {
            if (!dlg.hidden || document.hidden) return
            const a = {
              1: [834, 510, 170],
              2: [418, 549, 115],
              3: [805, 423, 234],
              4: [1238, 157, 123],
              5: [827, 260, 145],
              6: [839, 135, 177],
              7: [812, 489, 216],
              8: [199, 269, 112],
              9: [1055, 391, 84],
              10: [832, 531, 285],
            }[screenNo]
            if (screenNo === 2) {
              const dest = mapXY[Math.min(4, P.stars)]
              a[0] = dest[0]
              a[1] = dest[1]
            }
            const im = this.add
              .image(a[0] + (Math.random() - 0.5) * a[2] * 2, a[1] + Math.random() * 146, 'spark')
              .setTint(0xffed9b)
              .setAlpha(0)
              .setScale(0.1)
            this.tweens.add({
              targets: im,
              y: '-=36',
              alpha: 0.95,
              scale: 0.66,
              angle: 45,
              yoyo: true,
              duration: 590,
              onComplete: () => im.destroy(),
            })
          },
        })
      },
    },
  })
}
function burst(x = 830, y = 480, amount = 26) {
  if (!fxScene) return
  const s = fxScene
  for (let i = 0; i < amount; i++) {
    const a = (i / amount) * Math.PI * 2,
      d = 100 + Math.random() * 290
    const p = s.add
      .image(x, y, 'spark')
      .setTint([0xffdf2b, 0xfffbb9, 0x63fff0, 0xff8a74][i % 4])
      .setScale(0.65 + Math.random())
    s.tweens.add({
      targets: p,
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d,
      angle: 260,
      alpha: 0,
      scale: 0,
      ease: 'Cubic.easeOut',
      duration: 800 + Math.random() * 540,
      onComplete: () => p.destroy(),
    })
  }
}
let busy = false
async function go(n, replay = false) {
  const my = ++token
  closeDialog()
  snd.stop()
  busy = false
  $('#notice').hidden = true
  $('#caption').hidden = true
  $('#loader').hidden = false
  root.inert = true
  try {
    await ready(n)
  } catch {
    if (token !== my) return
    root.inert = false
    $('#loader').hidden = true
    flash('Gambar belum termuat. Periksa sambungan dan coba lagi.')
    return
  }
  if (my !== token) return
  screenNo = n
  scene.src = pic(n).src
  scene.alt = sceneNames[n]
  document.title = sceneNames[n] + ' • Lemari Ajaibku'
  root.inert = false
  $('#loader').hidden = true
  if (n !== 1) {
    P.chapter = n
    save()
  }
  if (n === 7) resetDress(false)
  snd.level(n)
  rerender()
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    scene.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 200 })
  if (n === 3) storyVoice()
  if (n === 2) say('map')
  if (n === 4) say('label', 'w' + P.order[P.matched])
  if (n === 5) playListen(true)
  if (n === 6) {
    if (P.palace) zahraDoor()
    else say('read')
  }
  if (n === 7) {
    if (P.wear) say(placeCues[wear.place])
    else say('ward')
  }
  if (n === 8) say('write', 'w' + traceWords[P.trace])
  if (n === 9) say('comic')
  if (n === 10) {
    snd.fx('finish')
    burst(828, 220, 65)
    say('finish', 'end')
  }
  if (n === 1) pic(3)
  if (n === 2) pic(4)
}
function later(fn, ms) {
  const t = token,
    id = modalID
  setTimeout(() => {
    if (t === token && id === modalID) fn()
  }, ms)
}
function earn(n, continueTo) {
  if (n === 1) {
    P.work.labelsReady = false
    root.querySelectorAll('.shine').forEach((e) => e.remove())
  }
  let bonus = P.stars < n ? 10 : 0
  P.coins = (P.coins || 0) + bonus
  P.stars = Math.max(P.stars, n)
  P.chapter = continueTo || 2
  save()
  const b = modal('Bintang ' + n + ' untukmu!')
  const s = el('div', 'center', '★'.repeat(n) + '☆'.repeat(5 - n))
  s.style.cssText = 'color:#e99200;font-size:clamp(38px,7vw,62px);letter-spacing:4px'
  add(
    b,
    s,
    text(badges[n - 1] + (bonus ? '  •  +10 koin' : ''), 'center badge'),
    text(
      [
        '',
        'Enam label kembali ke tempatnya.',
        'Kamu sudah menyimak tiga pesan Lulu.',
        'Pakaian Zaid dan Zahra sudah cocok.',
        'Kamu sudah berlatih memilih pakaian dan berbicara.',
        'Komikmu sudah selesai. Yuk, bacakan kepada teman!',
      ][n],
      'center',
    ),
    row(
      btn('Peta', () => go(2), 'light', 'map'),
      btn(n === 5 ? 'Rayakan!' : 'Misi berikutnya', () => go(continueTo || n + 4), '', 'arrow'),
    ),
  )
  b.append(btn('Lihat hadiah', rewards, 'light', 'star'))
  snd.fx('star')
  say('star')
  burst()
}
