const form = document.getElementById('applyForm')
const success = document.getElementById('formSuccess')
const successText = document.getElementById('successText')
const counter = document.getElementById('messageCount')

const validation = setupValidation(form, {
  onSuccess: (data) => {
    console.log('Заявка:', data)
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
  counter.textContent = `0 / ${MESSAGE_LIMIT}`
  success.hidden = true
  form.hidden = false
  form.elements.name.focus()
})