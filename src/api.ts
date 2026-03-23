export const api = {
  async get(collection: string) {
    const res = await fetch(`/api/${collection}`);
    return res.json();
  },
  async add(collection: string, data: any) {
    const res = await fetch(`/api/${collection}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  async update(collection: string, id: string, data: any) {
    const res = await fetch(`/api/${collection}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  async delete(collection: string, id: string) {
    const res = await fetch(`/api/${collection}/${id}`, {
      method: 'DELETE'
    });
    return res.json();
  },
  async getSettings() {
    const res = await fetch('/api/settings');
    return res.json();
  },
  async updateSettings(data: any) {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  }
};
