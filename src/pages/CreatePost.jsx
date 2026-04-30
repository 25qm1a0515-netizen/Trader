import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, CURRENT_USER_ID } from '../lib/store';
import { Image, Package, Tag, Phone, ArrowLeft, Loader2, List } from 'lucide-react';
import { Link } from 'react-router-dom';
import ItemCard from '../components/ItemCard';

const PREBUILT_IMAGES = [
  { id: 'drafter', url: '/images/drafter.png', label: 'Drafter' },
  { id: 'lab_apron', url: '/images/lab_apron.png', label: 'Lab Apron' },
  { id: 'books', url: '/images/engineering_books.png', label: 'Books' }
];

export default function CreatePost() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('create'); // 'create' or 'manage'
  
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'trade',
    image_url: PREBUILT_IMAGES[0].url,
    phone_number: ''
  });

  const [myItems, setMyItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    if (activeTab === 'manage') {
      loadMyItems();
    }
  }, [activeTab]);

  const loadMyItems = async () => {
    setLoadingItems(true);
    try {
      const allItems = await api.getItems();
      setMyItems(allItems.filter(i => i.user_id === CURRENT_USER_ID));
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingItems(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      category: 'trade',
      image_url: PREBUILT_IMAGES[0].url,
      phone_number: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (editingId) {
        await api.updateItem(editingId, formData);
      } else {
        await api.createItem({
          ...formData,
          user_id: CURRENT_USER_ID
        });
      }
      resetForm();
      setActiveTab('manage');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.deleteItem(id);
      setMyItems(prev => prev.filter(i => i.id !== id));
    } catch (e) {
      console.error('Failed to delete', e);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      title: item.title,
      description: item.description,
      category: item.category,
      image_url: item.image_url,
      phone_number: item.phone_number || ''
    });
    setActiveTab('create');
  };

  return (
    <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors font-medium">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
        
        <div className="flex bg-zinc-900 rounded-full p-1 border border-zinc-800">
          <button
            onClick={() => { setActiveTab('create'); if(!editingId) resetForm(); }}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === 'create' ? 'bg-zinc-100 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Package size={16} />
            {editingId ? 'Edit Post' : 'New Post'}
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === 'manage' ? 'bg-zinc-100 text-zinc-950 shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <List size={16} />
            My Posts
          </button>
        </div>
      </div>
      
      {activeTab === 'create' ? (
        <div className="max-w-2xl mx-auto bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl shadow-zinc-900/50">
          <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Package className="text-zinc-400" />
            {editingId ? 'Edit Your Item' : 'Post an Item'}
          </h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">Item Title</label>
                <input
                  required
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Mini Drafter, Engineering Mathematics"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">Description</label>
                <textarea
                  required
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe the condition, what you want in return, etc."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5 flex items-center gap-2">
                    <Tag size={16} className="text-zinc-500" />
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-all appearance-none cursor-pointer"
                  >
                    <option value="trade">Trade (Exchange)</option>
                    <option value="sell">Sell</option>
                    <option value="share">Share (Free)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5 flex items-center gap-2">
                    <Phone size={16} className="text-zinc-500" />
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleChange}
                    placeholder="For direct contact"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-3 flex items-center gap-2">
                  <Image size={16} className="text-zinc-500" />
                  Select Image
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {PREBUILT_IMAGES.map((img) => (
                    <div 
                      key={img.id}
                      onClick={() => setFormData(prev => ({ ...prev, image_url: img.url }))}
                      className={`relative cursor-pointer rounded-xl overflow-hidden aspect-video border-2 transition-all ${
                        formData.image_url === img.url 
                          ? 'border-zinc-100 scale-[1.02] shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                          : 'border-transparent opacity-60 hover:opacity-100 hover:scale-[1.01]'
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                        <span className="text-xs font-medium text-white">{img.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 mt-6 border-t border-zinc-800/50 flex gap-3">
              {editingId && (
                <button
                  type="button"
                  onClick={() => { resetForm(); setActiveTab('manage'); }}
                  className="px-6 py-3.5 rounded-xl font-bold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-zinc-100 text-zinc-950 font-bold text-lg py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-white active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] disabled:opacity-50 disabled:active:scale-100"
              >
                {loading ? <Loader2 size={24} className="animate-spin" /> : (editingId ? 'Save Changes' : 'Post Item')}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="animate-in fade-in duration-300">
          <h2 className="text-2xl font-bold text-white mb-6">Manage Your Posts</h2>
          {loadingItems ? (
            <div className="flex justify-center py-20">
              <Loader2 size={32} className="animate-spin text-zinc-500" />
            </div>
          ) : myItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/30">
              <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                <Package className="text-zinc-500" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-zinc-300 mb-2">No active posts</h3>
              <p className="text-zinc-500 max-w-md mb-6">You haven't posted any items for trade or sale yet.</p>
              <button 
                onClick={() => setActiveTab('create')}
                className="bg-zinc-100 text-zinc-950 px-6 py-2.5 rounded-full font-semibold hover:bg-white transition-colors"
              >
                Create Your First Post
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myItems.map(item => (
                <ItemCard 
                  key={item.id} 
                  item={item} 
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
