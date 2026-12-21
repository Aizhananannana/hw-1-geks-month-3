//ЗАДАЧА 1. Поиск элементов и изменение текста (6 баллов)

const title = document.querySelector("#title")
title.textContent = "Привет, DOM!"

const text = document.querySelectorAll(".text")
text.forEach((item) => {
    item.textContent = "Текст изменён"
});

//ЗАДАЧА 2. Изменение HTML, классов и стилей (6 баллов)

const box = document.querySelector("#box")
const pic = document.querySelector("#pic")


box.innerHTML = "<b>Новый</b> блок";

box.classList.add("active");

box.style.backgroundColor = "yellow";

pic.setAttribute("alt", "Милый кот");

//ЗАДАЧА 3. Создание и удаление элементов (7 баллов)

const list = document.querySelector("#list")

const newItem = document.createElement("li")

new.textContent = "Апельсин"

list.append(newItem)

const first = document.querySelector("li")
first.remove()


//ЗАДАЧА 4. Кнопка и событие click (7 баллов)

const counter = document.querySelector("#counter")
const btn = document.querySelector("#btn")

let count = 0;

btn.addEventListener( "click", () => {
    count++
    counter.textContent = count
})


//ЗАДАЧА 5. Событие input (7 баллов)

const nameInput = document.querySelector("#name");
const helloText = document.querySelector("#hello");

nameInput.addEventListener( "input", (event) => {
    const value = event.target.value.trim();


    if (value === "") {
        helloText.textContent = "Привет, гость";
    } else {
        helloText.textContent = "Привет, " + value;
    }
})


//ЗАДАЧА 6. Форма и валидация (7 баллов)

const form = document.querySelector("#form");
const loginInput = document.querySelector("#login");
const message = document.querySelector("#message");

form.addEventListener("submit", (event) => {
    event.preventDefault()

    const loginValue = loginInput.value.trim();

    if (loginValue.length < 3) {
        message.textContent = "Логин слишком короткий";
    } else {
        message.textContent = "Успешно!";
    }
})