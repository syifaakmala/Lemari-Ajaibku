// Peta, cerita, kosakata, menyimak, dan membaca
const mapXY = [
  [459, 619],
  [400, 218],
  [837, 405],
  [1215, 629],
  [1345, 224],
]
const route = [4, 5, 6, 7, 8]
function launch() {
  if (!P.seen) {
    P.story = 0
    P.seen = true
    save()
    go(3)
    return
  }
  const b = modal('Halo, ' + P.name + '!')
  const n = P.chapter || 2
  add(
    b,
    text('Kamu sudah mengumpulkan ' + P.stars + ' dari 5 bintang.', 'center'),
    btn('Lanjut • ' + sceneNames[n], () => go(n), '', 'arrow'),
    row(
      btn('Peta', () => go(2), 'light', 'map'),
      btn(
        'Cerita Lulu',
        () => {
          P.story = 0
          go(3)
        },
        'light',
        'book',
      ),
      btn('Ganti pemain', players, 'teal', 'player'),
    ),
  )
}
function home() {
  bar()
  hit('Mulai', 605, 718, 460, 145, launch, 'round pulse')
  roomDecor()
}
function level(i) {
  if (i > P.stars) {
    notice('Selesaikan ' + sceneNames[route[P.stars]] + ' dulu, ya!')
    snd.fx('oops')
    return
  }
  if (i === 4 && P.work.traceDone) {
    const b = modal('Bengkel dan Studio')
    add(
      b,
      btn('Latihan menulis', () => go(8), 'light', 'edit'),
      btn('Studio Komik', () => go(9), '', 'book'),
    )
    return
  }
  go(route[i])
}
function gameMap() {
  bar()
  const boxes = [
    [279, 453, 326, 342],
    [187, 121, 421, 270],
    [628, 209, 393, 392],
    [1038, 454, 386, 365],
    [1141, 116, 413, 283],
  ]
  const badges = [
    [566, 749],
    [534, 356],
    [979, 560],
    [1380, 758],
    [1490, 358],
  ]
  boxes.forEach((a, i) => {
    const [x, y] = badges[i]
    if (i && i <= P.stars) layer(x - 25, y - 30, 54, 59, 'lock', i < P.stars ? '★' : '▶︎')
    if (i === 0 && P.stars) {
      layer(378, 412, 66, 57, 'check', '✓')
    }
    if (P.stars && i === P.stars) layer(mapXY[i][0] - 26, a[1] + 10, 60, 48, 'shine', '▼')
    hit(sceneNames[route[i]], ...a, () => level(i))
    if (i <= P.stars)
      quick(i + 1 + ' ' + ['Label', 'Suara', 'Pintu', 'Busana', 'Komik'][i], () => level(i))
  })
  if (P.stars === 5) {
    action('Festival ★', 662, 802, 334, 88, () => go(10))
    quick('Festival', () => go(10), 'star')
  }
}
const storyLines = [
  ['Lulu', 'oops'],
  ['Zaid', 'shoe'],
  ['Zahra', 'found'],
  ['Lulu', 'start'],
]
function storyVoice() {
  const k = P.story
  if (k === 0) {
    snd.fx('whoosh')
    burst(820, 351)
    say('sneeze', 'oops')
  } else say(...(k === 2 ? ['giggle', 'found'] : [storyLines[k][1]]))
}
function story() {
  bar()
  const k = P.story,
    [who, key] = storyLines[k]
  if (k) {
    const l = layer(123, 687, 307, 97, 'shine', who)
    l.style.cssText += ';background:#00796f;color:white;'
    const e = layer(223, 763, 1052, 131, 'labelText', VOICE[key][2])
    e.style.cssText += ';direction:ltr;font:40px Nunito;padding:4px 20px;text-align:center'
  }
  function next() {
    if (P.story === 3) {
      P.story = 0
      go(2)
      return
    }
    P.story++
    save()
    rerender()
    storyVoice()
  }
  hit(
    'Lewati cerita',
    1400,
    22,
    241,
    91,
    () => {
      P.story = 0
      go(2)
    },
    'round',
  )
  hit('Ulangi dialog', 99, 775, 129, 127, storyVoice, 'round')
  hit('Lanjut', 1289, 761, 283, 147, next, 'round')
  tip(who + ' • ' + VOICE[key][2])
  quick('Dengar', storyVoice, 'speaker')
  quick('Lanjut', next, 'arrow')
}
// Koordinat pada gambar asli 1672 × 941
const labelGrid = [2, 3, 4, 1, 0, 5]
function labels() {
  bar()
  if (P.work.labelsReady) action('Ambil bintang ★', 187, 598, 370, 81, () => earn(1))
  const slots = [
    [744, 343, 216, 216],
    [969, 343, 220, 216],
    [1197, 343, 219, 216],
    [744, 572, 216, 249],
    [969, 572, 220, 249],
    [1197, 572, 219, 249],
  ]
  const k = P.matched,
    word = P.order[k],
    layout = P.layout || labelGrid
  if (k > 0) layer(255, 21, 145, 96, 'counter', k + '/6')
  if (word !== 0) {
    const lt = layer(166, 255, 393, 180, 'labelText', words[word])
    lt.style.fontSize = '100px'
    lt.lang = 'ar'
  }
  const listen = () => say('w' + word)
  const b = hit('Kartu kata. Geser ke pakaian', 28, 216, 565, 250, listen, 'round')
  hit('Dengar kata', 255, 456, 167, 141, listen, 'round')
  draggable(b, words[word], (v) => check(+v))
  mobile.append(ar(words[word]))
  quick('Dengar', listen, 'speaker')
  layout.forEach((i, j) => {
    const [x, y, w, h] = slots[j]
    if (P.layout) tile(i, x + 4, y + 5, w - 8, h - 10)
    if (P.order.slice(0, k).includes(i)) layer(x + w - 60, y + 4, 56, 56, 'check', '✓')
    const target = hit(names[i], x, y, w, h, () => check(i))
    target.dataset.drop = i
  })
  function check(i) {
    if (i !== word) {
      P.errs[word]++
      save()
      snd.fx('oops')
      if (P.errs[word] % 2 === 0) {
        const b = modal('Dengarkan sekali lagi')
        add(b, btn('Dengar kata', listen, 'teal', 'speaker'), ar(words[word]))
        const g = el('div', 'grid')
        shuffle([i, word]).forEach((x) =>
          g.append(
            option(x, () => {
              closeDialog()
              check(x)
            }),
          ),
        )
        b.append(g)
      } else notice('Belum cocok. Dengarkan lagi, ya!')
      say('again1', 'w' + word)
      return
    }
    const [x, y] = slots[layout.indexOf(i)]
    burst(x + 110, y + 105)
    snd.fx('yes')
    const last = ++P.matched === 6
    if (last) {
      P.matched = 0
      P.layout = shuffle(all)
      P.order = shuffle(all)
      P.work.labelsReady = true
      save()
      rerender()
      const b = modal('Semua label cocok!')
      add(
        b,
        text('Lulu bersin lagi! Temukan dua label yang tertukar, atau lanjutkan petualangan.'),
        row(
          btn('Cari yang tertukar', swapLabels, 'teal'),
          btn('Ambil bintang', () => earn(1)),
        ),
      )
      say('bravo')
      return
    }
    save()
    rerender()
    notice(names[i] + ' • ' + words[i], 2100)
    say(cheer(), 'w' + i, ids[i], 380, 'w' + P.order[P.matched])
  }
}
function swapLabels() {
  const list = shuffle(all),
    a = list[0],
    b = list[1]
  let picked = []
  const m = modal('Cari dua label yang tertukar', true),
    g = el('div', 'grid three')
  add(m, g, text('Pilih dua kartu yang perlu bertukar kata.', 'center'))
  for (const i of shuffle(all)) {
    const j = i === a ? b : i === b ? a : i
    const e = option(i, () => {
      if (picked.includes(i)) return
      e.classList.add('selected')
      picked.push(i)
      if (picked.length === 2) {
        if (picked.includes(a) && picked.includes(b)) {
          earn(1)
          return
        }
        flash('Baca lagi nama kedua pakaian itu.')
        picked = []
        g.querySelectorAll('button').forEach((c) => c.classList.remove('selected'))
      }
    })
    e.append(ar(words[j]))
    g.append(e)
  }
  say('match')
}
const sounds = [
    [2, 3, 0],
    [1, 4, 5],
    [5, 0, 2],
  ],
  soundKey = [0, 4, 5]
function enableTalk() {
  if (!snd.settings.voice) {
    snd.set('voice', true)
    flash('Suara aktif untuk latihan menyimak.')
  }
}
function playListen(intro = false) {
  enableTalk()
  let key = 's' + soundKey[P.listen]
  return say(...(intro ? ['listen', 360] : []), key, 5000, key)
}
function listening() {
  bar()
  const k = P.listen,
    answers = sounds[k],
    target = soundKey[k]
  if (k > 0) layer(234, 25, 114, 67, 'counter', k + '/3')
  hit('Dengar Lagi', 594, 480, 472, 109, () => playListen(), 'round')
  const rect = [
    [239, 612, 370, 282],
    [652, 612, 369, 282],
    [1067, 612, 367, 282],
  ]
  answers.forEach((i, j) => {
    const a = rect[j]
    if (k) {
      const [x, y, w, h] = a
      const p = layer(x + 1, y + 3, w - 3, h - 4, 'tile')
      const e = thumb(i)
      e.style.cssText = 'width:267px;height:269px'
      p.append(e)
    }
    hit(names[i], ...a, () => guess(i, j))
  })
  tip('Dengarkan dan sentuh satu gambar.')
  quick('Dengar Lagi', () => playListen(), 'speaker')
  function guess(i, j) {
    if (i !== target) {
      snd.fx('oops')
      P.errs[target]++
      save()
      notice('Coba simak kata terakhirnya.')
      say('again2', 's' + target, 5000, 's' + target)
      return
    }
    snd.fx('yes')
    burst(rect[j][0] + 210, 716)
    const b = modal('Tepat sekali!')
    add(
      b,
      row(
        thumb(i),
        add(el('div', 'center'), ar(phrase(i)), text('Aku memakai ' + names[i].toLowerCase() + '.')),
      ),
      text('Tirukan kalimatnya, lalu peragakan cara memakai pakaian ini.', 'center'),
      row(
        btn('Dengar', () => say('s' + target), 'light', 'speaker'),
        btn(k === 2 ? 'Ambil bintang' : 'Pesan berikutnya', () => {
          P.listen = (k + 1) % 3
          save()
          closeDialog()
          rerender()
          if (k === 2) {
            earn(2)
            return
          }
          playListen()
        }),
      ),
    )
    say(cheer(), 's' + i, 'move')
  }
}
function doors() {
  bar()
  const dd = [
    [626, 236, 305, 572],
    [937, 236, 306, 572],
    [1249, 236, 303, 572],
  ]
  dd.forEach((a, j) => {
    const goDoor = () => openDoor(j)
    hit('Pintu ' + 'ABC'[j], ...a, goDoor)
    quick('Pintu ' + 'ABC'[j], goDoor)
  })
  hit('Perbesar pesan Zaid', 35, 173, 545, 417, () => {
    const b = modal('Pesan Zaid')
    add(b, ar(phrase(3)), ar(phrase(1)), btn('Pilih pintu', closeDialog))
  })
  function openDoor(j) {
    if (busy) return
    busy = true
    const [x, y, w, h] = dd[j]
    openPanels(x + 15, y + 124, w - 28, h - 140)
    setTimeout(() => {
      busy = false
    }, 700)
    later(() => doorMessage(j), 590)
  }
  function doorMessage(j) {
    const [x, y, w, h] = dd[j]
    snd.fx('open')
    burst(x + 145, y + 198, 15)
    if (j === 1) {
      P.palace = 1
      save()
      const b = modal('Klik! Pintu B terbuka')
      add(
        b,
        row(thumb(3), thumb(1)),
        text('Zaid siap berolahraga. Bacakan kedua kalimatnya.', 'center'),
        ar(phrase(3)),
        ar(phrase(1)),
        row(
          btn('Dengarkan', () => say('s3', 's1'), 'light', 'speaker'),
          btn('Bantu Zahra', zahraDoor),
        ),
      )
      say('rightB')
      return
    }
    const b = modal(j === 0 ? 'Ups, kancing kemeja!' : 'Zahra juga mendapat kiriman!')
    add(
      b,
      row(thumb(j === 0 ? 0 : 2)),
      text(
        j === 0
          ? 'Zaid menemukan kancing. Baca lagi kalimat pertamanya.'
          : '“Rok ini milikku!” kata Zahra. Baca lagi kalimat kedua.',
      ),
      ar(phrase(j === 0 ? 3 : 1)),
      btn('Coba pintu lain', closeDialog),
    )
    say(j === 0 ? 'wrongA' : 'wrongC')
  }
}
function zahraDoor() {
  const m = modal('Tantangan Zahra')
  add(m, row(thumb(5)), text('Zahra ingin memakai gaun. Kalimat mana yang cocok?', 'center'))
  for (const i of [5, 2]) {
    const b = btn(
      '',
      () => {
        if (i !== 5) {
          flash('Itu kalimat untuk rok. Coba lagi!')
          snd.fx('oops')
          return
        }
        P.palace = 0
        save()
        earn(3)
      },
      'light',
    )
    b.append(ar(phrase(i)))
    m.append(b)
  }
  say('dress')
}
// Busana. Urutan barang sama dengan kamus. Avatar digambar ulang ketika pilihan berubah.
const occasions = ['Madrasah', 'Lapangan', 'Masjid'],
  placeCues = ['school', 'field', 'mosque']
const outfit = [
    [0, 2, 4],
    [3, 1, 4],
    [5, 4],
  ],
  heroName = ['Zaid', 'Zahra']
const fits = (a, b) => a.length === b.length && a.every((x) => b.includes(x))
let wear = { place: 0, hero: 1, items: [0, 2, 4], arrived: false, changed: false }
function resetDress(repaint = true) {
  const mark = P.wear === 7 ? 0 : P.wear
  const i = [0, 1, 2].find((x) => !(mark & (1 << x))) || 0
  wear = {
    place: i,
    hero: i === 1 ? 0 : 1,
    items: !mark ? [0, 2, 4] : [],
    arrived: false,
    changed: !!mark,
  }
  if (repaint) rerender()
  ready(9).catch(() => {})
}
function doll(g, hero, items) {
  // Gunakan koordinat lokal 320 × 700
  const skin = '#ffb782',
    ink = '#4c2735',
    s = items.includes(5),
    j = items.includes(3),
    top = s ? '#9962d5' : j ? '#009992' : items.includes(0) ? '#fff9ff' : hero ? '#f57992' : '#ffb527'
  function path(d, color, edge = ink, w = 2.6) {
    const p = new Path2D(d)
    if (color) {
      g.fillStyle = color
      g.fill(p)
    }
    if (edge) {
      g.lineWidth = w
      g.strokeStyle = edge
      g.stroke(p)
    }
  }
  function shade(color, x = 62, w = 200) {
    const h = g.createLinearGradient(x, 0, x + w, 0)
    h.addColorStop(0, color)
    h.addColorStop(0.2, '#ffffff40')
    h.addColorStop(0.52, '#ffffff00')
    h.addColorStop(1, '#28103738')
    return h
  }
  function cloth(p, col) {
    path(p, col)
    path(p, shade(col), null)
  }
  function circle(x, y, r, col) {
    g.fillStyle = col
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  const leg = items.includes(1) ? '#22365f' : '#a2bed0'
  g.lineJoin = 'round'
  for (let r = 0; r < 2; r++) {
    g.save()
    if (r) {
      g.translate(320, 0)
      g.scale(-1, 1)
    }
    cloth('M90 330H162L156 480L141 638L65 636Z', leg)
    if (items.includes(1)) path('M97 354L77 622', null, '#ffcf48', 6)
    path('M135 628L134 670Q133 681 64 676L61 664L87 636L86 627Z', '#fff8e2')
    if (items.includes(4)) {
      cloth('M82 630Q92 613 113 630L137 624L141 676Q89 691 43 679Q33 659 58 650Z', '#252439')
      path('M43 659Q75 647 88 670L141 665L141 682Q87 697 42 681Z', '#fffef6')
      path('M81 635L109 640M75 642L104 647M70 649L98 654', null, 'white', 4)
    }
    g.restore()
  }
  if (s || items.includes(2)) {
    cloth('M95 327L229 327L285 602Q176 652 35 603Z', s ? top : '#e52a42')
    for (let x = -2; x <= 2; x++)
      path('M' + (160 + 21 * x) + ' 346L' + (160 + 41 * x) + ' 618', null, '#4e183c6e', 5)
    if (s)
      for (let y = 390; y < 610; y += 65)
        for (let x = 96; x <= 235; x += 67) {
          for (let z = 0; z < 5; z++)
            circle(x + Math.cos(z * 1.257) * 7, y + Math.sin(z * 1.257) * 7, 5, '#fff3c1')
          circle(x, y, 4, '#f58b39')
        }
  }
  path('M123 195H197L208 253H112Z', skin)
  for (let side = 0; side < 2; side++) {
    g.save()
    if (side) {
      g.translate(320, 0)
      g.scale(-1, 1)
    }
    path('M57 361Q48 381 26 403Q18 416 30 415L48 401Q36 433 48 432Q65 428 69 399L79 377Z', skin)
    cloth('M137 212Q92 210 76 239L36 370L80 390L123 283Z', top)
    if (j) path('M101 227L52 368', null, '#ffd342', 8)
    path('M45 353L85 373', null, '#55264170', 4)
    g.restore()
  }
  cloth('M94 226L128 211Q160 241 192 211L226 226L238 355Q160 370 82 355Z', top)
  if (s) path('M86 329Q158 341 236 329L238 347Q156 367 83 347Z', '#ffd359')
  if (j || items.includes(0)) {
    path('M160 223V361', null, j ? '#f9ecca' : ink, j ? 5 : 2)
    if (!j) {
      path('M124 211L160 231L196 211L207 229L184 252L160 231L134 252L112 232Z', 'white')
      for (let i = 0; i < 4; i++) circle(167, 259 + 26 * i, 3, ink)
      path('M183 268H216V295L200 301L183 295Z', null, ink, 1.7)
    } else
      path(
        'M202 255L208 268L222 270L211 280L214 294L201 288L189 294L191 279L181 270L195 268Z',
        '#ffdc38',
        null,
      )
  }
  // Potret asli dari lembar karakter.
  g.save()
  if (hero) {
    g.translate(-655, -146)
    g.clip(
      new Path2D(
        'M727 368Q707 342 731 314C704 230 752 159 814 159Q902 159 899 300L897 322Q915 347 913 371Q884 358 852 396Q802 417 748 379L714 396Z',
      ),
    )
    if (pic(7).naturalWidth) g.drawImage(pic(7), 0, 0)
  } else {
    g.scale(0.94, 1.03)
    g.translate(-292, -297)
    g.clip(
      new Path2D(
        'M435 327C392 306 367 345 364 370Q308 373 338 420Q320 467 355 463Q364 509 407 501Q428 516 448 492Q526 517 550 463Q562 431 532 401Q556 350 516 346Q519 310 482 324Q455 299 435 327Z',
      ),
    )
    if (pic(9).naturalWidth) g.drawImage(pic(9), 0, 0)
  }
  g.restore()
}
function changeItem(i) {
  if (wear.arrived && i !== 4) {
    notice('Ketuk sepatu untuk melepasnya di pintu masjid.')
    return
  }
  const same = wear.items.includes(i)
  const incompatible = [[3, 5], [2, 5], [1, 5], [0, 5], [], [0, 1, 2, 3]]
  wear.items = wear.items.filter((x) => x !== i && !incompatible[i].includes(x))
  if (!same) wear.items.push(i)
  wear.changed = true
  snd.fx('whoosh')
  burst(831, 475, 9)
  rerender()
  if (!same) say('s' + i)
}
function locationSelect(i) {
  wear = { place: i, hero: i === 1 ? 0 : 1, items: [], changed: true, arrived: false }
  rerender()
  say(placeCues[i])
  notice(['Kemeja, rok, dan sepatu', 'Jaket, celana panjang, dan sepatu', 'Gaun dan sepatu'][i], 3700)
}
function dress() {
  bar()
  const { place, items, hero, changed } = wear
  const boxes = [
    [1181, 221, 171, 157],
    [1356, 221, 171, 157],
    [1180, 387, 173, 151],
    [1357, 387, 171, 151],
    [1181, 546, 171, 157],
    [1357, 546, 171, 157],
  ]
  const labels = [0, 3, 2, 1, 4, 5]
  const clickHero = () => {
    wear.hero = 1 - wear.hero
    wear.changed = true
    rerender()
    say('q' + wear.hero)
  }
  if (changed) {
    const d = layer(647, 149, 344, 693)
    d.style.cssText +=
      ';background:radial-gradient(ellipse at center,#fefeff,#a8e0eb 70%,#73bfc3);border:6px solid #ffd25e;box-shadow:0 0 0 4px #ac6122;border-radius:46% 46% 25% 25% / 22% 22% 15% 15%'
    const c = canvas(320, 700)
    d.append(c)
    const render = () => {
      c.getContext('2d').clearRect(0, 0, 320, 700)
      doll(c.getContext('2d'), hero, items)
    }
    if (pic(9).naturalWidth) render()
    else ready(9).then(render)
    const name = layer(695, 851, 234, 56, 'counter', heroName[hero])
    name.style.fontSize = '37px'
    const q = layer(53, 664, 358, 92, 'labelText', question(hero))
    q.style.fontSize = '54px'
    q.lang = 'ar'
  }
  for (let i = 0; i < 3; i++) {
    const h = hit(occasions[i], 92, 174 + 158 * i, 410, 142, () => locationSelect(i), 'round')
    if (changed) {
      const b = layer(98, 177 + 158 * i, 399, 132)
      b.style.cssText +=
        ';border-radius:72px;overflow:hidden;background:' +
        (i === place ? 'linear-gradient(#fff592,#ffbf0c)' : '#fff9df') +
        ';box-shadow:0 0 0 5px ' +
        (i === place ? '#008b83' : '#ffd18c')
      const f = canvas(182, 122)
      f.style.cssText = 'border-radius:65%;width:163px;height:111px'
      f.getContext('2d').drawImage(pic(7), 103, 187 + 158 * i, 185, 109, 0, 0, 182, 122)
      const title = el('span', '', occasions[i])
      title.style.cssText = 'font:37px Nunito;padding:0 10px;min-width:210px'
      add(b, f, title)
      root.append(h)
    }
    if (P.wear & (1 << i)) layer(77, 174 + i * 158, 48, 48, 'check', '✓')
  }
  hit('Ganti tokoh', 593, 456, 87, 82, clickHero, 'round')
  hit('Ganti tokoh berikutnya', 962, 454, 82, 84, clickHero, 'round')
  const figure = hit('Dengar pesanan ' + heroName[hero], 681, 151, 273, 684, () =>
    say(placeCues[place]),
  )
  figure.dataset.drop = 'tokoh'
  labels.forEach((i, j) => {
    const a = boxes[j]
    if (changed) {
      const [x, y, w, h] = a
      tile(i, x, y, w, h)
      if (items.includes(i)) layer(x + w - 42, y + 1, 43, 43, 'check', '✓')
    }
    const c = hit(names[i], ...a, () => changeItem(i))
    c.setAttribute('aria-pressed', String(items.includes(i)))
    draggable(c, words[i], () => changeItem(i))
  })
  hit('Dengar pertanyaan', 39, 632, 515, 147, () => say('q' + hero), 'round')
  hit('Ayo Bicara', 78, 799, 412, 116, () => speechPractice(false), 'round')
  hit('Lanjut', 1154, 788, 424, 129, checkDress, 'round')
  tip(
    occasions[place] +
      ' • ' +
      heroName[hero] +
      ' • ' +
      (wear.arrived ? 'Lepaskan sepatu.' : outfit[place].map((i) => names[i]).join(', ')),
  )
  quick('Ganti tokoh', clickHero)
  quick('Ayo Bicara', () => speechPractice(false))
  quick('Lanjut', checkDress)
}
function checkDress() {
  const { hero, items, place } = wear
  const needs = wear.arrived ? [5] : outfit[place]
  if (hero !== (place === 1 ? 0 : 1)) {
    notice('Ganti tokoh ke ' + (place === 1 ? 'Zaid' : 'Zahra') + '.')
    return
  }
  if (!fits(needs, items)) {
    notice(
      wear.arrived
        ? 'Ketuk sepatu untuk melepasnya.'
        : 'Pilih ' + needs.map((i) => names[i].toLowerCase()).join(', ') + '.',
      4000,
    )
    say(wear.arrived ? 'remove' : placeCues[place])
    return
  }
  if (place === 2 && !wear.arrived) {
    wear.arrived = true
    notice('Kita sampai! Ketuk sepatu untuk melepasnya.', 6000)
    say('remove')
    return
  }
  speechPractice(true)
}
function speechPractice(ok) {
  const { hero, items, place } = wear
  if (!items.length) {
    notice('Pilih pakaian dulu, ya.')
    return
  }
  const b = modal('Bicara sebagai ' + heroName[hero])
  add(
    b,
    ar(question(hero)),
    text('Ucapkan jawabanmu. Ketuk contoh untuk mendengar atau ajak teman bertanya.', 'center'),
  )
  const g = el('div', 'stack')
  items.forEach((i) => {
    const t = btn('', () => say('s' + i), 'light', 'speaker')
    t.append(ar(phrase(i)))
    g.append(t)
  })
  b.append(g)
  recorder(b)
  const done = () => {
    if (!ok) {
      closeDialog()
      checkDress()
      return
    }
    P.wear |= 1 << place
    save()
    closeDialog()
    if (P.wear === 7) {
      P.wear = 0
      earn(4)
      return
    }
    const next = [0, 1, 2].find((i) => !(P.wear & (1 << i)))
    locationSelect(next)
  }
  b.append(
    row(
      btn('Tanya lagi', () => say('q' + hero), 'light', 'speaker'),
      btn(ok ? 'Sudah kuucapkan' : 'Cek busana', done),
    ),
  )
  say('q' + hero)
}
function recorder(parent) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    parent.append(
      text(
        'Ucapkan langsung kepada teman atau guru. Rekaman memerlukan mikrofon di HTTPS.',
        'small center',
      ),
    )
    return
  }
  let stream,
    record,
    recUrl,
    timeout,
    alive = true,
    parts = []
  const status = text(
    'Rekaman opsional, maksimal 15 detik. Hanya untuk didengarkan di sini.',
    'small center',
  )
  const player = el('audio')
  player.controls = true
  player.hidden = true
  player.style.maxWidth = '100%'
  const finish = () => {
    clearTimeout(timeout)
    if (record?.state === 'recording') record.stop()
    stream?.getTracks().forEach((t) => t.stop())
    snd.recording(false)
  }
  const b = btn(
    'Rekam suaraku',
    async () => {
      if (record?.state === 'recording') {
        finish()
        return
      }
      b.disabled = true
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (!alive) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        player.pause()
        player.hidden = true
        snd.recording(true)
        record = new MediaRecorder(stream)
        parts = []
        record.ondataavailable = (e) => parts.push(e.data)
        record.onstop = () => {
          if (!alive) return
          if (recUrl) URL.revokeObjectURL(recUrl)
          recUrl = URL.createObjectURL(new Blob(parts, { type: record.mimeType }))
          player.src = recUrl
          player.hidden = false
          status.textContent = 'Dengarkan suaramu dan coba lagi jika perlu.'
          b.textContent = 'Rekam lagi'
        }
        record.start()
        b.textContent = 'Berhenti'
        status.textContent = 'Merekam…'
        timeout = setTimeout(finish, 15000)
      } catch {
        finish()
        status.textContent =
          'Mikrofon belum tersedia. Ucapkan jawaban langsung kepada teman atau guru.'
      } finally {
        b.disabled = false
      }
    },
    'teal',
  )
  afterClose = () => {
    alive = false
    finish()
    player.pause()
    if (recUrl) URL.revokeObjectURL(recUrl)
  }
  add(parent, status, row(b, player))
}
