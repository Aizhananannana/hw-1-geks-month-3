document.querySelectorAll('[data-tab-slider]').forEach((slider) => {
  const tablist = slider.querySelector('[role="tablist"]')
  const tabs = [...slider.querySelectorAll('[role="tab"]')]
  const panels = [...slider.querySelectorAll('[role="tabpanel"]')]

  const indicator = document.createElement('span')
  indicator.className = 'tab-slider__indicator'
  indicator.setAttribute('aria-hidden', 'true')
  tablist.append(indicator)

  slider.style.setProperty('--count', tabs.length)

  const select = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index
      tab.setAttribute('aria-selected', active)
      tab.tabIndex = active ? 0 : -1
      panels[i].inert = !active
    })
    slider.style.setProperty('--index', index)
    if (focus) tabs[index].focus()
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)))

  tablist.addEventListener('keydown', (e) => {
    const current = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
    const last = tabs.length - 1
    const moves = {
      ArrowRight: current === last ? 0 : current + 1,
      ArrowLeft: current === 0 ? last : current - 1,
      Home: 0,
      End: last
    }
    if (e.key in moves) {
      e.preventDefault()
      select(moves[e.key], true)
    }
  })

  select(0)
})
