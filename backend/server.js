// backend/server.js
const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// BUG FIX #1: Missing body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// BUG FIX #2: CORS should be configured before routes
app.use(cors());

// Routes
app.get('/api/clients', async (req, res) => {
  try {
    const clients = db.getAllClients();
    res.json(clients);
  } catch (error) {
    // BUG FIX #3: Proper error handling with status code
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/clients', async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    
    // BUG FIX #4: Validation before creating client
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    
    const newClient = await db.createClient({ name, email, phone });
    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/accounts', async (req, res) => {
  try {
    const { clientId } = req.query;
    const accounts = clientId 
      ? db.getAccountsByClientId(clientId)
      : db.getAllAccounts();
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/accounts', async (req, res) => {
  try {
    const { clientId, accountType } = req.body;
    
    if (!clientId || !accountType) {
      return res.status(400).json({ error: 'ClientId and accountType are required' });
    }
    
    const client = db.getClientById(clientId);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    const newAccount = await db.createAccount({ clientId, accountType });
    res.status(201).json(newAccount);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/transactions', async (req, res) => {
  try {
    const { fromAccountId, toAccountId, amount, type } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    
    if (type === 'transfer') {
      if (!fromAccountId || !toAccountId) {
        return res.status(400).json({ error: 'Both accounts required for transfer' });
      }
      
      const fromAccount = db.getAccountById(fromAccountId);
      const toAccount = db.getAccountById(toAccountId);
      
      if (!fromAccount || !toAccount) {
        return res.status(404).json({ error: 'Account not found' });
      }
      
      // BUG FIX #5: Check sufficient balance before transfer
      if (fromAccount.balance < amount) {
        return res.status(400).json({ error: 'Insufficient balance' });
      }
      
      await db.updateAccountBalance(fromAccountId, fromAccount.balance - amount);
      await db.updateAccountBalance(toAccountId, toAccount.balance + amount);
    } else if (type === 'deposit') {
      const account = db.getAccountById(toAccountId);
      if (!account) {
        return res.status(404).json({ error: 'Account not found' });
      }
      await db.updateAccountBalance(toAccountId, account.balance + amount);
    } else if (type === 'withdrawal') {
      const account = db.getAccountById(fromAccountId);
      if (!account) {
        return res.status(404).json({ error: 'Account not found' });
      }
      if (account.balance < amount) {
        return res.status(400).json({ error: 'Insufficient balance' });
      }
      await db.updateAccountBalance(fromAccountId, account.balance - amount);
    }
    
    const transaction = await db.createTransaction({
      fromAccountId,
      toAccountId,
      amount,
      type
    });
    
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/transactions', async (req, res) => {
  try {
    const { accountId } = req.query;
    const transactions = accountId
      ? db.getTransactionsByAccountId(accountId)
      : db.getAllTransactions();
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize database and start server
async function start() {
  try {
    await db.init();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();