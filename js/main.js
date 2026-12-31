const header = document.querySelector('header')

const isMainPage = window.location.pathname.includes('index') || window.location.pathname.endsWith('/')
const prefix = isMainPage ? '' : '../'

const pages = [
  { path: 'pages/districts.html', title: 'Дистрикты' },
  { path: 'pages/characters.html', title: 'Персонажи' },
  { path: 'pages/arena.html', title: 'Арена' },
  { path: 'pages/quiz.html', title: 'Викторина' },
  { path: 'pages/apply.html', title: 'Заявка' }
]

const THEME_KEY = 'theme'

const themeView = {
  dark: {
    label: 'Светлая',
    title: 'Включить светлую тему',
    icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>'
  },
  light: {
    label: 'Тёмная',
    title: 'Включить тёмную тему',
    icon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
  }
}

const MESSAGE_LIMIT = 300

const validationRules = {
  name: (value) => {
    const v = value.trim()
    if (!v) return 'Введите имя'
    if (v.length < 2) return 'Минимум 2 символа'
    if (!/^[A-Za-zА-Яа-яЁё\s'-]+$/.test(v)) return 'Имя может содержать только буквы'
    return ''
  },
  age: (value) => {
    const v = value.trim()
    if (!v) return 'Укажите возраст'
    if (!/^\d+$/.test(v)) return 'Возраст — только цифры'
    const age = Number(v)
    if (age < 12 || age > 18) return 'Возраст должен быть от 12 до 18 лет'
    return ''
  },
  email: (value) => {
    const v = value.trim()
    if (!v) return 'Введите почту'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Введите почту в формате name@mail.com'
    return ''
  },
  phone: (value) => {
    const v = value.trim()
    if (!v) return 'Введите телефон'
    if (!/^\+?[\d\s()-]+$/.test(v)) return 'В номере могут быть только цифры, пробелы, скобки и дефис'
    const digits = v.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 14) return 'В номере должно быть от 10 до 14 цифр'
    return ''
  },
  district: (value) => (value ? '' : 'Выберите дистрикт'),
  message: (value) => {
    const v = value.trim()
    if (!v) return 'Расскажите о себе'
    if (v.length < 10) return 'Напишите хотя бы 10 символов'
    if (v.length > MESSAGE_LIMIT) return `Не больше ${MESSAGE_LIMIT} символов`
    return ''
  },
  agree: (_value, field) => (field.checked ? '' : 'Нужно ваше согласие')
}

const setupValidation = (form, { onSuccess } = {}) => {
  const fields = [...form.querySelectorAll('[name]')]

  const showError = (field, message) => {
    const error = document.getElementById(`${field.id}Error`)
    if (error) error.textContent = message
    field.setAttribute('aria-invalid', message ? 'true' : 'false')
    if (field.type !== 'checkbox') {
      field.classList.toggle('is-invalid', Boolean(message))
      field.classList.toggle('is-valid', !message && field.value.trim() !== '')
    }
  }

  const validateField = (field) => {
    const message = validationRules[field.name](field.value, field)
    showError(field, message)
    return !message
  }

  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field))
    field.addEventListener('change', () => validateField(field))
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field)
    })
  })

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const invalid = fields.filter((field) => !validateField(field))
    if (invalid.length) {
      invalid[0].focus()
      return
    }
    if (onSuccess) onSuccess(Object.fromEntries(new FormData(form)))
  })

  const reset = () => {
    form.reset()
    fields.forEach((field) => {
      showError(field, '')
      field.classList.remove('is-valid', 'is-invalid')
      field.removeAttribute('aria-invalid')
    })
  }

  return { reset }
}

const FIELD_LABELS = {
  name: 'Имя',
  age: 'Возраст',
  email: 'Почта',
  phone: 'Телефон',
  district: 'Дистрикт',
  message: 'Сообщение'
}

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]))

const buildTelegramMessage = (title, data) => {
  const lines = Object.entries(data)
    .filter(([key, value]) => FIELD_LABELS[key] && String(value).trim() !== '')
    .map(([key, value]) => `<b>${FIELD_LABELS[key]}:</b> ${escapeHtml(String(value).trim())}`)
  const time = new Date().toLocaleString('ru-RU')
  return [`<b>${escapeHtml(title)}</b>`, '', ...lines, '', `<i>${time}</i>`].join('\n')
}

const sendToTelegram = async (text) => {
  if (typeof TELEGRAM_CONFIG === 'undefined') {
    throw new Error('файл js/config.js не подключён к этой странице (проверьте тег <script> перед main.js)')
  }
  const config = TELEGRAM_CONFIG
  const isPlaceholder = (value) => !value || String(value).startsWith('ВСТАВЬТЕ')
  if (isPlaceholder(config.token) || isPlaceholder(config.chatId)) {
    throw new Error('в js/config.js не заполнены token или chatId')
  }

  const response = await fetch(`https://api.telegram.org/bot${config.token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: config.chatId, text, parse_mode: 'HTML' })
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok || !result.ok) {
    throw new Error(result.description || `Ошибка сервера ${response.status}`)
  }
}

const submitToTelegram = async (title, data, form) => {
  const button = form.querySelector('[type="submit"]')
  const status = form.querySelector('.form-status')
  const label = button.textContent

  button.disabled = true
  button.textContent = 'Отправляем...'
  status.textContent = ''

  try {
    await sendToTelegram(buildTelegramMessage(title, data))
    return true
  } catch (error) {
    console.error(error)
    status.textContent = error instanceof TypeError
      ? 'Нет соединения с интернетом. Попробуйте ещё раз.'
      : `Не удалось отправить заявку: ${error.message}`
    return false
  } finally {
    button.disabled = false
    button.textContent = label
  }
}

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
      <button class="btn btn--small header-cta" type="button" data-modal-open>Стать трибутом</button>
      <button class="theme-toggle" id="themeToggle" type="button"></button>
    </div>`
}

const generateModal = () => {
  const options = Array.from({ length: 12 }, (_, i) =>
    `<option value="${i + 1}">Дистрикт ${i + 1}</option>`).join('')

  document.body.insertAdjacentHTML('beforeend', `
    <div class="popup" id="popup">
      <div class="popup__dialog" role="dialog" aria-modal="true" aria-labelledby="popupTitle">
        <button class="popup__close" type="button" data-modal-close aria-label="Закрыть окно">×</button>
        <p class="popup__eyebrow">Жатва</p>
        <h2 id="popupTitle">Регистрация трибута</h2>

        <form id="popupForm" novalidate>
          <p class="popup__text">Впишите данные и выберите дистрикт. Остальное решит жребий.</p>
          <div class="popup__fields">
            <div class="field">
              <label for="popupName">Имя трибута</label>
              <input class="input" id="popupName" name="name" type="text" autocomplete="name" placeholder="Например, Мирра">
              <p class="field__error" id="popupNameError" role="alert"></p>
            </div>
            <div class="field">
              <label for="popupAge">Возраст</label>
              <input class="input" id="popupAge" name="age" type="text" inputmode="numeric">
              <p class="field__error" id="popupAgeError" role="alert"></p>
            </div>
            <div class="field">
              <label for="popupEmail">Электронная почта</label>
              <input class="input" id="popupEmail" name="email" type="email" autocomplete="email">
              <p class="field__error" id="popupEmailError" role="alert"></p>
            </div>
            <div class="field">
              <label for="popupDistrict">Дистрикт</label>
              <select class="input" id="popupDistrict" name="district">
                <option value="">Выберите дистрикт</option>
                ${options}
              </select>
              <p class="field__error" id="popupDistrictError" role="alert"></p>
            </div>
          </div>
          <p class="form-status" id="popupStatus" role="alert"></p>
          <button class="btn" type="submit">Отправить</button>
        </form>

        <div class="popup__success" id="popupSuccess" tabindex="-1" hidden>
          <p class="popup__text" id="popupSuccessText"></p>
          <button class="btn btn--ghost" type="button" data-modal-close>Закрыть</button>
        </div>
      </div>
    </div>`)
}

const initModal = () => {
  const popup = document.getElementById('popup')
  const form = document.getElementById('popupForm')
  const success = document.getElementById('popupSuccess')
  const successText = document.getElementById('popupSuccessText')
  let lastFocused = null

  const validation = setupValidation(form, {
    onSuccess: async (data) => {
      const sent = await submitToTelegram('Регистрация трибута (модальное окно)', data, form)
      if (!sent) return
      successText.textContent = `Готово, ${data.name.trim()}! Вы записаны от дистрикта ${data.district}.`
      form.hidden = true
      success.hidden = false
      success.focus()
    }
  })

  const open = () => {
    lastFocused = document.activeElement
    validation.reset()
    document.getElementById('popupStatus').textContent = ''
    success.hidden = true
    form.hidden = false
    popup.inert = false
    popup.classList.add('is-open')
    document.body.classList.add('no-scroll')
    form.querySelector('input').focus()
  }

  const close = () => {
    popup.classList.remove('is-open')
    popup.inert = true
    document.body.classList.remove('no-scroll')
    if (lastFocused) lastFocused.focus()
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-modal-open]')) {
      open()
    } else if (e.target.closest('[data-modal-close]') || e.target === popup) {
      close()
    }
  })

  document.addEventListener('keydown', (e) => {
    if (!popup.classList.contains('is-open')) return

    if (e.key === 'Escape') {
      close()
      return
    }

    if (e.key === 'Tab') {
      const items = [...popup.querySelectorAll('button, input, select')]
        .filter((el) => !el.closest('[hidden]'))
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  })

  popup.inert = true
}

const initTheme = () => {
  const root = document.documentElement
  const toggle = document.getElementById('themeToggle')

  const render = (theme) => {
    const view = themeView[theme]
    toggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${view.icon}</svg><span>${view.label}</span>`
    toggle.setAttribute('aria-label', view.title)
    toggle.title = view.title
  }

  const applyTheme = (theme, save = true) => {
    root.dataset.theme = theme
    render(theme)
    if (save) {
      try { localStorage.setItem(THEME_KEY, theme) } catch (e) {}
    }
  }

  const current = root.dataset.theme in themeView ? root.dataset.theme : 'dark'
  applyTheme(current, false)

  toggle.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')
  })

  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY && e.newValue in themeView) applyTheme(e.newValue, false)
  })
}

generateHeader()
generateModal()
initTheme()
initModal()
