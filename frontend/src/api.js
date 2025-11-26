// frontend/src/api.js
const API_BASE_URL = 'http://localhost:3001/api';

export class API {
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Clients endpoints
  static async getClients() {
    return this.request('/clients');
  }

  static async getClient(id) {
    return this.request(`/clients/${id}`);
  }

  static async createClient(clientData) {
    return this.request('/clients', {
      method: 'POST',
      body: JSON.stringify(clientData)
    });
  }

  static async updateClient(id, clientData) {
    return this.request(`/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(clientData)
    });
  }

  static async deleteClient(id) {
    return this.request(`/clients/${id}`, {
      method: 'DELETE'
    });
  }

  // Accounts endpoints
  static async getAccounts(clientId = null) {
    const query = clientId ? `?clientId=${clientId}` : '';
    return this.request(`/accounts${query}`);
  }

  static async getAccount(id) {
    return this.request(`/accounts/${id}`);
  }

  static async createAccount(accountData) {
    return this.request('/accounts', {
      method: 'POST',
      body: JSON.stringify(accountData)
    });
  }

  // Transactions endpoints
  static async getTransactions(accountId = null) {
    const query = accountId ? `?accountId=${accountId}` : '';
    return this.request(`/transactions${query}`);
  }

  static async createTransaction(transactionData) {
    return this.request('/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData)
    });
  }
}