const arenaChips = document.querySelectorAll('[data-arena-filter]')
const arenaCards = document.querySelectorAll('[data-danger]')
const arenaCount = document.getElementById('arenaCount')

const filterArenas = (type) => {
  let shown = 0

  arenaCards.forEach((card) => {
    const danger = Number(card.dataset.danger)
    const visible = type === 'all' || (type === 'mild' && danger <= 3) || (type === 'deadly' && danger >= 4)
    card.hidden = !visible
    if (visible) shown++
  })

  arenaChips.forEach((chip) => {
    chip.setAttribute('aria-pressed', chip.dataset.arenaFilter === type)
  })

  arenaCount.textContent = `Показано: ${shown} из ${arenaCards.length}`
}

arenaChips.forEach((chip) => {
  chip.addEventListener('click', () => filterArenas(chip.dataset.arenaFilter))
})

filterArenas('all')
