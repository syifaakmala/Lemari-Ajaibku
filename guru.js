const aspects = ['Kosakata', 'Menyimak', 'Membaca', 'Berbicara', 'Menulis']
function players() {
  const b = modal('Pilih pemain')
  add(b, text('Pakai nama panggilan. Setiap pemain punya paspor sendiri di peramban ini.'))
  profiles.players.forEach((p, i) =>
    b.append(
      btn(
        p.name + '  •  ' + p.stars + '/5 ★',
        () => {
          profiles.index = i
          P = p
          save()
          go(1)
        },
        i === profiles.index ? 'teal' : 'light',
        'player',
      ),
    ),
  )
  const input = el('input')
  input.type = 'text'
  input.placeholder = 'Nama panggilan'
  input.maxLength = 24
  input.value = P.name
  input.onfocus = () => input.select()
  input.setAttribute('aria-label', 'Nama panggilan')
  function setPlayer(newOne) {
    const name = input.value.trim()
    if (
      !name ||
      profiles.players.some(
        (p, i) => p.name.toLowerCase() === name.toLowerCase() && (newOne || i !== profiles.index),
      )
    ) {
      flash('Pilih nama panggilan lain.')
      input.focus()
      input.select()
      return
    }
    if (newOne) {
      profiles.players.push(blank(name))
      profiles.index = profiles.players.length - 1
      P = profiles.players.at(-1)
    } else P.name = name
    save()
    go(1)
  }
  add(
    b,
    input,
    row(
      btn('Ganti nama', () => setPlayer(false), 'light'),
      btn('Tambah pemain', () => setPlayer(true)),
    ),
    btn(
      'Hapus progres ' + P.name,
      () =>
        confirmBox(
          'Hapus progres?',
          'Nama dan hasil ' + P.name + ' di perangkat ini akan hilang.',
          () => {
            profiles.players.splice(profiles.index, 1)
            if (!profiles.players.length) profiles.players = [blank()]
            P = profiles.players[0]
            profiles.index = 0
            save()
            go(1)
          },
        ),
      'danger',
    ),
  )
}
function settings() {
  const b = modal('Pengaturan')
  for (const [key, label] of [
    ['music', 'Musik pengiring'],
    ['fx', 'Efek suara'],
    ['voice', 'Dialog dan suara Arab'],
  ]) {
    const toggle = el('input')
    toggle.type = 'checkbox'
    toggle.checked = snd.settings[key]
    toggle.onchange = () => {
      snd.set(key, toggle.checked)
      if (key === 'voice' && toggle.checked) say('hello')
      rerender()
    }
    add(b, add(el('label', 'row between card'), text(label), toggle))
  }
  const vol = el('input')
  vol.type = 'range'
  vol.min = 0
  vol.max = 100
  vol.value = snd.settings.volume * 100
  vol.oninput = () => snd.set('volume', +vol.value / 100)
  b.append(add(el('label', 'row between card'), text('Volume musik'), vol))
  const speed = el('select')
  speed.setAttribute('aria-label', 'Tempo pelafalan')
  ;[
    [0.84, 'Pelan'],
    [1, 'Biasa'],
    [1.08, 'Sedikit cepat'],
  ].forEach(([v, t]) => {
    const o = el('option', '', t)
    o.value = v
    speed.append(o)
  })
  speed.value = snd.settings.speed
  speed.onchange = () => {
    snd.set('speed', +speed.value)
    say('w0', 's0')
  }
  add(
    b,
    add(el('label', 'stack'), text('Tempo bahasa Arab'), speed),
    row(
      btn('Pemain', players, 'light', 'player'),
      btn('Contoh suara', () => say('hello', 'w0', 's0'), 'teal', 'speaker'),
    ),
  )
  if (document.fullscreenEnabled)
    b.append(
      btn(
        document.fullscreenElement ? 'Keluar layar penuh' : 'Layar penuh',
        async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen()
            else await document.documentElement.requestFullscreen()
            closeDialog()
          } catch {
            flash('Peramban belum mendukung layar penuh.')
          }
        },
        'light',
        'expand',
      ),
    )
  b.append(
    text(
      offlineReady
        ? 'Siap dimainkan tanpa internet di peramban ini.'
        : 'Mode offline aktif setelah seluruh aset selesai dimuat melalui HTTPS atau localhost.',
      'small muted',
    ),
  )
  if (!stored) b.append(text('Progres hanya tersimpan selama sesi ini.'))
}
function passport() {
  const b = modal('Paspor ' + P.name)
  b.append(
    btn('Teman belajarku • ' + ['Zaid', 'Zahra', 'Lulu'][P.avatar || 0], rewards, 'light', 'player'),
  )
  add(
    b,
    text(
      P.stars +
        ' dari 5 bintang • ' +
        (P.stars === 5 ? 'Semua misi selesai' : 'Tujuan berikutnya, ' + sceneNames[route[P.stars]]),
    ),
  )
  route.forEach((n, i) => {
    const t = i === 4 ? 'Bengkel Label & Studio Komik' : sceneNames[n]
    const c = btn(
      t,
      () => level(i),
      P.stars === i ? '' : 'light',
      i < P.stars ? 'star' : i === P.stars ? 'arrow' : 'lock',
    )
    c.disabled = i > P.stars
    b.append(c)
  })
  b.append(btn('Koin, lencana & koleksi', rewards, 'light', 'star'))
  add(
    b,
    row(
      btn('Latihan mandiri', evaluation, 'teal'),
      btn('Hasil belajar', results, 'light'),
      btn('Pemain', players, 'light', 'player'),
    ),
  )
  if (P.stars === 5) b.append(btn('Sertifikat & perayaan', () => go(10)))
}
function evaluation() {
  const b = modal('Aku siap sendiri!')
  add(
    b,
    text(
      'Pilih latihan. Kerjakan tanpa membuka kamus. Mintalah guru memeriksa jawaban lisan dan tulisan.',
    ),
  )
  ;[
    'A. Dengarkan dua pesan',
    'B. Baca dan cocokkan',
    'C. Berbicara',
    'D. Tulis satu kalimat',
  ].forEach((t, i) =>
    b.append(
      btn(
        t + (P.marks[i + 1] != null ? '  ✓' : ''),
        [() => quiz(1), () => quiz(2), oral, writeTest][i],
        'light',
      ),
    ),
  )
  add(
    b,
    row(
      btn('Hasil belajar', results, 'teal'),
      btn('Aku bisa sendiri', () => reflect('Mandiri')),
      btn('Aku perlu bantuan', () => reflect('Perlu bantuan'), 'light'),
    ),
  )
}
function reflect(value) {
  P.reflection = value
  save()
  results()
}
function quiz(section) {
  const listening = section === 1,
    keys = listening ? [1, 2] : [2, 0],
    options = listening
      ? [
          [5, 1, 4],
          [0, 3, 2],
        ]
      : [
          [3, 2],
          [0, 5],
        ]
  const given = []
  function ask(k) {
    const b = modal((listening ? 'Menyimak' : 'Membaca') + ' • ' + (k + 1) + '/2')
    function answer(i) {
      given.push(i)
      if (k === 0) {
        ask(1)
        return
      }
      const score = given.reduce((total, v, j) => total + Number(keys[j] === v), 0)
      P.marks[section] = score
      P.work['quiz' + section] = given
      save()
      const d = modal('Hasil ' + aspects[section])
      add(d, text(score + ' dari 2 jawaban tepat.', 'center'))
      keys.forEach((v, j) =>
        add(
          d,
          card(
            row(thumb(v), ar(listening ? phrase(v) : words[v])),
            text(
              'Pilihanmu nomor ' +
                (j + 1) +
                ' • ' +
                names[given[j]] +
                (given[j] === v ? ' ✓' : '  |  Coba lagi.'),
            ),
          ),
        ),
      )
      d.append(
        row(
          btn('Latihan lain', evaluation),
          btn('Ulangi', () => quiz(section), 'light'),
        ),
      )
    }
    if (listening) {
      enableTalk()
      const cue = () => say('s' + keys[k], 5000, 's' + keys[k])
      add(
        b,
        text('Dengarkan pesannya, lalu pilih gambar yang sesuai.'),
        btn('Dengar Lagi', cue, 'teal', 'speaker'),
        pictureButtons(options[k], answer),
      )
      cue()
    } else {
      add(b, text('Pilih kata yang cocok dengan gambar.'), row(thumb(keys[k])))
      const g = el('div', 'grid')
      options[k].forEach((i) => {
        const c = btn('', () => answer(i), 'light')
        c.append(ar(words[i]))
        g.append(c)
      })
      b.append(g)
    }
  }
  ask(0)
}
function oral() {
  const b = modal('Tunjukkan kemampuanmu')
  add(
    b,
    text('1. Tanyakan kepada Zahra apa yang ia pakai.'),
    text('2. Jadilah Zaid. Bayangkan kamu memakai jaket. Dengarkan lalu jawab pertanyaan guru.'),
    btn('Dengar pertanyaan', () => say('q0'), 'teal', 'speaker'),
  )
  recorder(b)
  b.append(btn('Kembali', evaluation))
}
function writeTest() {
  const b = modal('Menulis mandiri', true)
  const lines = (P.work.test ??= [])
  const pad = sketch(1100, 300, lines, '#172f55', 9, save)
  pad.c.classList.add('paper')
  add(
    b,
    text('Tulis “Aku memakai sepatu” dalam bahasa Arab. Mulailah dari kanan.'),
    pad.c,
    row(
      btn('Batal', pad.undo, 'light', 'reset'),
      btn('Bersihkan', pad.clear, 'light'),
      btn('Simpan jawaban', () => {
        if (!hasInk(lines)) {
          flash('Tulis kalimatmu di atas garis.')
          return
        }
        P.marks[4] = null
        save()
        evaluation()
      }),
    ),
  )
}
function total(p) {
  return p.marks.every((v) => v !== null) ? p.marks.reduce((a, v) => a + v, 0) * 10 : null
}
function results() {
  const b = modal('Hasil belajar • ' + P.name)
  add(
    b,
    text('Bintang petualangan  ' + P.stars + '/5', 'center'),
    text(
      'Nilai belajar  ' + (total(P) === null ? '• Menunggu penilaian lengkap' : total(P) + '/100'),
      'center',
    ),
  )
  P.marks.forEach((s, i) =>
    add(
      b,
      add(
        el('div', 'row between card'),
        text(aspects[i]),
        text(
          s === null ? ([1, 2].includes(i) ? 'Belum dikerjakan' : 'Perlu penilaian guru') : s + '/2',
        ),
      ),
    ),
  )
  if (P.reflection) b.append(text('Refleksi • ' + P.reflection))
  if (P.note) b.append(text('Pesan guru • ' + P.note))
  const practice = all.filter((i) => P.errs[i] > 0).sort((a, b) => P.errs[b] - P.errs[a])
  if (practice.length)
    b.append(
      card(
        text('Kata yang pernah tertukar'),
        row(...practice.map((i) => btn(names[i], () => say('w' + i, 's' + i), 'light', 'speaker'))),
      ),
    )
  b.append(btn('Koin, lencana & koleksi', rewards, 'light', 'star'))
  add(
    b,
    row(
      btn('Latihan mandiri', evaluation),
      btn('Kamus', dictionary, 'light', 'book'),
      btn('Kembali ke permainan', closeDialog, 'teal'),
    ),
  )
}
function teacher() {
  const m = modal('Ruang Guru', true)
  add(
    m,
    text('Pemain aktif • ' + P.name),
    text(
      'Catatan di peramban ini hanya untuk pendampingan. Gunakan perangkat yang sama untuk melihat hasil. Menu ini tanpa kata sandi.',
      'small muted',
    ),
    row(
      btn('Ganti pemain', players, 'light', 'player'),
      btn('Nilai ' + P.name, grade, 'teal', 'edit'),
      btn('Ekspor CSV', csv, '', 'down'),
    ),
    ...profiles.players.map((p) =>
      add(
        el('div', 'row between card'),
        text(p.name),
        text('★ ' + p.stars + '/5'),
        text(total(p) == null ? 'Nilai belum lengkap' : total(p) + '/100'),
      ),
    ),
  )
  const details = el('details')
  details.append(el('summary', '', 'Panduan tiga pertemuan'))
  add(
    details,
    text(
      '1. Buka cerita, kenalkan enam kata dan pasang label. Latih percakapan, lalu simak tiga pesan.',
    ),
    text('2. Baca petunjuk tiga pintu. Mainkan tiga acara, Pesanan Rahasia, dan Roda Ajaib.'),
    text(
      '3. Mainkan Bingo, tulis label dan buat komik. Gunakan Latihan Mandiri untuk penilaian, lalu minta siswa mengisi refleksi.',
    ),
  )
  add(
    m,
    details,
    row(
      btn('Latihan mandiri', evaluation),
      btn('Uji kosakata', oralWords, 'teal'),
      btn('Kartu pesanan', secret, 'light'),
    ),
  )
}
function oralWords() {
  const list = shuffle(all)
  function ask(i, n) {
    if (i === 6) {
      P.marks[0] = n >= 5 ? 2 : n >= 3 ? 1 : 0
      P.work.vocab = n
      save()
      grade()
      return
    }
    const b = modal('Uji kosakata • ' + (i + 1) + '/6')
    add(
      b,
      text('Minta siswa menyebut nama pakaian ini dalam bahasa Arab.'),
      row(thumb(list[i])),
      row(
        btn('Perlu latihan', () => ask(i + 1, n), 'light'),
        btn('Tepat', () => ask(i + 1, n + 1)),
      ),
    )
  }
  ask(0, 0)
}
function grade() {
  const b = modal('Penilaian • ' + P.name, true)
  add(
    b,
    text(
      'Setiap aspek bernilai 0 sampai 2. Jumlah skor × 10 menghasilkan nilai akhir setelah semua aspek lengkap.',
      'small',
    ),
  )
  const tips = [
    '0 untuk 0 sampai 2 kata tepat. 1 untuk 3 atau 4 kata. 2 untuk 5 atau 6 kata.',
    null,
    null,
    '0 jika kedua ujaran keliru meski dibantu. 1 untuk satu ujaran tepat atau keduanya dengan bantuan. 2 jika keduanya jelas, mandiri dan sesuai peran.',
    '0 jika sulit dibaca atau makna tidak sesuai. 1 jika terbaca tetapi huruf kurang atau salah sambung. 2 jika kalimat sesuai dan huruf tersambung dengan tepat.',
  ]
  let marks = P.marks.slice()
  marks.forEach((v, i) => {
    const c = card(el('h3', '', aspects[i]))
    b.append(c)
    if (i === 3) add(c, ar(question(1)), ar(phrase(3)))
    if (i === 4) {
      if (hasInk(P.work.test)) {
        const ink = canvas(1100, 300)
        ink.className = 'paper'
        paintLines(ink.getContext('2d'), P.work.test)
        c.append(ink)
      }
      add(c, ar(phrase(4)))
    }
    if (tips[i]) {
      c.append(text(tips[i], 'small'))
      const ctl = row()
      ;[0, 1, 2].forEach((n) => {
        const q = btn(
          n + '',
          () => {
            marks[i] = n
            Array.from(ctl.children).forEach((e, j) => {
              e.className = 'btn ' + (j === n ? 'teal' : 'light')
            })
          },
          n === v ? 'teal' : 'light',
        )
        ctl.append(q)
      })
      c.append(ctl)
    } else c.append(text('Otomatis • ' + (v === null ? 'belum dikerjakan' : v + ' dari 2 tepat')))
  })
  const input = el('textarea')
  input.value = P.note || ''
  input.placeholder = 'Kamu sudah bisa … Mari berlatih lagi …'
  input.maxLength = 450
  add(
    b,
    input,
    btn('Simpan penilaian', () => {
      P.marks = marks
      P.note = input.value.trim()
      save()
      results()
    }),
  )
}
function csv() {
  const quote = (v) => {
    let s = String(v ?? '').replace(/[\r\n]/g, ' ')
    if (/^\s*[=+@-]/.test(s)) s = "'" + s
    return '"' + s.replace(/"/g, '""') + '"'
  }
  const rows = [
    ['Nama panggilan', 'Bintang', ...aspects, 'Nilai', 'Refleksi', 'Pesan guru'],
    ...profiles.players.map((p) => [p.name, p.stars, ...p.marks, total(p), p.reflection, p.note]),
  ]
  const file = new Blob(['\uFEFF' + rows.map((r) => r.map(quote).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const u = URL.createObjectURL(file)
  download(u, 'Catatan-Belajar-Lulu.csv')
  setTimeout(() => URL.revokeObjectURL(u), 30000)
}
