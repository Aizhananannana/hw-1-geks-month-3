
const header = document.querySelector('header')

const isMainPage = window.location.pathname.includes('index') || window.location.pathname.endsWith('/')
const prefix = isMainPage ? '' : '../'

const pages = [
    { path: 'pages/districts.html', title: 'Дистрикты' },
    { path: 'pages/characters.html', title: 'Персонажи' },
    { path: 'pages/arena.html', title: 'Арена' },
    { path: 'pages/quiz.html', title: 'Викторина' }
]

const themes = {
    district: 'Тема: Дистрикт',
    capitol: 'Тема: Капитолий'
}




const generateHeader = () => {
    const links = pages.map(page => {
        const current = window.location.pathname.endsWith(page.path)
            ? ' aria-current="page"'
            : ''

        return `<li><a href="${prefix}${page.path}"${current}>${page.title}</a></li>`
    }).join('')

    header.innerHTML = `
        <div class="wrap">
            <a class="logo" href="${prefix}index.html" aria-label="Панем — на главную">
                <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <circle cx="16" cy="16" r="14"/>
                    <path d="M6 20c5-1 8-4 10-9 2 5 5 8 10 9M16 11v11"/>
                </svg>
                Панем
            </a>

            <nav class="nav" aria-label="Основная навигация">
                <ul>
                    <li><a href="${prefix}index.html"${isMainPage ? ' aria-current="page"' : ''}>Главная</a></li>
                    ${links}
                </ul>
            </nav>

            <button class="btn btn--small header-cta" type="button" data-modal-open>
                Стать трибутом
            </button>

            <button class="theme-toggle" id="themeToggle" type="button"></button>
        </div>
    `
}





const initTheme = () => {
    const root = document.documentElement
    const toggle = document.getElementById('themeToggle')

    const applyTheme = (name) => {
        root.dataset.theme = name
        toggle.textContent = themes[name]

        try {
            localStorage.setItem('theme', name)
        } catch (e) {}
    }

    let saved = null

    try {
        saved = localStorage.getItem('theme')
    } catch (e) {}

    applyTheme(saved in themes ? saved : 'district')

    toggle.addEventListener('click', () =>
        applyTheme(root.dataset.theme === 'district' ? 'capitol' : 'district')
    )
}


// GENERATE MODAL

const generateModal = () => {
    const options = Array.from({ length: 12 }, (_, i) =>
        `<option value="${i + 1}">Дистрикт ${i + 1}</option>`
    ).join('')

    document.body.insertAdjacentHTML('beforeend', `
        <div class="popup" id="popup">
            <div class="popup__dialog" role="dialog" aria-modal="true" aria-labelledby="popupTitle">

                <button class="popup__close" type="button" data-modal-close aria-label="Закрыть окно">×</button>

                <p class="popup__eyebrow">Жатва</p>

                <h2 id="popupTitle">Регистрация трибута</h2>

                <p class="popup__text">
                    Впишите имя и выберите дистрикт. Остальное решит жребий.
                </p>

                <div class="popup__fields">
                    <div class="field">
                        <label for="popupName">Имя трибута</label>
                        <input class="input" id="popupName" type="text" placeholder="Например, Мирра">
                    </div>

                    <div class="field">
                        <label for="popupDistrict">Дистрикт</label>
                        <select class="input" id="popupDistrict">
                            ${options}
                        </select>
                    </div>
                </div>

                <button class="btn" type="button">Отправить</button>

            </div>
        </div>
    `)
}



const initModal = () => {
    const popup = document.querySelector('#popup')
    const openBtn = document.querySelector('[data-modal-open]')
    const closeBtn = document.querySelector('[data-modal-close]')

    const hide = () => {
        popup.classList.remove('is-open')
        document.body.classList.remove('no-scroll')
        popup.inert = true
    }

    const show = () => {
        popup.classList.add('is-open')
        document.body.classList.add('no-scroll')
        popup.inert = false

        popup.querySelector('input').focus()
    }

    hide()

    openBtn.onclick = () => {
        show()
    }

    closeBtn.onclick = () => {
        hide()
    }

    popup.onclick = (event) => {
        if (event.target === popup) {
            hide()
        }
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && popup.classList.contains('is-open')) {
            hide()
        }
    })
}


// START

generateHeader()
generateModal()
initTheme()
initModal()
