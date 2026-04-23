/**
 * app.js
 * SmartSense - Expense Tracker Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Initial State Data (Dummy Data) ---
    let expenses = [
        { date: '2023-11-01', category: 'Food', amount: 45.50 },
        { date: '2023-11-03', category: 'Travel', amount: 15.00 },
        { date: '2023-11-05', category: 'Shopping', amount: 120.00 },
        { date: '2023-11-08', category: 'Utilities', amount: 60.00 },
        { date: '2023-11-12', category: 'Entertainment', amount: 30.00 },
        { date: '2023-11-15', category: 'Food', amount: 25.50 }
    ];

    const monthlyBudget = 1000.00; 
    let totalIncome = 3500.00;

    // --- Chart instances null by default ---
    let categoryChartInstance = null;
    let trendChartInstance = null;

    // --- 2. DOM Elements Selection ---
    const expenseListElement = document.getElementById('expense-list');
    const form = document.getElementById('add-expense-form');
    
    const incomeEl = document.getElementById('total-income');
    const expensesEl = document.getElementById('total-expenses');
    const balanceEl = document.getElementById('total-balance');
    const budgetStatusEl = document.getElementById('budget-status');

    // Color maps for categories to keep everything looking neat
    const categoryColors = {
        'Food': { bg: '#dcfce7', text: '#166534', chart: 'rgba(34, 197, 94, 0.8)' },
        'Travel': { bg: '#e0f2fe', text: '#0369a1', chart: 'rgba(56, 189, 248, 0.8)' },
        'Shopping': { bg: '#fef3c7', text: '#b45309', chart: 'rgba(251, 191, 36, 0.8)' },
        'Utilities': { bg: '#f3e8ff', text: '#6b21a8', chart: 'rgba(168, 85, 247, 0.8)' },
        'Entertainment': { bg: '#fee2e2', text: '#b91c1c', chart: 'rgba(248, 113, 113, 0.8)' },
        'Other': { bg: '#f1f5f9', text: '#475569', chart: 'rgba(148, 163, 184, 0.8)' }
    };

    // --- 3. Render Functions ---

    // Render Table
    function renderTable() {
        expenseListElement.innerHTML = '';
        
        // Sort expenses by date descending for better UX
        const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedExpenses.forEach(exp => {
            const tr = document.createElement('tr');
            
            // Assign color badge dynamically
            const catColorStr = categoryColors[exp.category] || categoryColors['Other'];
            const badgeStyle = `background-color: ${catColorStr.bg}; color: ${catColorStr.text};`;

            tr.innerHTML = `
                <td>${exp.date}</td>
                <td><span class="category-badge" style="${badgeStyle}">${exp.category}</span></td>
                <td class="amount-value">$${exp.amount.toFixed(2)}</td>
            `;
            expenseListElement.appendChild(tr);
        });
    }

    // Update Dashboard Metrics & Budget
    function updateDashboard() {
        const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
        const balance = totalIncome - totalExpenses;

        // Update Text
        incomeEl.innerText = `$${totalIncome.toFixed(2)}`;
        expensesEl.innerText = `$${totalExpenses.toFixed(2)}`;
        balanceEl.innerText = `$${balance.toFixed(2)}`;

        // Check Budget Logic
        if (totalExpenses > monthlyBudget) {
            const over = totalExpenses - monthlyBudget;
            budgetStatusEl.innerHTML = `Warning! You have overspent by <strong>$${over.toFixed(2)}</strong>`;
            budgetStatusEl.className = 'status-danger';
            
            // Add a red bg to budget box for heavy alert
            budgetStatusEl.parentElement.style.border = '2px solid var(--danger)';
        } else {
            const remaining = monthlyBudget - totalExpenses;
            budgetStatusEl.innerHTML = `On track. Remaining: <strong>$${remaining.toFixed(2)}</strong>`;
            budgetStatusEl.className = 'status-safe';
            
            // Remove red border if any
            budgetStatusEl.parentElement.style.border = 'none';
        }
    }

    // Render Charts
    function renderCharts() {
        // --- Category Bar Chart Data Processing ---
        const categoryTotals = {};
        expenses.forEach(exp => {
            categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        });

        const catLabels = Object.keys(categoryTotals);
        const catData = Object.values(categoryTotals);
        const catChartColors = catLabels.map(label => (categoryColors[label] ? categoryColors[label].chart : categoryColors['Other'].chart));

        const ctxBar = document.getElementById('categoryChart')?.getContext('2d');
        if (ctxBar) {
            if (categoryChartInstance) categoryChartInstance.destroy();
            categoryChartInstance = new Chart(ctxBar, {
                type: 'bar',
                data: {
                    labels: catLabels,
                    datasets: [{
                        label: 'Expense Amount ($)',
                        data: catData,
                        backgroundColor: catChartColors,
                        borderRadius: 6,
                        borderWidth: 0
                    }]
                },
                options: { 
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: { beginAtZero: true, grid: { color: '#e2e8f0' } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }

        // --- Trend Line Chart Data Processing ---
        // Group by chronological date to show accumulation
        const trendLabels = [...new Set(expenses.map(exp => exp.date))].sort();
        let runningTotal = 0;
        const trendData = trendLabels.map(date => {
            const dailyTotal = expenses.filter(e => e.date === date).reduce((sum, e) => sum + e.amount, 0);
            runningTotal += dailyTotal;
            return runningTotal;
        });

        const ctxLine = document.getElementById('trendChart')?.getContext('2d');
        if (ctxLine) {
            if (trendChartInstance) trendChartInstance.destroy();
            trendChartInstance = new Chart(ctxLine, {
                type: 'line',
                data: {
                    labels: trendLabels.length ? trendLabels : ['No Data'],
                    datasets: [{
                        label: 'Total Accumulated Spending ($)',
                        data: trendData.length ? trendData : [0],
                        fill: true,
                        backgroundColor: 'rgba(13, 148, 136, 0.1)', // Matches primary theme color
                        borderColor: '#0d9488',
                        tension: 0.3,
                        borderWidth: 2,
                        pointBackgroundColor: '#fff',
                        pointBorderColor: '#0d9488',
                        pointBorderWidth: 2
                    }]
                },
                options: { 
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { color: '#e2e8f0' } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    // --- 4. Event Listeners ---
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Stop page reload
        
        const dateInput = document.getElementById('date').value;
        const categoryInput = document.getElementById('category').value;
        const amountInput = parseFloat(document.getElementById('amount').value);

        if (dateInput && categoryInput && amountInput) {
            // Push new expense object
            expenses.push({ 
                date: dateInput, 
                category: categoryInput, 
                amount: amountInput 
            });

            // Update UI dynamically
            renderTable();
            updateDashboard();
            renderCharts();

            // Clear the form
            form.reset();
        }
    });

    // --- 5. Boot Up ---
    renderTable();
    updateDashboard();
    renderCharts();
});
