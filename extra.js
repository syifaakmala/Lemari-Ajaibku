function dictionary() {
  const d = modal('Kamus bergambar', true)
  add(d, text('Pilih satu gambar. Dengarkan kata, lalu bandingkan bunyi akhirnya dalam kalimat.'))
  const g = el('div', 'grid three')
  for (const i of all) {
    const b = option(i, () => {
      const m = modal(names[i])
      add(
        m,
        row(thumb(i)),
        ar(words[i]),
        btn('Dengarkan kata', () => say('w' + i), 'light', 'speaker'),
        ar(phrase(i)),
        text('Aku memakai ' + names[i].toLowerCase() + '.', 'center'),
        row(
          btn('Ulangi kalimat', () => say('s' + i), 'teal', 'speaker'),
          btn('Kamus', dictionary, 'light', 'book'),
        ),
      )
      say('w' + i, 600, 's' + i)
    })
    add(b, ar(words[i]), text(names[i]))
    g.append(b)
  }
  d.append(g)
}
function playground() {
  const d = modal('Taman Bermain')
  add(d, text('Pilih permainan. Di sini kamu bebas berlatih tanpa mengubah nilai atau bintang.'))
  const g = el('div', 'grid')
  for (const [t, fn, ic] of [
    ['Roda Ajaib', wheel, 'reset'],
    ['Pasangan Kartu', memory, 'book'],
    ['Bingo Pakaian', bingo, 'star'],
    ['Keranjang Lulu', basket, 'game'],
    ['Desainer Cilik', designer, 'edit'],
    ['Pesanan Rahasia', secret, 'player'],
  ])
    g.append(btn(t, fn, 'light', ic))
  d.append(g)
}
function miniEnd(run, t = 'Hebat! Permainan selesai.') {
  P.coins = (P.coins || 0) + 2
  save()
  const d = modal('Kamu berhasil!')
  d.append(text('+2 koin', 'badge center'))
  add(
    d,
    text(t, 'center'),
    row(btn('Main lagi', run, '', 'reset'), btn('Taman Bermain', playground, 'teal', 'game')),
  )
  snd.fx('finish')
  say(cheer())
}
async function wheel() {
  let d = modal('Roda Ajaib')
  const c = canvas(600, 600),
    g = c.getContext('2d')
  c.className = 'wheel'
  add(d, text('▼', 'center'), c)
  const res = text('Putar dan ucapkan nama pakaian dalam bahasa Arab.', 'center')
  let current = 0,
    turn = 0,
    i = -1
  const send = btn(
    'Dengar contoh',
    () => {
      if (i >= 0) say('w' + i, 's' + i)
    },
    'teal',
    'speaker',
  )
  send.hidden = true
  const spin = btn('Putar', () => {
    i = shuffle(all)[0]
    spin.disabled = true
    send.hidden = true
    snd.fx('open')
    res.textContent = '…'
    current += 360 * 4 + ((360 - ((i * 60 + current) % 360)) % 360)
    c.style.transform = 'rotate(' + current + 'deg)'
    later(
      () => {
        spin.disabled = false
        send.hidden = false
        snd.fx('yes')
        res.textContent = [
          'Sebutkan namanya.',
          'Peragakan cara memakainya.',
          'Ucapkan kalimat “Aku memakai …” dalam bahasa Arab.',
        ][turn++ % 3]
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 30 : 2850,
    )
  })
  add(d, res, row(spin, send, btn('Kembali', playground, 'light')))
  say('wheel')
  await ready(4)
  g.translate(300, 300)
  for (const i of all) {
    g.save()
    g.rotate((Math.PI * i) / 3)
    g.fillStyle = ['#efb8c4', '#89d5b7', '#fee5a4', '#c0bddf', '#b1e7eb', '#ffd4a3'][i]
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 288, (-Math.PI * 2) / 3, -Math.PI / 3)
    g.closePath()
    g.fill()
    g.strokeStyle = '#0c5362'
    g.lineWidth = 6
    g.stroke()
    g.save()
    g.beginPath()
    g.arc(0, -184, 76, 0, 2 * Math.PI)
    g.clip()
    g.drawImage(pic(4), ...crops[i], -74, -257, 148, 148)
    g.restore()
    g.restore()
  }
  g.fillStyle = '#087666'
  g.beginPath()
  g.arc(0, 0, 65, 0, Math.PI * 2)
  g.fill()
  line(g, '★', 0, 0, 73, 'sans-serif', '#ffd456')
}
function memory() {
  const b = modal('Pasangan Kartu', true),
    g = el('div', 'grid'),
    score = text('0 dari 6 pasangan', 'center')
  let a = null,
    n = 0,
    lock = false
  add(b, score, g, btn('Taman Bermain', playground, 'light'))
  say('memory')
  for (const type of [0, 1]) {
    const col = el('div', 'grid')
    const group = add(el('div', 'stack'), text(type ? 'Kata' : 'Gambar', 'center'), col)
    g.append(group)
    shuffle(all).forEach((i, k) => {
      const c = btn(
        '?',
        () => {
          if (lock || a?.type === type) return
          c.replaceChildren(type ? ar(words[i]) : thumb(i))
          c.classList.add('selected')
          if (type) say('w' + i)
          if (!a) {
            a = { c, type, i }
            return
          }
          if (a.i === i) {
            c.disabled = a.c.disabled = true
            n++
            snd.fx('yes')
            score.textContent = n + ' dari 6 pasangan'
            a = null
            if (n === 6) later(() => miniEnd(memory), 650)
          } else {
            lock = true
            later(() => {
              ;[a.c, c].forEach((y) => {
                y.textContent = '?'
                y.classList.remove('selected')
              })
              a = null
              lock = false
            }, 1100)
          }
        },
        'light',
      )
      c.classList.add('memory-btn')
      c.style.cssText =
        'padding:2px;font-size:26px;min-width:0;overflow:hidden;height:clamp(65px,17vh,114px)'
      c.setAttribute('aria-label', (type ? 'Kata ' : 'Gambar ') + (k + 1))
      col.append(c)
    })
  }
}
function bingo() {
  const b = modal('Bingo Pakaian')
  let list = []
  say('bingo')
  const g = pictureButtons(all, (i) => {
    if (list.includes(i)) list = list.filter((x) => x !== i)
    else if (list.length < 4) list.push(i)
    Array.from(g.children).forEach((e, k) => e.classList.toggle('selected', list.includes(k)))
    play.disabled = list.length !== 4
  })
  const play = btn('Mulai bingo', () => {
    const m = modal('Dengar dan tandai')
    const board = el('div', 'grid'),
      remaining = shuffle(list),
      marked = []
    const cue = () => say('w' + remaining[0])
    for (const n of list) {
      const v = option(n, () => {
        if (n !== remaining[0]) {
          snd.fx('oops')
          cue()
          return
        }
        marked.push(n)
        remaining.shift()
        v.disabled = true
        v.classList.add('correct')
        v.append(ar(words[n]))
        if (!remaining.length) {
          miniEnd(bingo, 'Bingo! Sebutkan keempat kata ini kepada teman.')
          const room = dlg.querySelector('.content')
          room.prepend(row(...marked.map(thumb)))
          return
        }
        snd.fx('yes')
        cue()
      })
      board.append(v)
    }
    add(
      m,
      row(btn('Dengar Lagi', cue, 'teal', 'speaker'), btn('Kembali', playground, 'light')),
      board,
    )
    enableTalk()
    cue()
  })
  play.disabled = true
  add(b, text('Pilih empat gambar untuk papanmu.'), g, row(play, btn('Kembali', playground, 'light')))
}
function basket() {
  const b = modal('Keranjang Lulu', true)
  const order = shuffle(all),
    box = row(),
    label = ar(''),
    progress = text('', 'center')
  box.classList.add('card')
  box.dataset.drop = 'basket'
  let n = 0
  function cue() {
    progress.textContent = n + ' dari 6 pakaian'
    label.textContent = words[order[n]]
    say('w' + order[n])
  }
  const layout = shuffle(all)
  const g = pictureButtons(layout, (i, j) => {
    if (order[n] !== i) {
      snd.fx('oops')
      flash('Coba cari ' + names[order[n]].toLowerCase() + '.')
      cue()
      return
    }
    const p = thumb(i)
    p.style.width = '62px'
    box.append(p)
    g.children[j].disabled = true
    snd.fx('yes')
    if (++n === 6) miniEnd(basket)
    else cue()
  })
  Array.from(g.children).forEach((t, k) =>
    draggable(t, words[layout[k]], () => {
      if (!t.disabled) t.onclick()
    }),
  )
  add(
    b,
    text('Ketuk pakaian atau seret ke keranjang sesuai kata.', 'center'),
    row(progress, label, btn('Dengar', cue, 'teal', 'speaker')),
    add(box, text('Keranjang')),
    g,
    btn('Kembali', playground, 'light'),
  )
  cue()
}
function designer() {
  const b = modal('Desainer Cilik'),
    c = canvas(620, 510),
    g = c.getContext('2d')
  c.className = 'ink sheet'
  c.style.cssText = 'width:min(100%,485px);height:auto;max-height:none'
  const path = new Path2D(
    'M229 35Q310 104 391 35L475 65L589 200L490 286L446 232L456 478H164L174 232L130 286L31 200L145 65Z',
  )
  let base = '#5ed0c8',
    draw = '#9a2538',
    strokes = [],
    current = null
  function render() {
    g.fillStyle = '#fffbeb'
    g.fillRect(0, 0, 620, 510)
    g.fillStyle = base
    g.fill(path)
    g.save()
    g.clip(path)
    paintLines(g, strokes)
    g.restore()
    g.strokeStyle = '#183c4f'
    g.lineWidth = 5
    g.stroke(path)
    g.beginPath()
    g.moveTo(310, 83)
    g.lineTo(310, 478)
    g.stroke()
    for (let y = 120; y < 470; y += 60) {
      g.beginPath()
      g.arc(326, y, 7, 0, 7)
      g.fillStyle = '#ffdf72'
      g.fill()
      g.stroke()
    }
  }
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId)
    current = { xy: localPoint(e, c), w: 16, col: draw }
    strokes.push(current)
    current.xy.push(current.xy[0] + 1, current.xy[1])
    render()
  }
  c.onpointermove = (e) => {
    if (current) {
      current.xy.push(...localPoint(e, c))
      render()
    }
  }
  c.onpointerup = c.onpointercancel = () => (current = null)
  const tools = row()
  colors.forEach((color, i) => {
    const k = btn(
      '●',
      () => {
        draw = color
        Array.from(tools.children).forEach((x) => x.classList.toggle('selected', x === k))
      },
      'light',
    )
    k.style.color = color
    k.style.fontSize = '27px'
    k.setAttribute('aria-label', ['Biru tua', 'Hijau', 'Merah', 'Ungu', 'Kuning', 'Biru'][i])
    tools.append(k)
  })
  add(
    b,
    text('Pilih warna. Buat motif kemeja, lalu ceritakan hasilnya.', 'center'),
    c,
    tools,
    row(
      btn(
        'Warna kain',
        () => {
          base = draw
          render()
        },
        'light',
      ),
      btn(
        'Batal',
        () => {
          strokes.pop()
          render()
        },
        'light',
      ),
      btn('Dengar', () => say('s0'), 'teal', 'speaker'),
      btn('Simpan', () => exportPic(c, 'Kemejaku'), '', 'down'),
    ),
    btn('Kembali', playground, 'light'),
  )
  render()
  say('design')
}
function secret() {
  const options = [
      [0, 1],
      [5, 4],
      [3, 1],
      [0, 2],
      [0, 4],
      [3, 4],
    ],
    k = Math.floor(Math.random() * 6),
    set = options[k],
    j = k % 2
  const b = modal('Pesanan Rahasia')
  say('secret')
  add(
    b,
    text(
      'Pemain pertama menjadi ' +
        heroName[j] +
        '. Hafalkan dua gambar ini, lalu sembunyikan kartunya dari teman.',
    ),
    row(...set.map(thumb)),
    btn('Sembunyikan kartu', () => {
      const m = modal('Lulu bertanya kepada ' + heroName[j])
      const sel = []
      const board = pictureButtons(all, (i) => {
        if (sel.includes(i)) sel.splice(sel.indexOf(i), 1)
        else if (sel.length < 2) sel.push(i)
        Array.from(board.children).forEach((x, n) => x.classList.toggle('selected', sel.includes(n)))
        check.disabled = sel.length !== 2
      })
      const check = btn('Buka pesanan', () => {
        const count = sel.filter((n) => set.includes(n)).length
        const r = modal(count + ' dari 2 pakaian cocok')
        add(
          r,
          row(...set.map(thumb)),
          ...set.map((i) => ar(phrase(i))),
          row(
            btn('Dengar', () => say(set.map((i) => 's' + i)), 'teal'),
            btn('Tukar peran', secret),
            btn('Kembali', playground, 'light'),
          ),
        )
      })
      check.disabled = true
      add(
        m,
        ar(question(j)),
        text(
          'Pemain kedua bertanya sebagai Lulu. Dengarkan dua jawaban teman dan pilih kedua gambarnya.',
        ),
        board,
        row(
          btn('Dengar pertanyaan', () => say('q' + j), 'light'),
          check,
        ),
      )
    }),
    btn('Kembali', playground, 'light'),
  )
}
