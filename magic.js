// Benda bergerak dan penghargaan hanya melapisi layar, tanpa mengganti gambar asli.
const badges = [
  'Penjelajah Kosakata',
  'Pendengar Hebat',
  'Pembaca Cerdas',
  'Pembicara Percaya Diri',
  'Penulis Kreatif',
]
const gifts = ['Lampion madu', 'Bunga jendela', 'Rangkaian bintang', 'Kupu-kupu ceria']
function rewards() {
  P.owned ??= []
  P.decor ??= []
  P.avatar ??= 0
  const b = modal('Koleksi ' + P.name)
  const g = el('div', 'medals')
  badges.forEach((t, i) =>
    g.append(
      add(el('div', P.stars > i ? '' : 'off'), ico(P.stars > i ? 'star' : 'lock'), el('span', '', t)),
    ),
  )
  add(b, g, text('Tokoh paspor', 'center'))
  const choices = row()
  ;['Zaid', 'Zahra', 'Lulu'].forEach((name, i) => {
    const c = canvas(88, 88),
      r = c.getContext('2d')
    const paint = () =>
      r.drawImage(
        pic(4),
        ...[
          [36, 523, 279, 275],
          [310, 535, 284, 283],
          [1000, 112, 200, 165],
        ][i],
        0,
        0,
        88,
        88,
      )
    if (pic(4).naturalWidth) paint()
    else ready(4).then(paint)
    c.style.borderRadius = '50%'
    c.style.width = 'clamp(42px,12vw,80px)'
    const p = btn(
      name,
      () => {
        P.avatar = i
        save()
        rewards()
      },
      i === P.avatar ? 'teal' : 'light',
    )
    p.style.flexDirection = 'column'
    p.prepend(c)
    choices.append(p)
  })
  add(
    b,
    choices,
    el('h3', 'center', P.coins + ' koin • Hiasi kamar Lulu'),
    text(
      'Satu misi baru memberi 10 koin. Pasang atau simpan kembali hiasan yang kamu miliki.',
      'small center',
    ),
  )
  const list = el('div', 'grid')
  gifts.forEach((name, i) => {
    const owned = P.owned.includes(i),
      active = P.decor.includes(i)
    const c = btn(
      '',
      () => {
        if (!owned) {
          if (P.coins < 5) {
            flash('Kumpulkan 5 koin dulu.')
            return
          }
          P.coins -= 5
          P.owned.push(i)
          snd.fx('star')
        }
        if (active) P.decor = P.decor.filter((t) => t !== i)
        else P.decor.push(i)
        save()
        rewards()
      },
      active ? 'teal' : 'light',
    )
    add(
      c,
      add(
        el('span', 'stack'),
        el('span', '', name),
        el('small', '', active ? 'Terpasang • Lepas' : owned ? 'Pasang' : 'Ambil • 5 koin'),
      ),
    )
    list.append(c)
  })
  add(
    b,
    list,
    row(
      btn('Lihat kamar', () => go(1), 'teal', 'home'),
      btn('Peta', () => go(2), '', 'map'),
    ),
  )
}
function roomDecor() {
  if (!P.decor?.length) return
  const c = canvas(1672, 941),
    g = c.getContext('2d')
  layer(0, 0, 1672, 941).append(c)
  for (const x of [185, 1395]) {
    if (P.decor.includes(0)) {
      g.fillStyle = '#835139'
      g.fillRect(x, 0, 5, 126)
      g.save()
      g.shadowColor = '#ffe067'
      g.shadowBlur = 39
      roundBox(g, x - 35, 108, 75, 95, 30, '#ffbf35', '#b4581d', 5)
      g.restore()
      roundBox(g, x - 20, 100, 45, 15, 4, '#9d3925')
      roundBox(g, x - 20, 197, 45, 13, 4, '#9d3925')
      g.fillStyle = '#e05430'
      g.fillRect(x, 210, 6, 32)
    }
  }
  if (P.decor.includes(1)) {
    for (let j = 0; j < 15; j++) {
      let x = 53 + j * 6,
        y = 436 - 40 * Math.sin(j * 1.03)
      g.fillStyle = '#34804a'
      g.fillRect(x, y, 5, 510 - y)
      line(g, '✿', x, y, 42, 'sans-serif', j % 2 ? '#ea6591' : '#ffd354')
    }
    roundBox(g, 34, 452, 131, 60, 19, '#027d78', '#f4d190')
  }
  if (P.decor.includes(2)) {
    for (let i = 0; i < 8; i++) {
      const x = 607 + 64 * i,
        y = 580 + 48 * Math.sin((Math.PI * i) / 7)
      g.fillStyle = '#8e4a1b'
      g.beginPath()
      g.arc(x, y, 15, 0, 7)
      g.fill()
      line(g, '★', x, y, 38, 'sans-serif', '#ffe473')
    }
  }
}
function openPanels(x, y, w, h) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = canvas(w, h)
  const parent = layer(x, y, w, h)
  parent.append(c)
  const g = c.getContext('2d'),
    born = performance.now()
  function draw(now) {
    const p = Math.max(0, Math.min(1, (now - born) / 550))
    if (!parent.isConnected || p === 1) {
      parent.remove()
      return
    }
    const r = w * 0.5 * (1 - Math.cos(p * Math.PI * 0.5)),
      cx = w * 0.5
    g.clearRect(0, 0, w, h)
    const light = g.createRadialGradient(cx, h * 0.45, 3, cx, h * 0.45, h * 0.67)
    light.addColorStop(0, '#fffff9')
    light.addColorStop(0.48, '#ffe074')
    light.addColorStop(1, '#db801b')
    g.fillStyle = light
    g.fillRect(cx - r, 0, r * 2, h)
    for (const side of [-1, 1]) {
      const xx = cx + r * side,
        ww = 9 + Math.sin(p * Math.PI) * 24
      g.beginPath()
      g.moveTo(xx, 0)
      g.lineTo(xx + ww * side, 31 * p)
      g.lineTo(xx + ww * side, h - 31 * p)
      g.lineTo(xx, h)
      g.closePath()
      g.fillStyle = '#b46421'
      g.fill()
      g.lineWidth = 6
      g.strokeStyle = '#ffe98b'
      g.stroke()
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
function ambient(ph) {
  const g = ph.add.graphics()
  let prev = 0,
    focus = 1
  const ink = (x, y, color, r) => g.fillStyle(color).fillCircle(x, y, r)
  const tag = (x, y, ang) => {
    const pts = [
      [-22, -15],
      [14, -15],
      [27, 0],
      [14, 15],
      [-22, 15],
    ].map(([u, v]) => ({
      x: x + u * Math.cos(ang) - v * Math.sin(ang),
      y: y + u * Math.sin(ang) + v * Math.cos(ang),
    }))
    g.fillStyle(0xfff3be).fillPoints(pts, true).lineStyle(3, 0xc88929).strokePoints(pts, true)
    ink(x + 11 * Math.cos(ang), y + 11 * Math.sin(ang), 0xba7522, 3)
  }
  function butterfly(x, y, t) {
    const w = 8 + Math.abs(18 * Math.sin(8 * t))
    g.fillStyle(0xffac27)
      .fillEllipse(x - 0.41 * w, y - 10, w, 23)
      .fillEllipse(x + 0.41 * w, y - 10, w, 23)
    g.fillStyle(0xffe058)
      .fillEllipse(x - 0.34 * w, y + 5, 0.73 * w, 15)
      .fillEllipse(x + 0.34 * w, y + 5, 0.73 * w, 15)
    g.fillStyle(0x623726).fillEllipse(x, y, 4, 26)
  }
  const blink = (x, y, r, col) => {
    g.fillStyle(col).fillEllipse(x, y, r * 1.5, r * 2.45)
    g.lineStyle(4, 0x382b31)
    g.beginPath()
    g.arc(x, y - r * 0.2, r * 0.89, 0.25, Math.PI - 0.25)
    g.strokePath()
  }
  ph.events.on('update', (ms) => {
    g.clear()
    if (!dlg.hidden) return
    if (focus !== screenNo) {
      prev = ms
      focus = screenNo
    }
    let t = (ms - prev) / 1000
    const sin = Math.sin
    if (screenNo === 1 || screenNo === 3) {
      if (screenNo === 1 && t % 4.5 > 4.36) {
        blink(793, 277, 14, 0x2ac4aa)
        blink(871, 271, 13, 0x2ac4aa)
      }
      const a = screenNo === 1 ? 0.55 : 1
      for (let i = 0; i < 3; i++) {
        const v = (t * a + i * 1.67) % 5
        if (v > 1.55) continue
        const x = 827 + Math.sin(v * 1.9 + i * 1.3) * v * 232
        tag(x, (screenNo === 1 ? 565 : 537) - v * 178 + sin(9 * v) * 14, v * 1.8 + i)
      }
    }
    if (screenNo === 2 || (screenNo === 1 && P.decor?.includes(3)))
      butterfly(880 + Math.sin(t * 0.59) * 591, 720 + sin(1.34 * t) * 54 + sin(t * 3) * 16, t)
    if (screenNo === 5 && snd.speaking) {
      for (let i = 0; i < 3; i++) {
        const f = (t * 0.65 + i / 3) % 1
        g.lineStyle(7, 0xffe376, (1 - f) * 0.87)
        g.beginPath()
        g.arc(721, 199, 78 + f * 108, Math.PI * 0.84, Math.PI * 1.21)
        g.strokePath()
      }
      for (let i = 0; i < 7; i++)
        g.fillStyle(0xfff7b7).fillRoundedRect(
          776 + i * 18,
          446,
          11,
          10 + 18 * Math.abs(sin(t * 10 + i * 0.53)),
          6,
        )
    }
    if (screenNo === 10) {
      for (let i = 0; i < 34; i++) {
        let y = ((130 * t + i * 209) % 1150) - 115,
          x = 20 + ((i * 419) % 1580) + sin(t + i) * 45
        g.fillStyle([0xffbf32, 0x14bfab, 0xe3526e, 0xfff6c7][i % 4], 0.87).fillRoundedRect(
          x,
          y,
          6 + 7 * Math.abs(sin(t * 4 + i)),
          13,
          2,
        )
      }
    }
  })
}
