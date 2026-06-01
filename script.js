let balance = 0;
let currentDay = 1;
let nextBillDay = 14;
let nextJobPayoutDay = 7;

let moneyPerClick = 1;

const upgrades = [
    { id: "better-mouse", name: "Labāka pele", desc: "+1 € par klikšķi", baseCost: 50, level: 0, clickBonus: 1 },
    { id: "ergonomic-chair", name: "Ergonomisks krēsls", desc: "+2 € par klikšķi", baseCost: 150, level: 0, clickBonus: 2 },
    { id: "dual-monitor", name: "Divi monitori", desc: "+4 € par klikšķi", baseCost: 400, level: 0, clickBonus: 4 },
    { id: "coffee-machine", name: "Kafijas aparāts", desc: "+6 € par klikšķi", baseCost: 800, level: 0, clickBonus: 6 },
    { id: "assistant-bot", name: "Asistenta bots", desc: "+10 € par klikšķi", baseCost: 1500, level: 0, clickBonus: 10 }
];

let jobLevel = 0;
let jobIncome = 0;

let houseLevel = 0;
let houseBaseCost = 1000;
let carLevel = 0;
let carBaseCost = 800;

const investments = [
    { id: "etf-basic", name: "ETF - Stabilais", basePrice: 50, volatility: 4, history: [] },
    { id: "stock-tech", name: "Tehnoloģiju akcija", basePrice: 120, volatility: 8, history: [] },
    { id: "crypto-mid", name: "Kripto (vidējs risks)", basePrice: 300, volatility: 15, history: [] },
    { id: "real-estate-fund", name: "Nekustamā īpašuma fonds", basePrice: 500, volatility: 6, history: [] }
];

const ownedUnits = {
    "etf-basic": 0,
    "stock-tech": 0,
    "crypto-mid": 0,
    "real-estate-fund": 0
};

const bills = [
    { id: "rent", name: "Dzīvokļa īre", amount: 400, lastPaidDay: 0 },
    { id: "electricity", name: "Elektrība", amount: 80, lastPaidDay: 0 },
    { id: "water", name: "Ūdens", amount: 40, lastPaidDay: 0 },
    { id: "internet", name: "Internets", amount: 25, lastPaidDay: 0 },
    { id: "phone", name: "Telefons", amount: 20, lastPaidDay: 0 },
    { id: "transport", name: "Transports", amount: 50, lastPaidDay: 0 }
];

let unpaidBillsCount = 0;
let currentInvestmentId = "etf-basic";

let chartCanvas;
let chartCtx;

// ==========================
// SAGLABĀŠANA
// ==========================

function saveGame() {
    const saveData = {
        balance,
        currentDay,
        nextBillDay,
        nextJobPayoutDay,
        moneyPerClick,
        upgrades,
        jobLevel,
        jobIncome,
        houseLevel,
        carLevel,
        ownedUnits,
        investments,
        bills,
        unpaidBillsCount,
        currentInvestmentId
    };

    localStorage.setItem("investKlikSave", JSON.stringify(saveData));
}

function loadGame() {
    const data = localStorage.getItem("investKlikSave");
    if (!data) return;

    try {
        const save = JSON.parse(data);

        balance = save.balance;
        currentDay = save.currentDay;
        nextBillDay = save.nextBillDay;
        nextJobPayoutDay = save.nextJobPayoutDay;
        moneyPerClick = save.moneyPerClick;

        save.upgrades.forEach((u, i) => upgrades[i].level = u.level);

        jobLevel = save.jobLevel;
        jobIncome = save.jobIncome;

        houseLevel = save.houseLevel;
        carLevel = save.carLevel;

        Object.keys(ownedUnits).forEach(k => ownedUnits[k] = save.ownedUnits[k]);

        save.investments.forEach((inv, i) => investments[i].history = inv.history);

        save.bills.forEach((b, i) => bills[i].lastPaidDay = b.lastPaidDay);

        unpaidBillsCount = save.unpaidBillsCount;
        currentInvestmentId = save.currentInvestmentId;

    } catch (e) {
        console.error("Kļūda ielādējot saglabājumu:", e);
    }
}

// ==========================
// RESTARTĒŠANA
// ==========================

function resetGame() {
    if (!confirm("Vai tiešām vēlies dzēst VISU progresu?")) return;

    localStorage.removeItem("investKlikSave");
    location.reload();
}

// ==========================
// UI FUNKCIJAS
// ==========================

function updateBalanceUI() {
    document.getElementById("balance").textContent = balance.toFixed(0);
}

function updateDayUI() {
    document.getElementById("day").textContent = currentDay;
    document.getElementById("next-bill-day").textContent = nextBillDay;
}

function updateClickerUI() {
    document.getElementById("per-click").textContent = moneyPerClick;
    document.getElementById("click-value").textContent = moneyPerClick;
}

function updateJobUI() {
    document.getElementById("job-level").textContent = jobLevel;
    document.getElementById("job-income").textContent = jobIncome;
}

function updateAssetsUI() {
    document.getElementById("house-level").textContent = houseLevel;
    document.getElementById("house-cost").textContent = getHouseCost();
    document.getElementById("car-level").textContent = carLevel;
    document.getElementById("car-cost").textContent = getCarCost();
}

function updateUnpaidBillsUI() {
    document.getElementById("unpaid-bills").textContent = unpaidBillsCount;
}

// ==========================
// UZLABOJUMI
// ==========================

function renderUpgrades() {
    const list = document.getElementById("upgrades-list");
    list.innerHTML = "";

    upgrades.forEach(upg => {
        const li = document.createElement("li");
        li.className = "upgrade-item";

        li.innerHTML = `
            <div class="upgrade-item-info">
                <span class="upgrade-item-title">${upg.name} (Līmenis ${upg.level})</span>
                <span class="upgrade-item-desc">${upg.desc} | Cena: ${getUpgradeCost(upg)} €</span>
            </div>
            <button>Pirkt</button>
        `;

        li.querySelector("button").addEventListener("click", () => buyUpgrade(upg.id));

        list.appendChild(li);
    });
}

function getUpgradeCost(upg) {
    return Math.floor(upg.baseCost * (1 + upg.level * 0.6));
}

function buyUpgrade(id) {
    const upg = upgrades.find(u => u.id === id);
    const cost = getUpgradeCost(upg);

    if (balance < cost) return alert("Nepietiek naudas!");

    balance -= cost;
    upg.level++;
    moneyPerClick += upg.clickBonus;

    updateBalanceUI();
    updateClickerUI();
    renderUpgrades();
    saveGame();
}

// ==========================
// DARBS UN ĪPAŠUMI
// ==========================

function buyJob() {
    if (jobLevel > 0) return alert("Darbs jau ir!");

    if (balance < 500) return alert("Nepietiek naudas!");

    balance -= 500;
    jobLevel = 1;
    jobIncome = 200;

    updateBalanceUI();
    updateJobUI();
    saveGame();
}

function getHouseCost() {
    return Math.floor(houseBaseCost * (1 + houseLevel * 0.8));
}

function getCarCost() {
    return Math.floor(carBaseCost * (1 + carLevel * 0.7));
}

function upgradeHouse() {
    const cost = getHouseCost();
    if (balance < cost) return alert("Nepietiek naudas!");

    balance -= cost;
    houseLevel++;

    updateBalanceUI();
    updateAssetsUI();
    saveGame();
}

function upgradeCar() {
    const cost = getCarCost();
    if (balance < cost) return alert("Nepietiek naudas!");

    balance -= cost;
    carLevel++;

    updateBalanceUI();
    updateAssetsUI();
    saveGame();
}

// ==========================
// INVESTĪCIJAS
// ==========================

function initInvestmentHistory() {
    investments.forEach(inv => {
        if (inv.history.length > 0) return;

        let price = inv.basePrice;
        for (let i = 0; i < 30; i++) {
            price = getNextPrice(price, inv.volatility);
            inv.history.push(price);
        }
    });
}

function getNextPrice(price, vol) {
    const change = (Math.random() - 0.5) * vol;
    return Math.max(5, price + change);
}

function renderInvestmentSelect() {
    const sel = document.getElementById("investment-select");
    sel.innerHTML = "";

    investments.forEach(inv => {
        const opt = document.createElement("option");
        opt.value = inv.id;
        opt.textContent = inv.name;
        sel.appendChild(opt);
    });

    sel.value = currentInvestmentId;
}

function getCurrentInvestment() {
    return investments.find(i => i.id === currentInvestmentId);
}

function updateTradeInfoUI() {
    const inv = getCurrentInvestment();
    const price = inv.history[inv.history.length - 1];

    document.getElementById("current-price").textContent = price.toFixed(2);
    document.getElementById("owned-units").textContent = ownedUnits[inv.id];
}

function buyCurrentInvestment() {
    const inv = getCurrentInvestment();
    const price = inv.history[inv.history.length - 1];

    if (balance < price) return alert("Nepietiek naudas!");

    balance -= price;
    ownedUnits[inv.id]++;

    updateBalanceUI();
    updateTradeInfoUI();
    saveGame();
}

function sellCurrentInvestment() {
    const inv = getCurrentInvestment();

    if (ownedUnits[inv.id] <= 0) return alert("Tev nepieder vienības!");

    const price = inv.history[inv.history.length - 1];

    ownedUnits[inv.id]--;
    balance += price;

    updateBalanceUI();
    updateTradeInfoUI();
    saveGame();
}

function drawChart() {
    const inv = getCurrentInvestment();
    const data = inv.history;

    const ctx = chartCtx;
    const canvas = chartCanvas;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const min = Math.min(...data);
    const max = Math.max(...data);

    const pad = 20;
    const w = canvas.width - pad * 2;
    const h = canvas.height - pad * 2;

    ctx.strokeStyle = "#d4af37";
    ctx.beginPath();

    data.forEach((p, i) => {
        const x = pad + (i / (data.length - 1)) * w;
        const y = canvas.height - pad - ((p - min) / (max - min)) * h;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    ctx.stroke();
}

function tickPrice() {
    const inv = getCurrentInvestment();
    const last = inv.history[inv.history.length - 1];
    const next = getNextPrice(last, inv.volatility);

    inv.history.push(next);
    if (inv.history.length > 60) inv.history.shift();

    updateTradeInfoUI();
    drawChart();
    saveGame();
}

// ==========================
// RĒĶINI
// ==========================

function renderBills() {
    const box = document.getElementById("bills-list");
    box.innerHTML = "";

    bills.forEach(b => {
        const card = document.createElement("div");
        card.className = "bill-card";

        const paid = currentDay - b.lastPaidDay <= 14;

        card.innerHTML = `
            <div class="bill-title">${b.name}</div>
            <div class="bill-amount">${b.amount} €</div>
            <div class="bill-status ${paid ? "paid" : "unpaid"}">
                ${paid ? "Apmaksāts" : "Nav apmaksāts"}
            </div>
        `;

        box.appendChild(card);
    });
}

function payBillsIfDue() {
    if (currentDay < nextBillDay) return;

    const total = bills.reduce((s, b) => s + b.amount, 0);

    if (balance >= total) {
        balance -= total;
        bills.forEach(b => b.lastPaidDay = currentDay);
        unpaidBillsCount = 0;
        alert("Rēķini apmaksāti!");
    } else {
        unpaidBillsCount++;
        alert("Nepietiek naudas rēķiniem!");
    }

    nextBillDay += 14;

    updateBalanceUI();
    updateUnpaidBillsUI();
    renderBills();
    saveGame();
}

// ==========================
// DIENAS PLŪSMA
// ==========================

const DAY_DURATION_MS = 45000;

function tickDay() {
    currentDay++;

    if (jobLevel > 0 && currentDay >= nextJobPayoutDay) {
        balance += jobIncome;
        nextJobPayoutDay += 7;
        alert(`Saņemti ${jobIncome} € pasīvie ienākumi!`);
    }

    payBillsIfDue();

    updateDayUI();
    renderBills();
    saveGame();
}

// ==========================
// KLIKERS
// ==========================

function handleClick() {
    balance += moneyPerClick;
    updateBalanceUI();
    saveGame();
}

// ==========================
// INIT
// ==========================

function init() {
    loadGame();

    chartCanvas = document.getElementById("price-chart");
    chartCtx = chartCanvas.getContext("2d");

    chartCanvas.width = chartCanvas.clientWidth;
    chartCanvas.height = chartCanvas.clientHeight;

    initInvestmentHistory();
    renderInvestmentSelect();
    renderUpgrades();
    renderBills();

    updateBalanceUI();
    updateDayUI();
    updateClickerUI();
    updateJobUI();
    updateAssetsUI();
    updateUnpaidBillsUI();
    updateTradeInfoUI();
    drawChart();

    document.getElementById("click-button").addEventListener("click", handleClick);
    document.getElementById("buy-job").addEventListener("click", buyJob);
    document.getElementById("upgrade-house").addEventListener("click", upgradeHouse);
    document.getElementById("upgrade-car").addEventListener("click", upgradeCar);
    document.getElementById("investment-select").addEventListener("change", e => {
        currentInvestmentId = e.target.value;
        updateTradeInfoUI();
        drawChart();
        saveGame();
    });
    document.getElementById("buy-button").addEventListener("click", buyCurrentInvestment);
    document.getElementById("sell-button").addEventListener("click", sellCurrentInvestment);

    const resetBtn = document.getElementById("reset-game");
    if (resetBtn) resetBtn.addEventListener("click", resetGame);

    setInterval(tickPrice, 1500);
    setInterval(tickDay, DAY_DURATION_MS);
}

window.addEventListener("load", init);
