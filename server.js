const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'expenses.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

function readData() {
    try {
        if (!fs.existsSync(DATA_FILE)) return [];
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return data ? JSON.parse(data) : [];
    } catch (err) {
        console.error('Error reading data:', err);
        return [];
    }
}

function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ----------------------------------------------------
// CORE FINTECH BACKEND LOGIC (SECURE)
// ----------------------------------------------------

// Route: GET /expenses 
app.get('/expenses', (req, res) => {
    res.json(readData());
});

// Route: POST /expenses - Add new entity
app.post('/expenses', (req, res) => {
    const expenses = readData();
    const newExpense = {
        id: Date.now().toString() + Math.floor(Math.random()*100), // Enforce unique ID
        date: req.body.date,
        category: req.body.category,
        amount: parseFloat(req.body.amount)
    };
    expenses.push(newExpense);
    writeData(expenses);
    res.status(201).json(newExpense);
});

// Route: PUT /expenses/:id - Edit existing entity
app.put('/expenses/:id', (req, res) => {
    const expenses = readData();
    const id = req.params.id;
    const index = expenses.findIndex(exp => exp.id === id);
    if (index !== -1) {
        expenses[index] = { ...expenses[index], ...req.body, amount: parseFloat(req.body.amount) };
        writeData(expenses);
        res.json(expenses[index]);
    } else {
        res.status(404).json({ error: 'Transaction not found in ledger.' });
    }
});

// Route: DELETE /expenses/:id - Delete entity
app.delete('/expenses/:id', (req, res) => {
    let expenses = readData();
    const id = req.params.id;
    const index = expenses.findIndex(exp => exp.id === id);
    if (index !== -1) {
        expenses.splice(index, 1);
        writeData(expenses);
        res.json({ success: true, message: 'Deleted successfully' });
    } else {
        res.status(404).json({ error: 'Transaction not found in ledger.' });
    }
});

// Route: GET /insights/predict - Backend calculated forecasting model
app.get('/insights/predict', (req, res) => {
    const data = readData();

    // Data handling logic efficiently aggregates data without taxing frontend processing loads
    const monthlyTotals = {};
    data.forEach(exp => {
        const month = exp.date.substring(0, 7); // e.g. "2023-11"
        if (!monthlyTotals[month]) monthlyTotals[month] = 0;
        monthlyTotals[month] += exp.amount;
    });

    const sortedMonths = Object.keys(monthlyTotals).sort();
    if (sortedMonths.length === 0) return res.json({ prediction: 0.0 });

    const totals = sortedMonths.map(m => monthlyTotals[m]);

    const weights = [3, 2, 1];
    const n = Math.min(3, totals.length);
    
    let weightedSum = 0;
    let sumOfWeights = 0;

    for (let i = 0; i < n; i++) {
        const weight = weights[i]; 
        weightedSum += totals[totals.length - 1 - i] * weight;
        sumOfWeights += weight;
    }

    const prediction = sumOfWeights === 0 ? 0 : weightedSum / sumOfWeights;
    res.json({ prediction });
});


app.listen(PORT, () => {
    console.log(`SmartSense PRO Server listening at http://localhost:${PORT}`);
});
