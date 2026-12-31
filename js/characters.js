const charSearch = document.getElementById('charSearch')
const charChips = document.querySelectorAll('[data-filter]')
const charItems = document.querySelectorAll('#charGrid > li')
const charEmpty = document.getElementById('charEmpty')
const charModal = document.getElementById('charModal')

let charPlace = 'all'

const filterCharacters = () => {
  const query = charSearch.value.trim().toLowerCase()
  let shown = 0

  charItems.forEach((item) => {
    const name = item.querySelector('h2').textContent.toLowerCase()
    const visible = (charPlace === 'all' || item.dataset.place === charPlace) && name.includes(query)
    item.hidden = !visible
    if (visible) shown++
  })

  charEmpty.hidden = shown > 0
}

charSearch.addEventListener('input', filterCharacters)

charChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    charPlace = chip.dataset.filter
    charChips.forEach((other) => other.setAttribute('aria-pressed', other === chip))
    filterCharacters()
  })
})

document.getElementById('charGrid').addEventListener('click', (e) => {
  const button = e.target.closest('.char .btn')
  if (!button) return

  const card = button.closest('.char')
  document.getElementById('modalName').textContent = card.querySelector('h2').textContent
  document.getElementById('modalPlace').textContent = card.querySelector('.char__place').textContent
  document.getElementById('modalText').textContent = card.querySelector('p').textContent
  charModal.showModal()
})

charModal.addEventListener('click', (e) => {
  if (e.target === charModal) charModal.close()
})
