
document.querySelectorAll('[data-tab-slider]').forEach((slider) => {

    const tablist = slider.querySelector('[role="tablist"]')
    const tabs = slider.querySelectorAll('[role="tab"]')
    const panels = slider.querySelectorAll('[role="tabpanel"]')

    const indicator = document.createElement('span')
    indicator.className = 'tab-slider__indicator'
    indicator.setAttribute('aria-hidden', 'true')
    tablist.append(indicator)

    slider.style.setProperty('--count', tabs.length)

    const hide = () => {
        tabs.forEach((tab) => {
            tab.setAttribute('aria-selected', 'false')
            tab.tabIndex = -1
        })

        panels.forEach((panel) => {
            panel.inert = true
        })
    }

    const show = (i) => {
        tabs[i].setAttribute('aria-selected', 'true')
        tabs[i].tabIndex = 0

        panels[i].inert = false

        slider.style.setProperty('--index', i)
    }

    hide()
    show(0)

    tabs.forEach((tab, index) => {
        tab.onclick = () => {
            hide()
            show(index)
        }
    })

    tablist.addEventListener('keydown', (event) => {

        let current = 0

        tabs.forEach((tab, index) => {
            if (tab.getAttribute('aria-selected') === 'true') {
                current = index
            }
        })

        if (event.key === 'ArrowRight') {
            current++

            if (current >= tabs.length) {
                current = 0
            }

        } else if (event.key === 'ArrowLeft') {
            current--

            if (current < 0) {
                current = tabs.length - 1
            }

        } else if (event.key === 'Home') {
            current = 0

        } else if (event.key === 'End') {
            current = tabs.length - 1

        } else {
            return
        }

        event.preventDefault()

        hide()
        show(current)

        tabs[current].focus()
    })

})
