// frontend/src/app.js
import { API } from './api.js';

class BankingApp {
  constructor() {
    this.currentView = 'clients';
    this.selectedClient = null;
    this.selectedAccount = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadClients();
  }

  setupEventListeners() {
    // Navigation
    document.getElementById('nav-clients').addEventListener('click', () => this.showView('clients'));
    document.getElementById('nav-accounts').addEventListener('click', () => this.showView('accounts'));
    document.getElementById('nav-transactions').addEventListener('click', () => this.showView('transactions'));

    // Client form
    document.getElementById('client-form').addEventListener('submit', (e) => this.handleClientSubmit(e));

    // Account form
    document.getElementById('account-form').addEventListener('submit', (e) => this.handleAccountSubmit(e));

    // Transaction form
    document.getElementById('transaction-form').addEventListener('submit', (e) => this.handleTransactionSubmit(e));
    document.getElementById('transaction-type').addEventListener('change', (e) => this.handleTransactionTypeChange(e));
  }

  showView(view) {
    this.currentView = view;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`${view}-view`).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`nav-${view}`).classList.add('active');

    if (view === 'clients') this.loadClients();
    if (view === 'accounts') this.loadAccounts();
    if (view === 'transactions') this.loadTransactions();
  }

  async loadClients() {
    try {
      const clients = await API.getClients();
      this.renderClients(clients);
      this.populateClientSelects(clients);
    } catch (error) {
      this.showError('Failed to load clients: ' + error.message);
    }
  }

  renderClients(clients) {
    const container = document.getElementById('clients-list');
    if (clients.length === 0) {
      container.innerHTML = '<p class="empty-state">No clients yet. Create your first client!</p>';
      return;
    }

    container.innerHTML = clients.map(client => `
      <div class="client-card">
        <h3>${this.escapeHtml(client.name)}</h3>
        <p>Email: ${this.escapeHtml(client.email)}</p>
        <p>Phone: ${this.escapeHtml(client.phone || 'N/A')}</p>
        <small>Created: ${new Date(client.createdAt).toLocaleDateString()}</small>
      </div>
    `).join('');
  }

  populateClientSelects(clients) {
    const select = document.getElementById('account-client');
    select.innerHTML = '<option value="">Select a client</option>' +
      clients.map(c => `<option value="${c.id}">${this.escapeHtml(c.name)}</option>`).join('');
  }

  async handleClientSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim()
    };

    if (!this.validateEmail(data.email)) {
      this.showError('Please enter a valid email address');
      return;
    }

    try {
      await API.createClient(data);
      form.reset();
      this.showSuccess('Client created successfully');
      this.loadClients();
    } catch (error) {
      this.showError('Failed to create client: ' + error.message);
    }
  }

  async loadAccounts() {
    try {
      const accounts = await API.getAccounts();
      this.renderAccounts(accounts);
      this.populateAccountSelects(accounts);
    } catch (error) {
      this.showError('Failed to load accounts: ' + error.message);
    }
  }

  renderAccounts(accounts) {
    const container = document.getElementById('accounts-list');
    if (accounts.length === 0) {
      container.innerHTML = '<p class="empty-state">No accounts yet. Create your first account!</p>';
      return;
    }

    container.innerHTML = accounts.map(account => `
      <div class="account-card">
        <h3>${account.accountType.toUpperCase()}</h3>
        <p class="balance">Balance: ${this.formatCurrency(account.balance)}</p>
        <p>Account ID: ${account.id}</p>
        <small>Created: ${new Date(account.createdAt).toLocaleDateString()}</small>
      </div>
    `).join('');
  }

  populateAccountSelects(accounts) {
    const fromSelect = document.getElementById('from-account');
    const toSelect = document.getElementById('to-account');
    
    const options = accounts.map(a => 
      `<option value="${a.id}">${a.accountType} - ${this.formatCurrency(a.balance)}</option>`
    ).join('');

    fromSelect.innerHTML = '<option value="">Select account</option>' + options;
    toSelect.innerHTML = '<option value="">Select account</option>' + options;
  }

  async handleAccountSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      clientId: form.clientId.value,
      accountType: form.accountType.value
    };

    if (!data.clientId) {
      this.showError('Please select a client');
      return;
    }

    try {
      await API.createAccount(data);
      form.reset();
      this.showSuccess('Account created successfully');
      this.loadAccounts();
    } catch (error) {
      this.showError('Failed to create account: ' + error.message);
    }
  }

  async loadTransactions() {
    try {
      const transactions = await API.getTransactions();
      this.renderTransactions(transactions);
    } catch (error) {
      this.showError('Failed to load transactions: ' + error.message);
    }
  }

  renderTransactions(transactions) {
    const container = document.getElementById('transactions-list');
    if (transactions.length === 0) {
      container.innerHTML = '<p class="empty-state">No transactions yet.</p>';
      return;
    }

    container.innerHTML = transactions.map(tx => `
      <div class="transaction-card transaction-${tx.type}">
        <h4>${tx.type.toUpperCase()}</h4>
        <p class="amount">${this.formatCurrency(tx.amount)}</p>
        ${tx.fromAccountId ? `<p>From: ${tx.fromAccountId}</p>` : ''}
        ${tx.toAccountId ? `<p>To: ${tx.toAccountId}</p>` : ''}
        <small>${new Date(tx.createdAt).toLocaleString()}</small>
      </div>
    `).join('');
  }

  handleTransactionTypeChange(e) {
    const type = e.target.value;
    const fromGroup = document.getElementById('from-account-group');
    const toGroup = document.getElementById('to-account-group');

    if (type === 'deposit') {
      fromGroup.style.display = 'none';
      toGroup.style.display = 'block';
    } else if (type === 'withdrawal') {
      fromGroup.style.display = 'block';
      toGroup.style.display = 'none';
    } else if (type === 'transfer') {
      fromGroup.style.display = 'block';
      toGroup.style.display = 'block';
    }
  }

  async handleTransactionSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      type: form.type.value,
      amount: parseFloat(form.amount.value),
      fromAccountId: form.fromAccountId.value || null,
      toAccountId: form.toAccountId.value || null
    };

    if (data.amount <= 0) {
      this.showError('Amount must be greater than zero');
      return;
    }

    if (data.type === 'transfer' && (!data.fromAccountId || !data.toAccountId)) {
      this.showError('Please select both accounts for transfer');
      return;
    }

    if (data.type === 'deposit' && !data.toAccountId) {
      this.showError('Please select an account for deposit');
      return;
    }

    if (data.type === 'withdrawal' && !data.fromAccountId) {
      this.showError('Please select an account for withdrawal');
      return;
    }

    try {
      await API.createTransaction(data);
      form.reset();
      this.showSuccess('Transaction completed successfully');
      this.loadTransactions();
      this.loadAccounts();
    } catch (error) {
      this.showError('Transaction failed: ' + error.message);
    }
  }

  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showError(message) {
    this.showNotification(message, 'error');
  }

  showSuccess(message) {
    this.showNotification(message, 'success');
  }

  showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('show');
    }, 10);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new BankingApp();
});