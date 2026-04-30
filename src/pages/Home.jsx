import { useState, useEffect } from 'react';
import ItemCard from '../components/ItemCard';
import { api } from '../lib/store';
import { Layers } from 'lucide-react';

export default function Home() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      const data = await api.getItems();
      setItems(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = filter === 'all' ? items : items.filter(i => i.category === filter);

  const filters = [
    { id: 'all', label: 'All Items' },
    { id: 'trade', label: 'Trade' },
    { id: 'sell', label: 'Buy' },
    { id: 'share', label: 'Free Share' }
  ];

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 mt-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Discover & Trade</h1>
          <p className="text-zinc-400">Exchange engineering tools, books, and resources with your peers.</p>
        </div>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                filter === f.id 
                  ? 'bg-zinc-100 text-zinc-950 shadow-[0_0_15px_rgba(255,255,255,0.1)]'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl h-[380px] animate-pulse overflow-hidden">
              <div className="w-full aspect-[4/3] bg-zinc-800/50"></div>
              <div className="p-5">
                <div className="w-2/3 h-5 bg-zinc-800/50 rounded mb-4"></div>
                <div className="w-full h-4 bg-zinc-800/50 rounded mb-2"></div>
                <div className="w-4/5 h-4 bg-zinc-800/50 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/30">
          <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-4">
            <Layers className="text-zinc-500" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-zinc-300 mb-2">No items found</h3>
          <p className="text-zinc-500 max-w-md">There are no items matching this category yet. Be the first to post something!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(item => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
