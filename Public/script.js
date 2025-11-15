// script.js

document.addEventListener('DOMContentLoaded', async () => {
    const userId = localStorage.getItem('userId');
    const username = localStorage.getItem('username');

    // Redirect to login if not logged in
    if (!userId) {
        window.location.href = 'login.html';
        return;
    }

    // Show welcome message
    document.getElementById('welcomeMessage').textContent = `Welcome, ${username}`;

    // Load existing transactions
    await loadTransactions();

    // Handle transaction form submit
    document.getElementById('transactionForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const amount = parseFloat(document.getElementById('amount').value);
        const type = document.getElementById('type').value;
        const category = document.getElementById('category').value;

        if (!amount || !type || !category) {
            alert('Please fill all fields correctly');
            return;
        }

        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, amount, category, type })
            });

            const data = await response.json();
            if (data.success) {
                document.getElementById('transactionForm').reset();
                await loadTransactions();
            } else {
                alert('Failed to add transaction: ' + data.error);
            }
        } catch (err) {
            console.error(err);
            alert('Error adding transaction');
        }
    });

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }
});

// Load transactions from backend
async function loadTransactions() {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    try {
        const response = await fetch(`/api/transactions/${userId}`);
        const transactions = await response.json();

        const list = document.getElementById('transactionsList');
        list.innerHTML = '';

        let balance = 0;

        transactions.forEach(tx => {
            const li = document.createElement('li');
            li.textContent = `${tx.type.toUpperCase()}: ₹${tx.amount} - ${tx.category}`;
            li.style.color = tx.type === 'income' ? 'green' : 'red';
            list.appendChild(li);

            balance += tx.type === 'income' ? tx.amount : -tx.amount;
        });

        document.getElementById('balance').textContent = balance.toFixed(2);

    } catch (err) {
        console.error(err);
        alert('Error loading transactions');
    }
}
