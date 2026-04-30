import { Link } from 'react-router-dom';
import { Bell, PlusCircle, Hammer } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../lib/store';

export default function Navbar() {
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    loadNotifs();
    const interval = setInterval(loadNotifs, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifs = async () => {
    try {
      const data = await api.getNotifications();
      setNotifs(data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-zinc-100 hover:text-white transition-colors">
          <div className="bg-zinc-100 p-1.5 rounded-lg text-zinc-950">
            <Hammer size={20} strokeWidth={2.5} />
          </div>
          CampusTrade
        </Link>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <button 
              onClick={() => setShowNotifs(!showNotifs)}
              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/50 rounded-full transition-all relative"
            >
              <Bell size={20} />
              {notifs.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-zinc-950"></span>
              )}
            </button>
            
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 bg-zinc-900/95 backdrop-blur-md border border-zinc-800 rounded-2xl shadow-xl shadow-black/50 overflow-hidden py-2">
                <div className="px-4 py-3 border-b border-zinc-800/50">
                  <h3 className="font-semibold text-zinc-100 text-sm">Notifications</h3>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifs.length === 0 ? (
                    <p className="p-6 text-center text-zinc-500 text-sm">No new notifications</p>
                  ) : (
                    notifs.map(n => (
                      <div key={n.id} className="p-4 hover:bg-zinc-800/50 transition-colors border-b border-zinc-800/30 last:border-0 group cursor-pointer">
                        <p className="text-sm text-zinc-300 group-hover:text-zinc-100 transition-colors">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          <Link 
            to="/post" 
            className="flex items-center gap-2 bg-zinc-100 text-zinc-950 px-4 py-2 rounded-full font-medium text-sm hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:shadow-[0_0_25px_rgba(255,255,255,0.15)]"
          >
            <PlusCircle size={18} />
            Post Item
          </Link>
        </div>
      </div>
    </nav>
  );
}
