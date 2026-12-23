const API = "https://look-1-hm89.onrender.com"

let userForm = document.querySelector("#userAdd")
let nameInput = document.querySelector("#usernameInput")
let telInput = document.querySelector("#telephoneInput")
let userList = document.querySelector(".customers-list")
let userHeader = document.querySelector("#userHeader")
let clientId = document.querySelector("#clientId")
let orderList = document.querySelector(".orders-list")
let foodForm = document.querySelector("#foodsForm")
let select = document.querySelector("#foodsSelect")
let countInput = document.querySelector("#foodsCount")

let users = []
let user = null

async function get(path) {
    let res = await fetch(API + path)
    let json = await res.json()
    return json.data
}

async function post(path, body) {
    let res = await fetch(API + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    })
    return res.ok
}

async function showUsers() {
    users = await get("/users")
    userList.innerHTML = ""

    for (let i = 0; i < users.length; i++) {
        let u = users[i]
        userList.innerHTML += `
            <li class="customer-item" onclick="selectUser(${i})">
                <span class="customer-name">${u.username}</span>
                <a class="customer-phone">${u.telephone}</a>
            </li>`
    }
}

function selectUser(i) {
    user = users[i]
    userHeader.textContent = user.username
    clientId.textContent = user.userId
    showOrders()
}

function getHistory() {
    return JSON.parse(localStorage.getItem("history")) || []
}

function addCard(f, count) {
    orderList.innerHTML += `
        <li class="order-item">
            <img src="${API + f.food_img}">
            <div>
                <span class="order-name">${f.food_name}</span>
                <span class="order-count">${count}</span>
            </div>
        </li>`
}

async function showOrders() {
    let orders = await get("/orders/" + user.userId)
    let history = getHistory()
    orderList.innerHTML = ""

    for (let o of orders) {
        let f = o.foods[0]
        let list = history.filter(h => h.userId === user.userId && h.foodId === f.foodId)

        let old = o.count
        for (let h of list) old -= h.count

        if (old > 0) addCard(f, old)
        for (let h of list) addCard(f, h.count)
    }
}

userForm.onsubmit = async function (e) {
    e.preventDefault()
    await post("/users", { username: nameInput.value, telephone: telInput.value })
    await showUsers()
    selectUser(0)
    userForm.reset()
}

foodForm.onsubmit = async function (e) {
    e.preventDefault()
    let order = {
        userId: user.userId,
        foodId: Number(select.value),
        count: Number(countInput.value)
    }

    if (await post("/orders", order)) {
        let history = getHistory()
        history.push(order)
        localStorage.setItem("history", JSON.stringify(history))
    }

    foodForm.reset()
    showOrders()
}

async function start() {
    let foods = await get("/foods")
    for (let f of foods) {
        select.innerHTML += `<option value="${f.foodId}">${f.food_name}</option>`
    }

    await showUsers()
    selectUser(0)
}

start()