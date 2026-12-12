// Audio lokal. Satu pemutar dialog supaya dua tokoh tidak saling menimpa.
const snd = (() => {
  let ctx,
    bed,
    voiceBuffer,
    loading,
    mutedMic = false,
    source,
    serial = 0,
    cancel,
    step = 0,
    playing = false,
    beat = 0,
    buttonTime = 0
  const settings = Object.assign(
    { music: true, fx: true, voice: true, speed: 1, volume: 0.8 },
    (() => {
      try {
        return JSON.parse(localStorage.getItem('lulu.sound'))
      } catch {}
    })(),
  )
  function save() {
    try {
      localStorage.setItem('lulu.sound', JSON.stringify(settings))
    } catch {}
  }
  const track = 'audio/tokoh.mp3'
  async function decode() {
    try {
      const req = await fetch(track)
      if (!req.ok) throw Error()
      voiceBuffer = await ctx.decodeAudioData(await req.arrayBuffer())
    } catch {
      voiceBuffer = null
    }
  }
  function start() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC()
      bed = ctx.createGain()
      bed.connect(ctx.destination)
      bed.gain.value = 0
      loading = decode()
      mix()
      setInterval(pump, 80)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  }
  function mix() {
    if (!ctx) return
    const volume = !settings.music || mutedMic || document.hidden ? 0 : playing ? 0.045 : 0.3
    bed.gain.setTargetAtTime(volume * settings.volume, ctx.currentTime, 0.065)
  }
  function tone(f, sec, v, type = 'sine', delay = 0, out = ctx.destination, end) {
    const t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + sec)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(v, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + sec)
    o.connect(g)
    g.connect(out)
    o.start(t)
    o.stop(t + sec + 0.02)
  }
  const hz = (n) => 440 * 2 ** ((n - 69) / 12)
  const tunes = [
    [
      0,
      4,
      7,
      9,
      7,
      4,
      2,
      null,
      5,
      9,
      12,
      9,
      7,
      5,
      4,
      null,
      9,
      12,
      16,
      14,
      12,
      9,
      7,
      4,
      2,
      5,
      9,
      7,
      4,
      2,
      0,
      null,
    ],
    [
      7,
      9,
      12,
      null,
      11,
      9,
      7,
      4,
      5,
      7,
      9,
      12,
      9,
      null,
      7,
      null,
      9,
      7,
      4,
      2,
      4,
      7,
      9,
      12,
      11,
      7,
      5,
      4,
      2,
      7,
      0,
      null,
    ],
    [
      0,
      null,
      4,
      7,
      null,
      9,
      7,
      null,
      5,
      null,
      9,
      12,
      null,
      9,
      5,
      null,
      4,
      null,
      9,
      12,
      14,
      null,
      12,
      null,
      7,
      null,
      5,
      4,
      2,
      null,
      0,
      null,
    ],
    [
      0,
      1,
      4,
      5,
      7,
      8,
      7,
      null,
      5,
      4,
      1,
      0,
      1,
      4,
      5,
      null,
      8,
      7,
      5,
      4,
      7,
      5,
      4,
      1,
      5,
      null,
      4,
      1,
      0,
      null,
      0,
      null,
    ],
    [
      0,
      4,
      7,
      12,
      7,
      9,
      7,
      null,
      5,
      9,
      12,
      17,
      16,
      12,
      9,
      null,
      9,
      12,
      16,
      19,
      16,
      12,
      9,
      7,
      5,
      7,
      9,
      11,
      12,
      null,
      12,
      null,
    ],
  ]
  let scene = 1
  function pump() {
    if (!ctx || ctx.state !== 'running' || document.hidden || mutedMic || !settings.music) return
    let now = ctx.currentTime
    if (beat < now - 0.2) beat = now + 0.025
    if (beat > now + 0.12) return
    const k = [0, 0, 1, 1, 0, 2, 3, 1, 2, 0, 4][scene],
      i = step++ % 32
    const base = [60, 62, 60, 62, 60, 65, 62, 64, 62, 65, 62][scene],
      d = [0.29, 0.27, 0.4, 0.3, 0.25][k]
    const n = tunes[k][i],
      delay = Math.max(0, beat - now),
      b = (k === 3 ? [0, 1, 5, 0] : [0, 5, 9, 7])[Math.floor(i / 8)]
    if (i % 4 === 0) tone(hz(base + b - 24), 1.1, 0.21, 'triangle', delay, bed)
    if (i % 4 === 2)
      [0, 7, 12].forEach((a, j) =>
        tone(hz(base + b + a - 12), 0.49, 0.053, 'triangle', delay + j * 0.025, bed),
      )
    if (n !== null) {
      tone(hz(base + n + 12), 0.83, 0.126, 'sine', delay, bed)
      tone(hz(base + n + 24), 0.18, 0.023, 'sine', delay, bed)
    }
    if (k !== 2 && i % 4 === 0) tone(126, 0.14, 0.125, 'sine', delay, bed, 59)
    if (k !== 2 && i % 4 === 2) tone(940, 0.074, 0.038, 'triangle', delay, bed, 440)
    beat += d
  }
  function fx(kind = 'tap') {
    if (!ctx || !settings.fx || mutedMic) return
    if (kind === 'tap' && ctx.currentTime - buttonTime < 0.09) return
    buttonTime = ctx.currentTime
    if (kind === 'oops') return tone(420, 0.43, 0.12, 'sine', 0, ctx.destination, 195)
    if (kind === 'whoosh') return tone(235, 0.48, 0.12, 'triangle', 0, ctx.destination, 1080)
    const list = {
      tap: [600],
      yes: [659, 880, 1318],
      open: [392, 494, 587, 784],
      star: [523, 659, 784, 1046, 1318, 1568],
      finish: [523, 659, 784, 1047, 784, 1047, 1318, 1568, 2093],
      draw: [940, 1430],
    }[kind] || [720]
    list.forEach((f, i) => tone(f, kind === 'tap' ? 0.14 : 0.61, 0.112, 'sine', i * 0.109))
  }
  function stop() {
    serial++
    playing = false
    mix()
    if (source) {
      try {
        source.stop ? source.stop() : source.pause()
      } catch {}
      source = null
    }
    if (cancel) {
      cancel()
      cancel = null
    }
  }
  function pause(ms) {
    return new Promise((resolve) => {
      let t
      let done = () => {
        clearTimeout(t)
        cancel = null
        resolve()
      }
      t = setTimeout(done, ms)
      cancel = done
    })
  }
  async function say(...keys) {
    stop()
    if (!settings.voice || mutedMic) return false
    start()
    const id = serial
    await loading
    if (id !== serial) return false
    playing = true
    mix()
    try {
      for (let key of keys.flat()) {
        if (id !== serial) return false
        if (typeof key === 'number') {
          await pause(key)
          continue
        }
        if (!VOICE[key]) continue
        const [t, d, , r] = VOICE[key],
          rate = r === 'ar' ? settings.speed : 1
        if (voiceBuffer) {
          const s = ctx.createBufferSource()
          s.buffer = voiceBuffer
          s.playbackRate.value = rate
          s.connect(ctx.destination)
          source = s
          s.start(0, t, d)
          await pause((d * 1000) / rate + 100)
        } else {
          const a = new Audio(track)
          source = a
          a.currentTime = t
          a.playbackRate = rate
          await a.play()
          if (serial !== id) {
            a.pause()
            return false
          }
          await pause((d * 1000) / rate)
          a.pause()
        }
      }
      return id === serial
    } catch {
      if (id === serial) flash('Audio belum siap. Coba tombol suara lagi.')
      return false
    } finally {
      if (serial === id) {
        playing = false
        source = null
        mix()
      }
    }
  }
  function set(k, v) {
    settings[k] = v
    if (k === 'voice' && !v) stop()
    save()
    mix()
  }
  function recording(on) {
    if (on) stop()
    mutedMic = on
    mix()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
    mix()
  })
  return {
    settings,
    start,
    fx,
    stop,
    say,
    set,
    recording,
    get ready() {
      return !!voiceBuffer
    },
    level(n) {
      scene = n
      step = 0
    },
    get speaking() {
      return playing
    },
  }
})()
const say = (...keys) => snd.say(...keys)
const cheer = () => ['yes1', 'yes2', 'yes3'][Math.floor(Math.random() * 3)]
