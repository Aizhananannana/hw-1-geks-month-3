const header = document.querySelector('header')

const isMainPage = window.location.pathname.includes('index') || window.location.pathname.endsWith('/')
const prefix = isMainPage ? '' : '../'

const pages = [
  { path: 'pages/districts.html', title: 'Дистрикты' },
  { path: 'pages/characters.html', title: 'Персонажи' },
  { path: 'pages/arena.html', title: 'Арена' },
  { path: 'pages/quiz.html', title: 'Викторина' }
]

// const themes = {
//   district: 'Тема: Дистрикт',
//   capitol: 'Тема: Капитолий'
// }

const generateHeader = () => {
  const links = pages.map(page => {
    const current = window.location.pathname.endsWith(page.path) ? ' aria-current="page"' : ''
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
      <button class="theme-toggle" id="themeToggle" type="button"></button>
    </div>`
}

// const initTheme = () => {
//   const root = document.documentElement
//   const toggle = document.getElementById('themeToggle')

//   const applyTheme = (name) => {
//     root.dataset.theme = name
//     toggle.textContent = themes[name]
//     try { localStorage.setItem('theme', name) } catch (e) {}
//   }

//   let saved = null
//   try { saved = localStorage.getItem('theme') } catch (e) {}

//   applyTheme(saved in themes ? saved : 'district')
//   toggle.addEventListener('click', () =>
//     applyTheme(root.dataset.theme === 'district' ? 'capitol' : 'district'))
// }

generateHeader()
initTheme()