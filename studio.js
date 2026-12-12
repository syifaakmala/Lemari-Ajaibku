const traceWords = [4, 1, 2]
const hasInk = (strokes) => strokes?.some((s) => s.col !== 'erase' && s.xy.length >= 6)
function paintLines(g, strokes) {
  for (const { col, w, xy } of strokes) {
    g.save()
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.lineWidth = w
    if (col === 'erase') g.globalCompositeOperation = 'destination-out'
    else g.strokeStyle = col
    g.beginPath()
    g.moveTo(xy[0], xy[1])
    for (let i = 2; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1])
    g.stroke()
    g.restore()
  }
}
function sketch(w, h, lines, color = '#064b83', size = 9, onSave = () => {}) {
  const c = canvas(w, h)
  c.className = 'ink'
  c.setAttribute('aria-label', 'Ruang menulis dengan sentuhan, pena, atau mouse')
  const g = c.getContext('2d')
  let pen = null,
    active
  function redraw() {
    g.clearRect(0, 0, w, h)
    paintLines(g, lines)
  }
  function draw(e) {
    if (!pen || active !== e.pointerId) return
    const [x, y] = localPoint(e, c).map(Math.round)
    let a = pen.xy
    if (a.length > 2 && Math.hypot(x - a.at(-2), y - a.at(-1)) < 3) return
    a.push(x, y)
    if (a.length >= 4) paintLines(g, [{ ...pen, xy: a.slice(-4) }])
  }
  c.onpointerdown = (e) => {
    if (pen || e.button !== 0) return
    c.setPointerCapture(e.pointerId)
    active = e.pointerId
    pen = { col: color, w: color === 'erase' ? 42 : size, xy: [] }
    lines.push(pen)
    draw(e)
    pen.xy.push(pen.xy[0] + 1, pen.xy[1])
    paintLines(g, [pen])
  }
  c.onpointermove = draw
  c.onpointerup =
    c.onlostpointercapture =
    c.onpointercancel =
      (e) => {
        if (pen && active === e.pointerId) {
          pen = null
          onSave()
        }
      }
  redraw()
  return {
    c,
    color(v) {
      color = v
    },
    undo() {
      lines.pop()
      redraw()
      onSave()
    },
    clear() {
      lines.length = 0
      redraw()
      onSave()
    },
  }
}
function writing() {
  bar()
  const ix = P.trace,
    n = traceWords[ix]
  if (ix) {
    tile(n, 44, 508, 329, 258)
    const g = layer(423, 255, 1158, 288, 'labelText', words[n])
    g.lang = 'ar'
    g.style.cssText += ';color:#989799;font-size:204px;background:#fffcf1'
    const arrow = layer(815, 241, 280, 38)
    arrow.innerHTML =
      '<svg width="270" height="38" viewBox="0 0 270 38"><path stroke="#008579" stroke-width="9" stroke-linecap="round" fill="none" d="M260 19H10l16-14M10 19l16 14"/></svg>'
  }
  P.work.words ??= {}
  const lines = (P.work.words[n] ??= [])
  const d = sketch(1152, 543, lines, '#083e76', 9, save)
  const paper = layer(424, 258, 1152, 543, 'live')
  paper.append(d.c)
  const pen = hit('Pensil', 511, 814, 116, 115, () => mode(false), 'round'),
    er = hit('Penghapus', 650, 814, 116, 115, () => mode(true), 'round')
  function mode(eraser) {
    d.color(eraser ? 'erase' : '#083e76')
    pen.classList.toggle('pulse', !eraser)
    er.classList.toggle('pulse', eraser)
  }
  hit('Batal goresan', 794, 813, 110, 114, d.undo, 'round')
  hit('Dengar kata', 61, 786, 299, 120, () => say('w' + n), 'round')
  const next = () => {
    const b = modal('Periksa tulisanmu')
    add(
      b,
      row(thumb(n), ar(words[n])),
      text(
        'Bandingkan bentuk huruf, sambungan, dan titik. Tulislah di layar atau di buku latihan.',
        'center',
      ),
    )
    const finish = () => {
      closeDialog()
      if (ix < 2) {
        P.trace++
        save()
        rerender()
        say('w' + traceWords[P.trace])
        return
      }
      P.trace = 0
      P.work.traceDone = true
      save()
      arrange(0)
    }
    add(
      b,
      row(
        btn('Coba lagi', closeDialog, 'light'),
        btn(hasInk(lines) ? 'Sudah kuperiksa' : 'Sudah kutulis di buku', finish),
      ),
    )
  }
  hit('Lanjut', 1153, 819, 368, 111, next, 'round')
  tip('Tebalkan, lalu salin dari kanan ke kiri.')
  quick('Perbesar', () => {
    const b = modal('Tulis dari kanan ke kiri', true)
    add(b, ar(words[n]))
    const area = sketch(1152, 543, lines, '#083e76', 10, save)
    area.c.classList.add('paper')
    add(
      b,
      area.c,
      row(
        btn('Batal', area.undo, 'light'),
        btn('Bersihkan', area.clear, 'light'),
        btn('Selesai', closeDialog),
      ),
    )
    afterClose = () => {
      if (screenNo === 8) rerender()
    }
  })
  quick('Dengar', () => say('w' + n), 'speaker')
  quick('Lanjut', next)
}
function bare(str) {
  return str.normalize('NFC').replace(/[\u064B-\u065F\u0670\u0640\u06d6-\u06ed\s.،!؟]/g, '')
}
function arrange(ix) {
  const i = [0, 3][ix],
    w = bare(words[i]),
    letters = shuffle(Array.from(w)),
    order = []
  const b = modal('Susun huruf • ' + (ix + 1) + '/2')
  const answer = ar('…')
  answer.classList.add('card')
  add(
    b,
    row(
      thumb(i),
      btn('Dengar', () => say('w' + i), 'teal', 'speaker'),
    ),
    text('Ketuk huruf untuk menyusun nama pakaian.', 'center'),
    answer,
  )
  const keys = row()
  keys.dir = 'rtl'
  function paint() {
    answer.textContent = order.map((k) => letters[k]).join('') || '…'
    Array.from(keys.children).forEach((x, k) => (x.disabled = order.includes(k)))
  }
  letters.forEach((l, k) => {
    const e = btn(
      '',
      () => {
        order.push(k)
        paint()
      },
      'light',
    )
    e.append(ar(l))
    keys.append(e)
  })
  add(
    b,
    keys,
    row(
      btn(
        'Batal',
        () => {
          order.pop()
          paint()
        },
        'light',
      ),
      btn(
        'Petunjuk',
        () => {
          flash(words[i], 3800)
        },
        'light',
      ),
      btn('Periksa', () => {
        if (order.map((k) => letters[k]).join('') !== w) {
          snd.fx('oops')
          flash('Perhatikan urutan hurufnya.')
          return
        }
        snd.fx('yes')
        if (ix === 0) arrange(1)
        else completeSentence()
      }),
    ),
  )
}
function completeSentence() {
  const b = modal('Lengkapi kalimat Lulu')
  add(
    b,
    row(thumb(5)),
    text('Zahra akan memakai gaun. Pilih kata terakhir.', 'center'),
    ar('أَلْبَسُ …'),
  )
  const g = el('div', 'grid')
  ;[1, 5].forEach((i) => {
    const e = btn(
      '',
      () => {
        if (i !== 5) {
          snd.fx('oops')
          flash('Itu celana panjang. Coba lagi.')
          return
        }
        snd.fx('yes')
        say('s5')
        b.replaceChildren(
          ar(phrase(5)),
          text('Salin kalimat ini di buku atau layar, lalu baca dengan suara lantang.'),
        )
        const d = sketch(1000, 200, [])
        d.c.classList.add('paper')
        add(
          b,
          d.c,
          row(
            btn('Batal', d.undo, 'light'),
            btn('Ke Studio Komik', () => go(9), '', 'arrow'),
          ),
        )
      },
      'light',
    )
    e.append(ar(phrase(i).split(' ')[1].replace('.', '')))
    g.append(e)
  })
  b.append(g)
}
function download(url, name) {
  const d = el('a')
  d.href = url
  d.download = name
  document.body.append(d)
  d.click()
  d.remove()
}
function exportPic(c, name) {
  try {
    const url = c.toDataURL('image/png')
    download(url, name + '.png')
    return true
  } catch {
    flash('Buka permainan melalui HTTPS atau localhost untuk mengunduh gambar.', 5000)
    return false
  }
}
function roundBox(g, x, y, w, h, r, fill, stroke = '', lw = 3) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = fill
  g.fill()
  if (stroke) {
    g.strokeStyle = stroke
    g.lineWidth = lw
    g.stroke()
  }
}
function line(g, t, x, y, size, font = 'Nunito', color = '#083947', max = 1500) {
  g.save()
  g.fillStyle = color
  g.font = size + 'px ' + font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.direction = font === 'Naskh' ? 'rtl' : 'ltr'
  g.fillText(t, x, y, max)
  g.restore()
}
function changeComic(section) {
  const cfg = P.art
  function set(k, v) {
    cfg[k] = v
    if (k === 'item') {
      cfg.answer = ''
      cfg.written = false
    }
    save()
    closeDialog()
    rerender()
    snd.fx('draw')
  }
  const m = modal(section === 0 ? 'Pilih tokoh' : section === 1 ? 'Pilih pakaian' : 'Pilih latar')
  if (section === 0) {
    add(m, ...heroName.map((x, i) => btn(x, () => set('hero', i), cfg.hero === i ? '' : 'light')))
  }
  if (section === 1) {
    m.append(pictureButtons(all, (i) => set('item', i)))
  }
  if (section === 2) {
    add(m, ...occasions.map((x, i) => btn(x, () => set('bg', i), cfg.bg === i ? '' : 'light')))
  }
}
function customComic() {
  const { hero, item, bg, answer } = P.art
  const c = canvas(1672, 941),
    g = c.getContext('2d')
  g.drawImage(pic(9), 0, 0, 1672, 941)
  const original = hero === 0 && item === 3 && bg === 1
  if (!original) {
    // Fully redraw the pupil panel as a preview, keeping the two original page frames.
    g.save()
    g.beginPath()
    g.roundRect(215, 176, 589, 555, 36)
    g.clip()
    const x = [98, 98, 98][bg],
      y = [183, 338, 497][bg]
    g.drawImage(pic(7), x, y, 203, 121, 195, 165, 855, 574)
    g.fillStyle = '#fff7ce32'
    g.fillRect(206, 170, 625, 570)
    g.save()
    if ([1, 2, 4].includes(item)) {
      g.translate(387, 321)
      g.scale(0.59, 0.59)
    } else {
      g.translate(331, 302)
      g.scale(1.04, 1.04)
    }
    const pieces = item === 5 ? [5, 4] : item === 2 ? [0, 2, 4] : item === 3 ? [3, 1, 4] : [0, 1, 4]
    doll(g, hero, pieces)
    g.restore()
    g.fillStyle = '#ffe4a0'
    g.beginPath()
    g.arc(751, 215, 36, 0, Math.PI * 2)
    g.fill()
    line(g, '2', 751, 218, 39)
    g.restore()
    roundBox(g, 251, 185, 451, 136, 64, 'white', '#141a27', 4)
  }
  if (!original || answer !== phrase(3)) {
    roundBox(g, 307, 210, 392, 94, 45, 'white')
    line(g, answer || '…', 508, 257, 56, 'Naskh', '#101930', 365)
    roundBox(g, 259, 248, 73, 68, 37, '#007a78', '#fff2b1', 4)
    line(g, '✎', 294, 283, 49, 'sans-serif', '#ffe78b')
  }
  if (bg !== 1) {
    g.save()
    g.beginPath()
    g.roundRect(852, 344, 605, 384, 32)
    g.clip()
    const h = bg === 0 ? 186 : 502
    g.drawImage(pic(7), 100, h, 193, 109, 852, 337, 660, 391)
    // Keep Lulu as narrator in a framed cameo.
    roundBox(g, 1011, 365, 361, 346, 48, '#fff7d3', '#ecb943', 8)
    g.beginPath()
    g.roundRect(1020, 374, 343, 330, 41)
    g.clip()
    g.drawImage(pic(9), 996, 324, 372, 411, 1020, 369, 343, 363)
    g.restore()
  }
  if (hero) {
    roundBox(g, 946, 209, 398, 98, 50, 'white')
    line(g, question(1), 1145, 264, 53, 'Naskh', '#101930', 360)
  }
  return c
}
function comic() {
  bar()
  const cfg = P.art
  if (cfg.item !== 3 || cfg.hero !== 0 || cfg.bg !== 1 || cfg.answer !== phrase(3)) {
    const area = layer(0, 0, 1672, 941)
    if (pic(7).naturalWidth) area.append(customComic())
    else ready(7).then(() => area.append(customComic()))
  }
  hit('Tulis jawaban', 237, 183, 518, 166, editBubble)
  hit('Baca pertanyaan', 881, 192, 513, 153, () => say('q' + cfg.hero))
  hit('Dengar jawaban', 265, 354, 439, 356, () => say('s' + cfg.item))
  ;['Tokoh', 'Pakaian', 'Latar'].forEach((n, i) =>
    hit(
      n,
      ...[
        [149, 763, 314, 117],
        [473, 763, 335, 117],
        [829, 763, 294, 117],
      ][i],
      () => changeComic(i),
      'round',
    ),
  )
  hit('Simpan Komik', 1126, 762, 424, 122, saveComic, 'round')
  tip('Ketuk balon percakapan dan tulis jawabanmu.')
  quick('Tulis', editBubble, 'edit')
  quick('Simpan Komik', saveComic, 'down')
}
function editBubble() {
  const cfg = P.art,
    i = cfg.item,
    b = modal('Tulis jawabanmu')
  const field = el('textarea', 'ar')
  field.dir = 'rtl'
  field.lang = 'ar'
  field.rows = 1
  field.maxLength = 64
  field.placeholder = '…'
  field.setAttribute('aria-label', 'Jawaban dalam bahasa Arab')
  field.value = cfg.written ? cfg.answer : ''
  add(
    b,
    row(thumb(i), ar(question(cfg.hero))),
    text('Ketik jawabanmu atau gunakan dua kartu kata. Aku memakai ' + names[i].toLowerCase() + '.'),
    field,
  )
  const keys = row()
  for (const word of phrase(i).split(' ')) {
    const k = btn(
      '',
      () => {
        field.value = (field.value.trim() + ' ' + word).trim()
      },
      'light',
    )
    k.append(ar(word))
    keys.append(k)
  }
  add(
    b,
    keys,
    row(
      btn('Hapus', () => (field.value = ''), 'light'),
      btn('Dengar', () => say('s' + i), 'teal', 'speaker'),
      btn('Pakai kalimat', () => {
        if (bare(field.value) !== bare(phrase(i))) {
          flash('Coba letakkan أَلْبَسُ di awal, lalu nama pakaian.')
          return
        }
        cfg.answer = phrase(i)
        cfg.written = true
        save()
        closeDialog()
        rerender()
        say('s' + i)
      }),
    ),
  )
}
async function saveComic() {
  if (!P.art.written) {
    editBubble()
    return
  }
  await Promise.all([ready(7), ready(9), document.fonts.ready])
  const b = modal('Komik ' + P.name)
  const c = canvas(1450, 685),
    g = c.getContext('2d')
  g.fillStyle = '#ffe4a0'
  g.fillRect(0, 0, 1450, 685)
  g.drawImage(customComic(), 178, 152, 1325, 604, 20, 18, 1410, 608)
  line(g, 'Lemari Ajaibku  •  ' + P.name, 725, 655, 31)
  c.className = 'sheet'
  add(
    b,
    c,
    text('Bacakan jawabanmu. Minta temanmu menunjuk pakaian yang kamu maksud.', 'center'),
    row(
      btn('Unduh PNG', () => exportPic(c, 'Komik-Lulu'), 'teal', 'down'),
      btn('Sudah kubacakan', () => {
        P.work.comic = true
        P.art.written = false
        earn(5, 10)
      }),
    ),
  )
  say('wow')
}
function celebration() {
  bar()
  hit('Hasil Belajar', 124, 786, 431, 136, results, 'round')
  hit('Unduh Sertifikat', 570, 781, 517, 141, certificate, 'round')
  hit('Main Lagi', 1107, 787, 431, 137, () => go(2), 'round')
  quick('Hasil', results)
  quick('Sertifikat', certificate)
  quick('Main Lagi', () => go(2))
}
async function certificate() {
  const m = modal('Sertifikat Petualangan', true),
    field = el('input')
  field.type = 'text'
  field.value = P.name
  field.maxLength = 38
  field.setAttribute('aria-label', 'Nama di sertifikat')
  const c = canvas(1800, 1272),
    g = c.getContext('2d')
  c.className = 'sheet'
  function redraw() {
    g.fillStyle = '#006d6b'
    g.fillRect(0, 0, 1800, 1272)
    roundBox(g, 36, 36, 1728, 1200, 62, '#fff6db', '#ffc144', 14)
    g.save()
    g.beginPath()
    g.roundRect(87, 86, 1626, 490, 38)
    g.clip()
    g.drawImage(pic(10), 0, 120, 1672, 532, 87, 86, 1626, 518)
    g.restore()
    line(g, 'SERTIFIKAT PETUALANGAN', 900, 683, 78)
    line(g, 'Lemari Ajaibku  •  Bahasa Arab Kelas III', 900, 772, 45, 'Nunito', '#00736b')
    line(g, field.value.trim() || P.name, 900, 896, 89, 'Nunito', '#933921', 1500)
    line(g, 'telah menyelesaikan lima misi belajar tentang pakaian.', 900, 1000, 42)
    line(g, 'Kosakata   •   Menyimak   •   Membaca   •   Berbicara   •   Menulis', 900, 1082, 36)
    line(
      g,
      new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      900,
      1160,
      32,
    )
  }
  field.oninput = redraw
  add(
    m,
    text('Nama untuk sertifikat'),
    field,
    c,
    row(
      btn('Unduh PNG', () => exportPic(c, 'Sertifikat-Lemari-Ajaibku'), '', 'down'),
      btn('Kembali', closeDialog, 'light'),
    ),
  )
  await Promise.all([ready(10), document.fonts.ready])
  redraw()
}
