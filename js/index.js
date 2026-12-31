const target = new Date('2027-04-01T12:00:00')
const cells = document.querySelectorAll('#countdown [data-unit]')

const tick = () => {
  const diff = Math.max(0, target - new Date())
  const parts = {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60
  }
  cells.forEach(c => c.textContent = String(parts[c.dataset.unit]).padStart(2, '0'))
}

tick()
setInterval(tick, 1000)
