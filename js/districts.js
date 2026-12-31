const districtChips = document.querySelectorAll('[data-filter]')
const districtItems = document.querySelectorAll('.district')

districtChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const filter = chip.dataset.filter
    districtItems.forEach((item) => {
      item.hidden = filter !== 'all' && item.dataset.group !== filter
    })
    districtChips.forEach((other) => other.setAttribute('aria-pressed', other === chip))
  })
})
