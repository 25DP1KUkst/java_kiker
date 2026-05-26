let balance = 0;

let currentDay = 1;
let nextBillDay = 14; 
let nextJobPayoutDay = 7; 
let moneyPerClick = 1;

// Uzlabojumi
const upgrades = [
    {
        id: "better-mouse",
        name: "Labāka pele",
        desc: "+1 € par klikšķi",
        baseCost: 50,
        level: 0,
        clickBonus: 1
    },
    {
        id: "ergonomic-chair",
        name: "Ergonomisks krēsls",
        desc: "+2 € par klikšķi",
        baseCost: 150,
        level: 0,
        clickBonus: 2
    },
    {
        id: "dual-monitor",
        name: "Divi monitori",
        desc: "+4 € par klikšķi",
        baseCost: 400,
        level: 0,
        clickBonus: 4
    },
    {
        id: "coffee-machine",
        name: "Kafijas aparāts",
        desc: "+6 € par klikšķi",
        baseCost: 800,
        level: 0,
        clickBonus: 6
    },
    {
        id: "assistant-bot",
        name: "Asistenta bots",
        desc: "+10 € par klikšķi",
        baseCost: 1500,
        level: 0,
        clickBonus: 10
    }
];

// Darbs (pasīvā peļņa)
let jobLevel = 0;
let jobIncome = 0;

// Īpašumi
let houseLevel = 0;
let houseBaseCost = 1000;
let carLevel = 0;
let carBaseCost = 800;

// Investīciju aktīvi
const investments = [
    {
        id: "etf-basic",
        name: "ETF - Stabilais",
        basePrice: 50,
        volatility: 4,
        history: []
    },
    {
        id: "stock-tech",
        name: "Tehnoloģiju akcija",
        basePrice: 120,
        volatility: 8,
        history: []
    },
    {
        id: "crypto-mid",
        name: "Kripto (vidējs risks)",
        basePrice: 300,
        volatility: 15,
        history: []
    },
    {
        id: "real-estate-fund",
        name: "Nekustamā īpašuma fonds",
        basePrice: 500,
        volatility: 6,
        history: []
    }
];

// Piederošās vienības
const ownedUnits = {
    "etf-basic": 0,
    "stock-tech": 0,
    "crypto-mid": 0,
    "real-estate-fund": 0
};

// Rēķini
const bills = [
    { id: "rent", name: "Dzīvokļa īre", amount: 400, lastPaidDay: 0 },
    { id: "electricity", name: "Elektrība", amount: 80, lastPaidDay: 0 },
    { id: "water", name: "Ūdens", amount: 40, lastPaidDay: 0 },
    { id: "internet", name: "Internets", amount: 25, lastPaidDay: 0 },
    { id: "phone", name: "Telefons", amount: 20, lastPaidDay: 0 },
    { id: "transport", name: "Transports", amount: 50, lastPaidDay: 0 }
];

let unpaidBillsCount = 0;

// Aktīvais investīciju instruments
let currentInvestmentId = investments[0].id;

// Diagrammas konteksts
let chartCanvas;
let chartCtx;

// ==========================
// SAGLABĀŠANA localStorage
// ==========================

function saveGame() {
    const saveData = {
        balance,
        currentDay,
        nextBillDay,
        nextJobPayoutDay,
        moneyPerClick,
        upgrades: upgrades.map(u => ({ id: u.id, level: u.level })),
        jobLevel,
        jobIncome,
        houseLevel,
        carLevel,
        ownedUnits,
        investments: investments.map(inv => ({
            id: inv.id,
            history: inv.history
        })),
        bills: bills.map(b => ({
            id: b.id,
            lastPaidDay: b.lastPaidDay
        })),
        unpaidBillsCount,
        currentInvestmentId
    };

    localStorage.setItem("investKlikSave", JSON.stringify(saveData));
}

// ==========================
// IELĀDE no localStorage
// ==========================

function loadGame() {
    const data = localStorage.getItem("investKlikSave");
    if (!data) return;

    try {
        const save = JSON.parse(data);

        balance = save.balance ?? balance;
        currentDay = save.currentDay ?? currentDay;
        nextBillDay = save.nextBillDay ?? nextBillDay;
        nextJobPayoutDay = save.nextJobPayoutDay ?? nextJobPayoutDay;
        moneyPerClick = save.moneyPerClick ?? moneyPerClick;

        if (save.upgrades) {
            save.upgrades.forEach(savedUpg => {
                const localUpg = upgrades.find(u => u.id === savedUpg.id);
                if (localUpg) localUpg.level = savedUpg.level;
            });
        }

        jobLevel = save.jobLevel ?? jobLevel;
        jobIncome = save.jobIncome ?? jobIncome;

        houseLevel = save.houseLevel ?? houseLevel;
        carLevel = save.carLevel ?? carLevel;

        if (save.ownedUnits) {
            Object.keys(ownedUnits).forEach(key => {
                ownedUnits[key] = save.ownedUnits[key] ?? 0;
            });
        }

        if (save.investments) {
            save.investments.forEach(savedInv => {
                const localInv = investments.find(i => i.id === savedInv.id);
                if (localInv) localInv.history = savedInv.history;
            });
        }

        if (save.bills) {
            save.bills.forEach(savedBill => {
                const localBill = bills.find(b => b.id === savedBill.id);
                if (localBill) localBill.lastPaidDay = savedBill.lastPaidDay;
            });
        }

        unpaidBillsCount = save.unpaidBillsCount ?? unpaidBillsCount;
        currentInvestmentId = save.currentInvestmentId ?? currentInvestmentId;

    } catch (e) {
        console.error("Kļūda ielādējot saglabājumu:", e);
    }
}

// ==========================
// Restartēšana
// ==========================

function resetGame() {
    if (!confirm("Vai tiešām vēlies restartēt progresu? To nevarēs atsaukt!")) return;

    localStorage.removeItem("investKlikSave");
    location.reload();
}

// ==========================
// UI atjaunošana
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
    document.getElementById("job-income").textContent = jobIncome.toFixed(0);
}

function updateAssetsUI() {
    document.getElementById("house-level").textContent = houseLevel;
    document.getElementById("house-cost").textContent = getHouseCost().toFixed(0);
    document.getElementById("car-level").textContent = carLevel;
    document.getElementById("car-cost").textContent = getCarCost().toFixed(0);
}

function updateUnpaidBillsUI() {
    document.getElementById("unpaid-bills").textContent = unpaidBillsCount;
}

// ==========================
// Uzlabojumi
// ==========================

function renderUpgrades() {
    const list = document.getElementById("upgrades-list");
    list.innerHTML = "";

    upgrades.forEach(upg => {
        const li = document.createElement("li");
        li.className = "upgrade-item";

        const infoDiv = document.createElement("div");
        infoDiv.className = "upgrade-item-info";

        const title = document.createElement("span");
        title.className = "upgrade-item-title";
        title.textContent = `${upg.name} (Līmenis ${upg.level})`;

        const desc = document.createElement("span");
        desc.className = "upgrade-item-desc";
        const cost = getUpgradeCost(upg);
        desc.textContent = `${upg.desc} | Cena: ${cost.toFixed(0)} €`;

        infoDiv.appendChild(title);
        infoDiv.appendChild(desc);

        const btn = document.createElement("button");
        btn.textContent = "Pirkt";
        btn.addEventListener("click", () => buyUpgrade(upg.id));

        li.appendChild(infoDiv);
        li.appendChild(btn);
        list.appendChild(li);
    });
}

function getUpgradeCost(upgrade) {
    return upgrade.baseCost * (1 + upgrade.level * 0.6);
}

function buyUpgrade(upgradeId) {
    const upg = upgrades.find(u => u.id === upgradeId);
    if (!upg) return;

    const cost = getUpgradeCost(upg);
    if (balance >= cost) {
        balance -= cost;
        upg.level += 1;
        moneyPerClick += upg.clickBonus;
        updateBalanceUI();
        updateClickerUI();
        renderUpgrades();
        saveGame();
    } else {
        alert("Nepietiek līdzekļu uzlabojumam!");
    }
}

// ==========================
// Darbs un īpašumi
// ==========================

function buyJob() {
    if (jobLevel === 0) {
        const cost = 500;
        if (balance >= cost) {
            balance -= cost;
            jobLevel = 1;
            jobIncome = 200;
            updateBalanceUI();
            updateJobUI();
            saveGame();
        } else {
            alert("Nepietiek naudas, lai iegūtu darbu!");
        }
    } else {
        alert("Darbs jau ir!");
    }
}

function getHouseCost() {
    return houseBaseCost * (1 + houseLevel * 0.8);
}

function getCarCost() {
    return carBaseCost * (1 + carLevel * 0.7);
}

function upgradeHouse() {
    const cost = getHouseCost();
    if (balance >= cost) {
        balance -= cost;
        houseLevel += 1;
        updateBalanceUI();
        updateAssetsUI();
        saveGame();
    } else {
        alert("Nepietiek naudas mājas uzlabošanai!");
    }
}

function upgradeCar() {
    const cost = getCarCost();
    if (balance >= cost) {
        balance -= cost;
        carLevel += 1;
        updateBalanceUI();
        updateAssetsUI();
        saveGame();
    } else {
        alert("Nepietiek naudas mašīnas uzlabošanai!");
    }
}

// ==========================
// Investīcijas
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

function getNextPrice(currentPrice, volatility) {
    const change = (Math.random() - 0.5) * volatility;
    let newPrice = currentPrice + change;
    if (newPrice < 5) newPrice = 5;
    return newPrice;
}

function renderInvestmentSelect() {
    const select = document.getElementById("investment-select");
    select.innerHTML = "";
    investments.forEach(inv => {
        const opt = document.createElement("option");
        opt.value = inv.id;
        opt.textContent = inv.name;
        select.appendChild(opt);
    });
    select.value = currentInvestmentId;
}

function getCurrentInvestment() {
    return investments.find(inv => inv.id === currentInvestmentId);
}

function updateTradeInfoUI() {
    const inv = getCurrentInvestment();
    const currentPrice = inv.history[inv.history.length - 1];
    document.getElementById("current-price").textContent = currentPrice.toFixed(2);
    document.getElementById("owned-units").textContent = ownedUnits[inv.id].toFixed(2);
}

function buyCurrentInvestment() {
    const inv = getCurrentInvestment();
    const price = inv.history[inv.history.length - 1];
    if (balance >= price) {
        balance -= price;
        ownedUnits[inv.id] += 1;
        updateBalanceUI();
        updateTradeInfoUI();
        saveGame();
    } else {
        alert("Nepietiek naudas!");
    }
}

function sellCurrentInvestment() {
    const inv = getCurrentInvestment();
    if (ownedUnits[inv.id] > 0) {
        const price = inv.history[inv.history.length - 1];
        ownedUnits[inv.id] -= 1;
        balance += price;
        updateBalanceUI();
        updateTradeInfoUI();
        saveGame();
    } else {
        alert("Tev nepieder šī aktīva vienības!");
    }
}

function drawChart() {
    const inv = getCurrentInvestment();
    const data = inv.history;
    const ctx = chartCtx;
    const canvas = chartCanvas;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (data.length < 2) return;

    const minPrice = Math.min(...data);
    const maxPrice = Math.max(...data);

    const padding = 20;
    const w = canvas.width - padding * 2;
    const h = canvas.height - padding * 2;

    ctx.strokeStyle = "#222";
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();

    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2;
    ctx.beginPath();

    data.forEach((price, index) => {
        const x = padding + (index / (data.length - 1)) * w;
        const normalized = (price - minPrice) / (maxPrice - minPrice || 1);
        const y = canvas.height - padding - normalized * h;

        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    ctx.stroke();
}

function tickPrice() {
    const inv = getCurrentInvestment();
    const lastPrice = inv.history[inv.history.length - 1];
    const newPrice = getNextPrice(lastPrice, inv.volatility);
    inv.history.push(newPrice);
    if (inv.history.length > 60) inv.history.shift();
    updateTradeInfoUI();
    drawChart();
    saveGame();
}

// ==========================
// Rēķini
// ==========================

function renderBills() {
    const container = document.getElementById("bills-list");
    container.innerHTML = "";

    bills.forEach(bill => {
        const card = document.createElement("div");
        card.className = "bill-card";

        const title = document.createElement("div");
        title.className = "bill-title";
        title.textContent = bill.name;

        const amount = document.createElement("div");
        amount.className = "bill-amount";
        amount.textContent = `${bill.amount} €`;

        const status = document.createElement("div");
        status.className = "bill-status";

        const daysSincePaid = currentDay - bill.lastPaidDay;
        const isPaidThisPeriod = daysSincePaid <= 14;

        if (isPaidThisPeriod) {
            status.textContent = "Apmaksāts šajā periodā";
            status.classList.add("paid");
        } else {
            status.textContent = "Nav apmaksāts šajā periodā";
            status.classList.add("unpaid");
        }

        card.appendChild(title);
        card.appendChild(amount);
        card.appendChild(status);
        container.appendChild(card);
    });
}

function payBillsIfDue() {
    if (currentDay >= nextBillDay) {
        let totalBills = bills.reduce((sum, b) => sum + b.amount, 0);

        if (balance >= totalBills) {
            balance -= totalBills;
            bills.forEach(bill => bill.lastPaidDay = currentDay);
            unpaidBillsCount = 0;
            alert("Rēķini apmaksāti!");
        } else {
            unpaidBillsCount += 1;
            alert("Nepietiek naudas rēķinu apmaksai!");
        }

        nextBillDay += 14;
        updateBalanceUI();
        updateUnpaidBillsUI();
        renderBills();
        saveGame();
    }
}

// ==========================
// Laika plūsma
// ==========================

const DAY_DURATION_MS = 45000;

function tickDay() {
    currentDay += 1;

    if (jobLevel > 0 && currentDay >= nextJobPayoutDay) {
        balance += jobIncome;
        nextJobPayoutDay += 7;
        updateBalanceUI();
        alert(`Tu saņēmi ${jobIncome} € pasīvo ienākumu!`);
    }

    payBillsIfDue();

    updateDayUI();
    renderBills();
    saveGame();
}

// ==========================
// Klikers
// ==========================

function handleClick() {
    balance += moneyPerClick;
}
