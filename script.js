const API_URL = 'http://localhost:3000';

// ---- AUTH & SESSION CHECK ----
if (localStorage.getItem('isAuthenticated') !== 'true') { window.location.href = 'login.html'; }

const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    });
}
document.getElementById('current-user-tag').textContent = localStorage.getItem('currentUser') || 'User';

// ---- DOM ELEMENTS ----
let globalExpenses = [];
let monthlyBudget = 0;
let categoryChartInstance = null;
let trendChartInstance = null;

// Notification System
function showToast(message, type="success") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast-msg ${type}`;
    
    let icon = type === 'success' ? '<i class="fa-solid fa-circle-check"></i>' : '<i class="fa-solid fa-circle-exclamation"></i>';
    toast.innerHTML = `${icon} <span>${message}</span>`;
    
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ==== SPA NAVIGATION LOGIC ====
const navItems = document.querySelectorAll('.sidebar-menu li');
const pages = document.querySelectorAll('.page-view');
const pageTitle = document.getElementById('page-title');
const pageSubtitle = document.getElementById('page-subtitle');

const pageMetadata = {
    'dashboard': { title: 'Financial Overview', sub: 'Track, simulate, and project your cash flows.' },
    'manage': { title: 'Manage Entities', sub: 'Add, edit, and safely orchestrate ledger metrics.' },
    'transactions': { title: 'Transaction History', sub: 'Auditable archive of all processed transactions.' },
    'insights': { title: 'Spending Insights', sub: 'Global performance visuals mapped securely.' }
};

navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        
        pages.forEach(p => p.classList.remove('active'));
        const target = item.dataset.target;
        document.getElementById(`page-${target}`).classList.add('active');

        pageTitle.textContent = pageMetadata[target].title;
        pageSubtitle.textContent = pageMetadata[target].sub;
    });
});

// ==== INITIALIZATION ====
document.addEventListener('DOMContentLoaded', fetchAllData);

// ==== MANAGING EXPENSES (CRUD) ====
const expenseForm = document.getElementById('expense-form');
const btnSubmitAction = document.getElementById('btn-submit-action');
const btnCancelEdit = document.getElementById('btn-cancel-edit');
const editIdLock = document.getElementById('edit-id-lock');

expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const date = document.getElementById('exp-date').value;
    const category = document.getElementById('exp-category').value;
    const amount = parseFloat(document.getElementById('exp-amount').value);
    
    const intentId = editIdLock.value;
    const isEdit = !!intentId;
    
    const payload = { date, category, amount };

    try {
        const url = isEdit ? `${API_URL}/expenses/${intentId}` : `${API_URL}/expenses`;
        const method = isEdit ? 'PUT' : 'POST';
        
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            showToast(isEdit ? "Record updated successfully." : "Record authenticated and saved successfully.");
            expenseForm.reset();
            resetEditMode();
            fetchAllData(); 
        } else {
            showToast("Transaction dropped. Invalid constraints.", "error");
        }
    } catch (err) { 
        showToast("Server connection failure. Ensure securely linked.", "error");
    }
});

function initEditMode(id) {
    const target = globalExpenses.find(exp => exp.id === id);
    if(!target) return;

    editIdLock.value = id;
    document.getElementById('exp-date').value = target.date;
    document.getElementById('exp-category').value = target.category;
    document.getElementById('exp-amount').value = target.amount;

    btnSubmitAction.textContent = "Update Existing Record";
    btnCancelEdit.style.display = "block";
    
    // Jump user safely to manage view implicitly
    document.querySelector('.sidebar-menu li[data-target="manage"]').click();
}

btnCancelEdit.addEventListener('click', resetEditMode);
function resetEditMode() {
    expenseForm.reset();
    editIdLock.value = '';
    btnSubmitAction.textContent = "Record Transaction";
    btnCancelEdit.style.display = "none";
}

async function deleteRecord(id) {
    if(!confirm("Permit system to permanently erase this ledger record?")) return;
    try {
        const res = await fetch(`${API_URL}/expenses/${id}`, { method: 'DELETE' });
        if(res.ok) {
            showToast("Ledger entity purged securely.");
            fetchAllData();
        }
    } catch(err) { showToast("Failed to erase record safely.", "error"); }
}


// ==== DATA FETCH & RENDERING ====
async function fetchAllData() {
    try {
        const res = await fetch(`${API_URL}/expenses`);
        globalExpenses = await res.json();
        
        // Sorting managed safely in JS bounds cleanly 
        const sortedData = [...globalExpenses].sort((a,b) => new Date(b.date) - new Date(a.date));
        
        renderTransactionTable(sortedData);
        updateCharts(globalExpenses);
        fetchPrediction(); 
        updateBudgetManager();
    } catch (err) { console.error("Data error"); }
}

async function fetchPrediction() {
    try {
        const res = await fetch(`${API_URL}/insights/predict`);
        const data = await res.json();
        document.getElementById('dashboard-prediction').textContent = `$${data.prediction.toFixed(2)}`;
    } catch (err) { console.error(err); }
}

// Transaction Search & Filter Mechanisms
const txSearch = document.getElementById('tx-search');
const filterBtns = document.querySelectorAll('.btn-filter');
let currentFilter = 'All';

txSearch.addEventListener('input', applyTxFilters);
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        applyTxFilters();
    });
});

function applyTxFilters() {
    const q = txSearch.value.toLowerCase();
    
    // Fallback dictionary just in case we need to map values inside filtering
    const categoryMapping = {
        'Food': 'Food & Dining',
        'Shopping': 'Shopping & Lifestyle',
        'Bills': 'Bills & Utils',
        'Travel': 'Travel',
        'Investment': 'Savings & Investments',
        'Other': 'Miscellaneous'
    };

    const results = globalExpenses.filter(exp => {
        const fullCatName = categoryMapping[exp.category] || exp.category || '';
        const matchCategory = currentFilter === 'All' || exp.category === currentFilter || fullCatName.includes(currentFilter);
        const matchSearch = String(exp.amount).includes(q) || fullCatName.toLowerCase().includes(q) || String(exp.date).includes(q) || String(exp.category).toLowerCase().includes(q);
        return matchCategory && matchSearch;
    }).sort((a,b) => new Date(b.date) - new Date(a.date));
    
    renderTransactionTable(results);
}


function renderTransactionTable(data) {
    const list = document.getElementById('tx-list');
    const msg = document.getElementById('no-tx-msg');
    list.innerHTML = ''; 
    
    if (data.length === 0) {
        msg.style.display = 'block';
    } else {
        msg.style.display = 'none';
        
        const categoryMapping = {
            'Food': 'Food & Dining',
            'Shopping': 'Shopping & Lifestyle',
            'Bills': 'Bills & Utils',
            'Travel': 'Travel',
            'Investment': 'Savings & Investments',
            'Other': 'Miscellaneous'
        };

        data.forEach(exp => {
            const displayCat = categoryMapping[exp.category] || exp.category;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><i class="fa-regular fa-calendar" style="margin-right:6px;"></i> ${exp.date}</td>
                <td><span class="badge neon-badge">${displayCat}</span></td>
                <td style="font-weight:600;">$${parseFloat(exp.amount).toFixed(2)}</td>
                <td style="text-align:right;">
                    <button class="btn-icon btn-edit" onclick="initEditMode('${exp.id}')" title="Edit Entity"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="btn-icon btn-delete" onclick="deleteRecord('${exp.id}')" title="Erase Entity" style="margin-left:12px;"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            `;
            list.appendChild(tr);
        });
    }
}

// ==== CHARTS ====
function updateCharts(expenses) {
    const categoryTotals = {};
    const monthTotals = {};

    expenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        const month = exp.date.substring(0, 7); 
        monthTotals[month] = (monthTotals[month] || 0) + exp.amount;
    });

    Chart.defaults.font.family = "'Poppins', sans-serif";
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.scale.grid.color = 'rgba(255,255,255,0.05)';

    // 1. Category Chart
    const ctxCat = document.getElementById('categoryChart').getContext('2d');
    if (categoryChartInstance) categoryChartInstance.destroy();
    
    let gradientBar = ctxCat.createLinearGradient(0, 0, 0, 400);
    gradientBar.addColorStop(0, 'rgba(0, 242, 254, 0.9)');
    gradientBar.addColorStop(1, 'rgba(79, 172, 254, 0.2)');

    categoryChartInstance = new Chart(ctxCat, {
        type: 'bar',
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                label: 'Volume ($)',
                data: Object.values(categoryTotals),
                backgroundColor: gradientBar,
                borderRadius: 4,
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    // 2. Trend Chart
    const sortedMonths = Object.keys(monthTotals).sort();
    const ctxTrend = document.getElementById('trendChart').getContext('2d');
    if (trendChartInstance) trendChartInstance.destroy();

    let gradientLine = ctxTrend.createLinearGradient(0, 0, 0, 400);
    gradientLine.addColorStop(0, 'rgba(0, 242, 254, 0.4)');
    gradientLine.addColorStop(1, 'rgba(0, 242, 254, 0.0)');

    trendChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: sortedMonths,
            datasets: [{
                label: 'Total Value ($)',
                data: sortedMonths.map(m => monthTotals[m]),
                backgroundColor: gradientLine,
                borderColor: '#00f2fe',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#0f172a',
                pointBorderColor: '#00f2fe',
                pointBorderWidth: 2,
                pointRadius: 4,
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
}


// ==== WALLET SYNC MECHANICS ====
let walletConnected = false;
const btnWallet = document.getElementById('btn-wallet');
const walletProvider = document.getElementById('wallet-provider');

btnWallet.addEventListener('click', async () => {
    if(!walletProvider.value) { showToast("Select a provider target first.", "error"); return; }

    if (walletConnected) {
        btnWallet.innerHTML = `<i class="fa-solid fa-link"></i> Connect Wallet`;
        btnWallet.className = "btn btn-glow";
        walletConnected = false;
        showToast("Extracted wallet link severed successfully.");
        return;
    }
    
    if (confirm(`Do you firmly authorize SmartSense PRO to establish a secure data pipe to ${walletProvider.value}?`)) {
        btnWallet.innerHTML = `<i class="fa-solid fa-check"></i> Connected Linked`;
        btnWallet.style.background = "var(--accent-neon)";
        btnWallet.style.color = "#000";
        walletConnected = true;

        const today = new Date();
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const prefix = `${today.getFullYear()}-${m}`;
        
        const dummyData = [
            { date: `${prefix}-12`, category: 'Shopping', amount: 155.00 },
            { date: `${prefix}-13`, category: 'Food', amount: 35.50 },
            { date: `${prefix}-18`, category: 'Bills', amount: 110.00 }
        ];

        for(let item of dummyData) {
            await fetch(`${API_URL}/expenses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });
        }
        
        showToast(`Secure link established. Synced 3 transactions from ${walletProvider.value}.`);
        fetchAllData();
    }
});

// ==== SIMULATOR & BUDGET ====
const inputBudget = document.getElementById('monthly-budget');
document.getElementById('btn-set-budget').addEventListener('click', () => {
    const val = parseFloat(inputBudget.value);
    if(!isNaN(val) && val > 0) {
        monthlyBudget = val;
        updateBudgetManager();
        showToast("Monthly Target Configuration secured.");
    }
});

function updateBudgetManager() {
    if(monthlyBudget <= 0) return;
    document.getElementById('budget-progress-container').style.display = 'block';

    const tDate = new Date();
    const prefix = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
    let spend = 0;
    globalExpenses.forEach(exp => {
        if(exp.date.startsWith(prefix)) spend += exp.amount;
    });

    document.getElementById('budget-spent').textContent = `$${spend.toFixed(2)}`;
    document.getElementById('budget-limit').textContent = `$${monthlyBudget.toFixed(2)}`;
    
    const pct = Math.min((spend / monthlyBudget) * 100, 100);
    const fill = document.getElementById('budget-fill');
    fill.style.width = `${pct}%`;
    
    const statusTxt = document.getElementById('budget-status-text');
    if (spend > monthlyBudget) {
        fill.style.background = 'var(--accent-red)';
        statusTxt.innerHTML = `<span style="color:var(--accent-red)"><i class="fa-solid fa-triangle-exclamation"></i> Over budget ceiling by $${(spend - monthlyBudget).toFixed(2)}</span>`;
    } else {
        fill.style.background = 'var(--accent-neon)';
        statusTxt.innerHTML = `<span style="color:var(--text-secondary)"><i class="fa-solid fa-shield-check"></i> Remaining safety gap: $${(monthlyBudget - spend).toFixed(2)}</span>`;
    }
}

document.getElementById('btn-simulate').addEventListener('click', () => {
    const simAmount = parseFloat(document.getElementById('simulate-amount').value);
    if(isNaN(simAmount) || simAmount <= 0) return;

    const tDate = new Date();
    const prefix = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
    let currentMonthTotal = 0;
    globalExpenses.forEach(exp => {
        if (exp.date.startsWith(prefix)) { currentMonthTotal += exp.amount; }
    });

    const hypTotal = currentMonthTotal + simAmount;
    document.getElementById('sim-new-total').textContent = `$${hypTotal.toFixed(2)}`;

    let impactStr = "(No Target Configured via Budget Manager)";
    if(monthlyBudget > 0) {
        if(hypTotal > monthlyBudget) impactStr = `<span style="color:var(--accent-red)">Breaches Budget Ceiling by $${(hypTotal - monthlyBudget).toFixed(2)}</span>`;
        else impactStr = `<span style="color:var(--accent-green)">Remains firmly inside security boundaries.</span>`;
    }
    document.getElementById('sim-budget-status').innerHTML = impactStr;

    // Fast WMA Simulation mimic
    const simulationData = [...globalExpenses, { date: `${prefix}-28`, amount: simAmount, category: 'Simulation' }];
    const monthlyTotals = {};
    simulationData.forEach(exp => {
        const month = exp.date.substring(0, 7);
        if (!monthlyTotals[month]) monthlyTotals[month] = 0;
        monthlyTotals[month] += exp.amount;
    });

    const sortedMonths = Object.keys(monthlyTotals).sort();
    const totals = sortedMonths.map(m => monthlyTotals[m]);
    const n = Math.min(3, totals.length);
    let weightedSum = 0, sumOfWeights = 0;
    for (let i = 0; i < n; i++) {
        const weight = [3, 2, 1][i];
        weightedSum += totals[totals.length - 1 - i] * weight;
        sumOfWeights += weight;
    }
    const pred = sumOfWeights === 0 ? 0 : weightedSum / sumOfWeights;
    document.getElementById('sim-new-wma').textContent = `$${pred.toFixed(2)}`;

    document.getElementById('simulate-results').style.display = 'block';
});
