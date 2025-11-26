// backend/database.js
const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const CLIENTS_FILE = path.join(DATA_DIR, 'clients.json');
const ACCOUNTS_FILE = path.join(DATA_DIR, 'accounts.json');
const TRANSACTIONS_FILE = path.join(DATA_DIR, 'transactions.json');

class Database {
  constructor() {
    this.clients = [];
    this.accounts = [];
    this.transactions = [];
    this.initialized = false;
  }

  async init() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await this.load();
      this.initialized = true;
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  async load() {
    try {
      const clientsData = await fs.readFile(CLIENTS_FILE, 'utf8');
      this.clients = JSON.parse(clientsData);
    } catch (error) {
      this.clients = [];
    }

    try {
      const accountsData = await fs.readFile(ACCOUNTS_FILE, 'utf8');
      this.accounts = JSON.parse(accountsData);
    } catch (error) {
      this.accounts = [];
    }

    try {
      const transactionsData = await fs.readFile(TRANSACTIONS_FILE, 'utf8');
      this.transactions = JSON.parse(transactionsData);
    } catch (error) {
      this.transactions = [];
    }
  }

  async save() {
    await fs.writeFile(CLIENTS_FILE, JSON.stringify(this.clients, null, 2));
    await fs.writeFile(ACCOUNTS_FILE, JSON.stringify(this.accounts, null, 2));
    await fs.writeFile(TRANSACTIONS_FILE, JSON.stringify(this.transactions, null, 2));
  }

  // Clients methods
  getAllClients() {
    return this.clients;
  }

  getClientById(id) {
    return this.clients.find(c => c.id === id);
  }

  async createClient(clientData) {
    const newClient = {
      id: Date.now().toString(),
      ...clientData,
      createdAt: new Date().toISOString()
    };
    this.clients.push(newClient);
    await this.save();
    return newClient;
  }

  async updateClient(id, clientData) {
    const index = this.clients.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    this.clients[index] = { ...this.clients[index], ...clientData };
    await this.save();
    return this.clients[index];
  }

  async deleteClient(id) {
    const index = this.clients.findIndex(c => c.id === id);
    if (index === -1) return false;
    
    this.clients.splice(index, 1);
    await this.save();
    return true;
  }

  // Accounts methods
  getAllAccounts() {
    return this.accounts;
  }

  getAccountById(id) {
    return this.accounts.find(a => a.id === id);
  }

  getAccountsByClientId(clientId) {
    return this.accounts.filter(a => a.clientId === clientId);
  }

  async createAccount(accountData) {
    const newAccount = {
      id: Date.now().toString(),
      balance: 0,
      ...accountData,
      createdAt: new Date().toISOString()
    };
    this.accounts.push(newAccount);
    await this.save();
    return newAccount;
  }

  async updateAccountBalance(id, newBalance) {
    const account = this.getAccountById(id);
    if (!account) return null;
    
    account.balance = newBalance;
    await this.save();
    return account;
  }

  // Transactions methods
  getAllTransactions() {
    return this.transactions;
  }

  getTransactionsByAccountId(accountId) {
    return this.transactions.filter(t => 
      t.fromAccountId === accountId || t.toAccountId === accountId
    );
  }

  async createTransaction(transactionData) {
    const newTransaction = {
      id: Date.now().toString(),
      ...transactionData,
      createdAt: new Date().toISOString(),
      status: 'completed'
    };
    this.transactions.push(newTransaction);
    await this.save();
    return newTransaction;
  }
}

module.exports = new Database();