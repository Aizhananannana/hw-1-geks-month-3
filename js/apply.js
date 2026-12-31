const form = document.getElementById('applyForm')
const success = document.getElementById('formSuccess')
const successText = document.getElementById('successText')
const counter = document.getElementById('messageCount')

const validation = setupValidation(form, {
  onSuccess: async (data) => {
    const sent = await submitToTelegram('Новая заявка (страница «Заявка»)', data, form)
    if (!sent) return
    successText.textContent = `Спасибо, ${data.name.trim()}! Мы свяжемся с вами по адресу ${data.email.trim()}.`
    form.hidden = true
    success.hidden = false
    success.focus()
  }
})

form.elements.message.addEventListener('input', (e) => {
  counter.textContent = `${e.target.value.length} / ${MESSAGE_LIMIT}`
})

document.getElementById('newApply').addEventListener('click', () => {
  validation.reset()
  document.getElementById('applyStatus').textContent = ''
  counter.textContent = `0 / ${MESSAGE_LIMIT}`
  success.hidden = true
  form.hidden = false
  form.elements.name.focus()
})
