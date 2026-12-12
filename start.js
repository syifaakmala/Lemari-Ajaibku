const paint = [
  null,
  home,
  gameMap,
  story,
  labels,
  listening,
  doors,
  dress,
  writing,
  comic,
  celebration,
]
window.addEventListener('resize', fit)
window.addEventListener('orientationchange', () => setTimeout(fit, 250))
document.addEventListener('pointerdown', () => snd.start(), { passive: true })
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button')) {
      snd.start()
      snd.fx('tap')
    }
  },
  true,
)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!dlg.hidden) closeDialog()
    else if (screenNo !== 1) passport()
  }
  if (e.key === 'Tab' && !dlg.hidden) {
    const fields = [...dlg.querySelectorAll('button:not([disabled]),input,textarea,a,select')].filter(
      (x) => x.offsetWidth,
    )
    if (!fields.length) return
    if (e.shiftKey && document.activeElement === fields[0]) {
      e.preventDefault()
      fields.at(-1).focus()
    } else if (!e.shiftKey && document.activeElement === fields.at(-1)) {
      e.preventDefault()
      fields[0].focus()
    }
  }
})
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) closeDialog()
})
pictures.set(1, scene)
rerender()
particles()
document.fonts.ready.then(fit)
pic(3)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker
    .register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => (offlineReady = true))
    .catch(() => {})
}
