import { Phone, Clock, Send, Edit, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { api, CURRENT_USER_ID } from '../lib/store';

export default function ItemCard({ item, onDelete, onEdit }) {
  const [traded, setTraded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [message, setMessage] = useState('');

  const isOwner = item.user_id === CURRENT_USER_ID;

  const handleTrade = async () => {
    if (!message.trim()) return;
    try {
      setLoading(true);
      await api.sendTradeNotification(item.id, item.user_id, message);
      setTraded(true);
      setShowCompose(false);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'sell': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'share': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'trade': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
    }
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="group relative bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-zinc-900/50 flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-800">
        <img 
          src={item.image_url} 
          alt={item.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border backdrop-blur-md ${getCategoryColor(item.category)}`}>
            {item.category.toUpperCase()}
          </span>
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3 className="font-bold text-lg text-zinc-100 line-clamp-1 group-hover:text-white transition-colors">{item.title}</h3>
        </div>
        
        <p className="text-zinc-400 text-sm line-clamp-2 mb-4 flex-1">
          {item.description}
        </p>
        
        <div className="flex flex-col gap-3 mt-auto">
          {item.phone_number && (
            <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-800/50 w-fit px-2.5 py-1 rounded-md">
              <Phone size={12} className="text-zinc-500" />
              <span>{item.phone_number}</span>
            </div>
          )}
          
          <div className="flex items-center justify-between pt-4 border-t border-zinc-800/50 mt-1">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
              <Clock size={14} />
              <span>{timeAgo(item.created_at)}</span>
            </div>
            
            {isOwner ? (
              <div className="flex gap-2">
                {onEdit && (
                  <button 
                    onClick={() => onEdit(item)} 
                    className="p-1.5 bg-zinc-800 text-zinc-400 hover:text-white rounded-full transition-colors"
                    title="Edit Item"
                  >
                    <Edit size={16} />
                  </button>
                )}
                {onDelete && (
                  <button 
                    onClick={() => onDelete(item.id)} 
                    className="p-1.5 bg-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors"
                    title="Delete Item"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ) : (
              <button 
                onClick={() => traded ? null : setShowCompose(true)}
                disabled={traded}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  traded 
                    ? 'bg-zinc-800 text-zinc-400 border border-zinc-700 cursor-not-allowed'
                    : 'bg-white text-zinc-950 hover:bg-zinc-200 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                }`}
              >
                <Send size={14} className={traded ? 'opacity-50' : ''} />
                {traded ? 'Requested' : (item.category === 'sell' ? 'Buy Now' : item.category === 'share' ? 'Claim' : 'Offer Trade')}
              </button>
            )}
          </div>
        </div>
      </div>

      {showCompose && !isOwner && (
        <div className="absolute inset-x-0 bottom-0 p-4 bg-zinc-900/95 backdrop-blur-xl border-t border-zinc-700 animate-in slide-in-from-bottom-2 z-10 rounded-b-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-zinc-200">Send a message</span>
            <button onClick={() => setShowCompose(false)} className="text-zinc-400 hover:text-white"><X size={18}/></button>
          </div>
          <textarea
            autoFocus
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="E.g. Hi, I can trade my apron for this. Meet at library?"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 resize-none mb-3"
            rows={3}
          />
          <button
            onClick={handleTrade}
            disabled={loading || !message.trim()}
            className="w-full flex items-center justify-center gap-2 bg-white text-zinc-950 font-bold py-2.5 rounded-lg text-sm hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Sending...' : 'Send Request'}
          </button>
        </div>
      )}
    </div>
  );
}
