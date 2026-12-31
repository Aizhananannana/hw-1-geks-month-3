const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast'

const weatherPlaces = [
  { title: 'Густой лес', place: 'Шварцвальд, Германия', lat: 48.0, lon: 8.2, hue: 135,
    icon: '<path d="M12 3l5 7h-3l4 6H6l4-6H7z"/><path d="M12 16v5"/>' },
  { title: 'Пустыня', place: 'Сахара, Алжир', lat: 27.0, lon: 3.0, hue: 38,
    icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>' },
  { title: 'Болото', place: 'Эверглейдс, США', lat: 25.4, lon: -80.9, hue: 170,
    icon: '<path d="M2 9c3-3 5 3 8 0s5 3 8 0 3 1 4 0"/><path d="M2 16c3-3 5 3 8 0s5 3 8 0 3 1 4 0"/>' },
  { title: 'Ледяные горы', place: 'Монблан, Франция', lat: 45.83, lon: 6.86, hue: 205,
    icon: '<path d="M2 20l7-12 4 6 3-4 6 10z"/>' },
  { title: 'Руины города', place: 'Колманскоп, Намибия', lat: -26.7, lon: 15.2, hue: 280,
    icon: '<path d="M4 20V8h6v12M10 20V4h6v16M16 20v-9h4v9M3 20h18"/>' },
  { title: 'Остров', place: 'Остров Пасхи, Чили', lat: -27.1, lon: -109.4, hue: 195,
    icon: '<path d="M3 17c3 0 3 1.5 6 1.5s3-1.5 6-1.5 3 1.5 6 1.5M12 14V6M12 6c-3 0-5 2-5 4M12 6c3 0 5 2 5 4"/>' }
]

const weatherGrid = document.getElementById('weatherGrid')
const weatherStatus = document.getElementById('weatherStatus')
const weatherRefresh = document.getElementById('weatherRefresh')

const describeWeather = (code) => {
  if (code === 0) return 'Ясно'
  if (code <= 3) return 'Облачно'
  if (code === 45 || code === 48) return 'Туман'
  if (code >= 51 && code <= 57) return 'Морось'
  if (code >= 61 && code <= 67) return 'Дождь'
  if (code >= 71 && code <= 77) return 'Снег'
  if (code >= 80 && code <= 82) return 'Ливень'
  if (code === 85 || code === 86) return 'Снегопад'
  if (code >= 95) return 'Гроза'
  return 'Переменно'
}

const formatTemp = (value) => {
  const rounded = Math.round(value)
  return `${rounded > 0 ? '+' : rounded < 0 ? '−' : ''}${Math.abs(rounded)}°`
}

const isHarsh = (temp, wind) => temp <= 0 || temp >= 35 || wind >= 35

const renderSkeletons = () => {
  weatherGrid.innerHTML = weatherPlaces.map(() => `
    <li aria-hidden="true">
      <article class="card">
        <div class="sk sk--media"></div>
        <div class="card__body">
          <div class="sk sk--line sk--short"></div>
          <div class="sk sk--value"></div>
          <div class="sk sk--line"></div>
          <div class="sk sk--line sk--short"></div>
          <div class="sk sk--btn"></div>
        </div>
      </article>
    </li>`).join('')
}

const renderWeather = (items) => {
  weatherGrid.innerHTML = weatherPlaces.map((place, i) => {
    const current = items[i].current
    const temp = current.temperature_2m
    const wind = current.wind_speed_10m
    const harsh = isHarsh(temp, wind)
    return `
    <li>
      <article class="card" style="--hue: ${place.hue}">
        <div class="card__media" aria-hidden="true">
          <svg viewBox="0 0 24 24">${place.icon}</svg>
        </div>
        <div class="card__body">
          <div class="card__meta">
            <span class="card__tag">Прототип арены</span>
            <span class="badge${harsh ? ' badge--harsh' : ''}">${harsh ? 'Суровые' : 'Терпимые'}</span>
          </div>
          <h3 class="card__title">${place.title}</h3>
          <p class="card__subtitle">${place.place}</p>
          <p class="card__value">${formatTemp(temp)}</p>
          <p class="card__condition">${describeWeather(current.weather_code)}</p>
          <dl class="card__facts">
            <div><dt>Ветер</dt><dd>${Math.round(wind)} км/ч</dd></div>
            <div><dt>Температура</dt><dd>${Math.round(temp)} °C</dd></div>
            <div><dt>Условия</dt><dd>${harsh ? 'тяжело' : 'сносно'}</dd></div>
          </dl>
          <div class="card__footer">
            <a class="btn btn--small" href="#arenas-title">К аренам</a>
          </div>
        </div>
      </article>
    </li>`
  }).join('')
}

const renderWeatherError = (message) => {
  weatherGrid.innerHTML = `
    <li class="api-error" role="alert">
      <p>Не удалось получить погоду: ${message}</p>
      <button class="btn btn--small" type="button" id="weatherRetry">Повторить</button>
    </li>`
  document.getElementById('weatherRetry').addEventListener('click', loadWeather)
}

const loadWeather = async () => {
  weatherRefresh.disabled = true
  weatherStatus.textContent = 'Загружаем данные...'
  renderSkeletons()

  const params = new URLSearchParams({
    latitude: weatherPlaces.map((p) => p.lat).join(','),
    longitude: weatherPlaces.map((p) => p.lon).join(','),
    current: 'temperature_2m,wind_speed_10m,weather_code'
  })

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(`${WEATHER_URL}?${params}`, { signal: controller.signal })
    if (!response.ok) throw new Error(`сервер ответил кодом ${response.status}`)

    const data = await response.json()
    const items = Array.isArray(data) ? data : [data]
    if (items.length !== weatherPlaces.length || items.some((item) => !item.current)) {
      throw new Error('получен неожиданный ответ')
    }

    renderWeather(items)
    const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    weatherStatus.textContent = `Данные Open-Meteo, обновлено в ${time}`
  } catch (error) {
    console.error(error)
    const message = error.name === 'AbortError'
      ? 'сервер слишком долго отвечает'
      : error instanceof TypeError ? 'нет соединения с интернетом' : error.message
    renderWeatherError(message)
    weatherStatus.textContent = ''
  } finally {
    clearTimeout(timer)
    weatherRefresh.disabled = false
  }
}

weatherRefresh.addEventListener('click', loadWeather)
loadWeather()
