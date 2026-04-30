import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// The simulated current user. Once you add Auth, you would use supabase.auth.getUser()
export const CURRENT_USER_ID = 'user_new';

// Mock data fallback
const MOCK_ITEMS_KEY = 'trader_mock_items';
const MOCK_NOTIFS_KEY = 'trader_mock_notifs';

// Initial dummy data
const getInitialItems = () => {
  const stored = localStorage.getItem(MOCK_ITEMS_KEY);
  if (stored) return JSON.parse(stored);
  const initial = [
    { id: '1', title: 'Mini Drafter', description: 'Used for 1 semester, in great condition. Need a lab apron in exchange or selling for cheap.', category: 'trade', image_url: '/images/drafter.png', phone_number: '1234567890', user_id: 'user1', created_at: new Date(Date.now() - 10000).toISOString() },
    { id: '2', title: 'White Lab Apron', description: 'Clean chemistry lab apron, size M. Sharing for anyone who needs it for the lab tomorrow.', category: 'share', image_url: '/images/lab_apron.png', phone_number: '', user_id: 'user2', created_at: new Date(Date.now() - 20000).toISOString() },
    { id: '3', title: 'Engineering Mathematics Vol 1', description: 'BS Grewal, slightly worn edges. Good for first year students.', category: 'sell', image_url: '/images/engineering_books.png', phone_number: '0987654321', user_id: 'user3', created_at: new Date(Date.now() - 30000).toISOString() }
  ];
  localStorage.setItem(MOCK_ITEMS_KEY, JSON.stringify(initial));
  return initial;
}

export const api = {
  async getItems() {
    if (supabase) {
      const { data, error } = await supabase.from('items').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return getInitialItems().sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
  },
  async createItem(item) {
    if (supabase) {
      const { data, error } = await supabase.from('items').insert([item]).select();
      if (error) throw error;
      return data[0];
    }
    const items = getInitialItems();
    const newItem = { ...item, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() };
    items.unshift(newItem);
    localStorage.setItem(MOCK_ITEMS_KEY, JSON.stringify(items));
    return newItem;
  },
  async deleteItem(id) {
    if (supabase) {
      const { error } = await supabase.from('items').delete().eq('id', id).eq('user_id', CURRENT_USER_ID);
      if (error) throw error;
      return true;
    }
    const items = getInitialItems().filter(item => item.id !== id);
    localStorage.setItem(MOCK_ITEMS_KEY, JSON.stringify(items));
    return true;
  },
  async updateItem(id, updates) {
    if (supabase) {
      const { data, error } = await supabase.from('items').update(updates).eq('id', id).eq('user_id', CURRENT_USER_ID).select();
      if (error) throw error;
      return data[0];
    }
    const items = getInitialItems();
    const index = items.findIndex(item => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      localStorage.setItem(MOCK_ITEMS_KEY, JSON.stringify(items));
      return items[index];
    }
    return null;
  },
  async sendTradeNotification(itemId, ownerId, customMessage) {
    const message = customMessage || 'Someone is interested in your item!';
    if (supabase) {
      const { error } = await supabase.from('notifications').insert([{ item_id: itemId, user_id: ownerId, message }]);
      if (error) throw error;
      return true;
    }
    const notifs = JSON.parse(localStorage.getItem(MOCK_NOTIFS_KEY) || '[]');
    notifs.unshift({ id: Math.random().toString(), item_id: itemId, user_id: ownerId, message, created_at: new Date().toISOString() });
    localStorage.setItem(MOCK_NOTIFS_KEY, JSON.stringify(notifs));
    return true;
  },
  async getNotifications() {
    if (supabase) {
      // Typically we filter by user_id = CURRENT_USER_ID. Let's do that.
      const { data, error } = await supabase.from('notifications').select('*').eq('user_id', CURRENT_USER_ID).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return JSON.parse(localStorage.getItem(MOCK_NOTIFS_KEY) || '[]').filter(n => n.user_id === CURRENT_USER_ID);
  }
}
