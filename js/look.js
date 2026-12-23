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

let user = null

async function renderFoods() {
    let res = await fetch("https://look-1-hm89.onrender.com/foods")
    let json = await res.json()
    let foods = json.data

    select.innerHTML = ""

    for (const f of foods) {
        select.innerHTML += `
            <option value="${f.foodId}">${f.food_name}</option>
        `
    }
}

async function renderUsers() {
    let res = await fetch("https://look-1-hm89.onrender.com/users")
    let json = await res.json()
    let users = json.data

    userList.innerHTML = ""

    for (const u of users) {
        userList.innerHTML += `
            <li class="customer-item" data-id="${u.userId}">
                <span class="customer-name">${u.username}</span>
                <a class="customer-phone" href="tel:${u.telephone}">${u.telephone}</a>
            </li>
        `
    }

    let items = document.querySelectorAll(".customer-item")
    items.forEach((item, index) => {
        item.addEventListener("click", () => {
            selectUser(users[index])
        })
    })

    return users
}

function selectUser(u) {
    user = u
    userHeader.textContent = u.username
    clientId.textContent = u.userId
    renderOrders()
}

async function renderOrders() {
    let res = await fetch("https://look-1-hm89.onrender.com/orders/" + user.userId)
    let json = await res.json()
    let orders = json.data

    orderList.innerHTML = ""

    for (const o of orders) {
        let food = o.foods[0]
        if (!food) continue

        orderList.innerHTML += `
            <li class="order-item">
                <img src="https://look-1-hm89.onrender.com${food.food_img}" alt="${food.food_name}">
                <div>
                    <span class="order-name">${food.food_name}</span>
                    <span class="order-count">${o.count}</span>
                </div>
            </li>
        `
    }
}

userForm.addEventListener("submit", async (e) => {
    e.preventDefault()

    let username = nameInput.value.trim()
    let telephone = telInput.value.trim()
    if (!username || !telephone) return

    await fetch("https://look-1-hm89.onrender.com/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, telephone })
    })

    let users = await renderUsers()
    selectUser(users[users.length - 1])
    userForm.reset()
})

foodForm.addEventListener("submit", async (e) => {
    e.preventDefault()

    let count = Number(countInput.value)
    if (!user || count < 1) {
        alert("Mijoz va sonini tekshiring!")
        return
    }

    await fetch("https://look-1-hm89.onrender.com/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: user.userId,
            foodId: Number(select.value),
            count
        })
    })

    foodForm.reset()
    renderOrders()
})

async function start() {
    await renderFoods()
    let users = await renderUsers()
    if (users.length > 0) selectUser(users[0])
}

start()
