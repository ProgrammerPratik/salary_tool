const budgetRules = {
    '50-30-10-10': { needs: 50, wants: 30, emergency: 10, investments: 10 },
    '60-20-10-10': { needs: 60, wants: 20, emergency: 10, investments: 10 },
    '40-30-20-10': { needs: 40, wants: 30, emergency: 20, investments: 10 },
    '30-30-20-20': { needs: 30, wants: 30, emergency: 20, investments: 20 },
    '30-10-10-50': { needs: 30, wants: 10, emergency: 10, investments: 50 }
};

function formatAmount(amount) {
    return new Intl.NumberFormat('en-IN').format(Math.round(amount));
}

function createTableRows(items, salary) {
    return items.map(item => `
        <tr>
            <td class="item-name">${item.name}</td>
            <td class="amount">₹${formatAmount(item.amount)}</td>
            <td class="percentage">${((item.amount / salary) * 100).toFixed(1)}%</td>
        </tr>
    `).join('');
}

function calculateBudget() {
    const salary = parseFloat(document.getElementById('salary').value) || 0;
    const fixedNeeds = parseFloat(document.getElementById('fixedNeeds').value) || 0;
    const rule = document.getElementById('rule').value;
    const alertBox = document.getElementById('alert');
    const progressBar = document.getElementById('progressBar');
    const exportBtn = document.getElementById('export-btn');

    if (salary === 0) {
        alert('Please enter your salary');
        return;
    }

    const selectedRule = budgetRules[rule];
    const needsTotal = (salary * selectedRule.needs) / 100;
    const wantsTotal = (salary * selectedRule.wants) / 100;
    const emergencyTotal = (salary * selectedRule.emergency) / 100;
    const investmentsTotal = (salary * selectedRule.investments) / 100;

    if (fixedNeeds > 0 && fixedNeeds > needsTotal) {
        alertBox.style.display = "block";
    } else {
        alertBox.style.display = "none";
    }

    const remainingNeeds = Math.max(0, needsTotal - fixedNeeds);

    let needsItems = [];
    if (fixedNeeds > 0) {
        needsItems = [
            { name: 'Rent & Bills', amount: fixedNeeds },
            { name: 'Groceries', amount: remainingNeeds * 0.5 },
            { name: 'Transport', amount: remainingNeeds * 0.3 },
            { name: 'Other Essentials', amount: remainingNeeds * 0.2 }
        ];
    } else {
        needsItems = [
            { name: 'Rent & Bills', amount: needsTotal * 0.4 },
            { name: 'Groceries', amount: needsTotal * 0.3 },
            { name: 'Transport', amount: needsTotal * 0.2 },
            { name: 'Other Essentials', amount: needsTotal * 0.1 }
        ];
    }

    const budget = {
        needs: { total: needsTotal, percentage: selectedRule.needs, items: needsItems },
        wants: {
            total: wantsTotal,
            percentage: selectedRule.wants,
            items: [
                { name: 'Entertainment', amount: wantsTotal * 0.3 },
                { name: 'Dining Out', amount: wantsTotal * 0.3 },
                { name: 'Shopping', amount: wantsTotal * 0.25 },
                { name: 'Subscriptions', amount: wantsTotal * 0.15 }
            ]
        },
        emergency: {
            total: emergencyTotal,
            percentage: selectedRule.emergency,
            items: [{ name: 'Emergency Fund', amount: emergencyTotal }]
        },
        investments: {
            total: investmentsTotal,
            percentage: selectedRule.investments,
            items: [
                { name: 'SIP/Mutual Funds', amount: investmentsTotal * 0.6 },
                { name: 'Stocks/Gold', amount: investmentsTotal * 0.4 }
            ]
        }
    };

    const colors = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];
    const percentages = [selectedRule.needs, selectedRule.wants, selectedRule.emergency, selectedRule.investments];
    
    progressBar.innerHTML = "";
    percentages.forEach((percent, index) => {
        const segment = document.createElement('div');
        segment.style.width = percent + "%";
        segment.style.backgroundColor = colors[index];
        progressBar.appendChild(segment);
    });

    document.getElementById('needs-header').textContent = `NEEDS - ₹${formatAmount(budget.needs.total)} (${budget.needs.percentage}%)`;
    document.getElementById('needs-table').innerHTML = createTableRows(budget.needs.items, salary);

    document.getElementById('wants-header').textContent = `WANTS - ₹${formatAmount(budget.wants.total)} (${budget.wants.percentage}%)`;
    document.getElementById('wants-table').innerHTML = createTableRows(budget.wants.items, salary);

    document.getElementById('emergency-header').textContent = `EMERGENCY - ₹${formatAmount(budget.emergency.total)} (${budget.emergency.percentage}%)`;
    document.getElementById('emergency-table').innerHTML = createTableRows(budget.emergency.items, salary);

    document.getElementById('investments-header').textContent = `INVESTMENTS - ₹${formatAmount(budget.investments.total)} (${budget.investments.percentage}%)`;
    document.getElementById('investments-table').innerHTML = createTableRows(budget.investments.items, salary);

    document.getElementById('output').style.display = "block";
    exportBtn.style.display = "block"; // Show save button
}

function exportToImage() {
    const target = document.getElementById('capture-area');
    const title = document.getElementById('plan-title');
    
    // Temporarily show title for the screenshot
    title.style.display = "block";

    html2canvas(target, {
        backgroundColor: "#f4f7f6",
        scale: 2 // Higher quality
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = 'My-Budget-Plan.png';
        link.href = canvas.toDataURL();
        link.click();
        
        // Hide title back
        title.style.display = "none";
    });
}