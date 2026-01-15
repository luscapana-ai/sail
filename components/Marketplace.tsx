import React, { useState } from 'react';
import { Search, Globe, Tag, ExternalLink, Plus, X, Image as ImageIcon, DollarSign, ShoppingCart, Info, ShieldCheck, Lock } from 'lucide-react';
import { searchMarketInfo } from '../services/geminiService';
import { SearchGroundingResult, MarketplaceItem } from '../types';

const Marketplace: React.FC = () => {
  const [query, setQuery] = useState('');
  const [researchData, setResearchData] = useState<{ text: string; sources: SearchGroundingResult[] } | null>(null);
  const [loading, setLoading] = useState(false);
  
  // State for listings
  const [listings, setListings] = useState<MarketplaceItem[]>([
    { id: 1, title: '2018 Beneteau Oceanis 41.1', price: '$220,000', image: 'https://picsum.photos/400/300?random=1', category: 'Boats' },
    { id: 2, title: 'Harken Winch Handle 10in', price: '$85', image: 'https://picsum.photos/400/300?random=2', category: 'Gear' },
    { id: 3, title: 'Gill Offshore Jacket (L)', price: '$250', image: 'https://picsum.photos/400/300?random=3', category: 'Clothing' },
    { id: 4, title: 'Garmin GPSMAP 86sci', price: '$449', image: 'https://picsum.photos/400/300?random=4', category: 'Electronics' },
  ]);

  // Sell Item Form State
  const [isSelling, setIsSelling] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', price: '', category: '' });

  // Escrow / Checkout State
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [showEscrowModal, setShowEscrowModal] = useState(false);

  const handleResearch = async (presetQuery?: string) => {
    const q = presetQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    setResearchData(null);
    const result = await searchMarketInfo(q);
    setResearchData(result);
    setLoading(false);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title || !newItem.price) return;

    const item: MarketplaceItem = {
      id: Date.now(),
      title: newItem.title,
      price: newItem.price.startsWith('$') ? newItem.price : `$${newItem.price}`,
      image: `https://picsum.photos/400/300?random=${Date.now()}`, // Random image for demo
      category: newItem.category || 'General',
      description: 'User listed item'
    };

    setListings([item, ...listings]);
    setNewItem({ title: '', price: '', category: '' });
    setIsSelling(false);
  };

  const parsePrice = (priceStr: string) => {
    const clean = priceStr.replace(/[^0-9.]/g, '');
    const val = parseFloat(clean);
    return isNaN(val) ? 0 : val;
  };

  const initiateBuy = (item: MarketplaceItem) => {
    setSelectedItem(item);
    setShowEscrowModal(true);
  };

  const confirmEscrowPayment = () => {
    if (!selectedItem) return;
    alert(`Payment of $${(parsePrice(selectedItem.price) + 1).toFixed(2)} secured in Escrow. \n\nFunds will be held until you confirm receipt of the item.`);
    setShowEscrowModal(false);
    setSelectedItem(null);
  };

  const sellerFeePercent = 0.05;
  const currentPriceVal = parsePrice(newItem.price);
  const sellerFeeAmount = currentPriceVal * sellerFeePercent;
  const sellerNet = currentPriceVal - sellerFeeAmount;

  return (
    <div className="p-6 h-full overflow-y-auto relative">
      {/* Escrow Checkout Modal */}
      {showEscrowModal && selectedItem && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
            <div className="bg-slate-900 p-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-2 font-bold text-lg">
                <ShieldCheck className="text-green-400" />
                Secure Escrow Checkout
              </div>
              <button onClick={() => setShowEscrowModal(false)} className="hover:bg-slate-700 p-1 rounded transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-start gap-4 pb-6 border-b border-slate-100">
                <img src={selectedItem.image} alt="Thumbnail" className="w-20 h-20 object-cover rounded-lg border border-slate-200" />
                <div>
                  <h4 className="font-bold text-slate-800 text-lg leading-tight">{selectedItem.title}</h4>
                  <span className="text-slate-500 text-sm">{selectedItem.category}</span>
                </div>
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex justify-between text-slate-600">
                  <span>Item Price</span>
                  <span className="font-medium text-slate-900">${parsePrice(selectedItem.price).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center bg-blue-50 p-2 rounded -mx-2 border border-blue-100">
                    <span className="flex items-center gap-1.5 text-blue-800 font-medium text-sm">
                        <Tag size={14} className="text-blue-600" /> 
                        Buyer Protection Fee
                    </span>
                    <span className="font-bold text-blue-700">$1.00</span>
                </div>
                <div className="h-px bg-slate-200 my-2"></div>
                <div className="flex justify-between font-bold text-lg text-slate-900">
                  <span>Total Due</span>
                  <span>${(parsePrice(selectedItem.price) + 1).toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm text-slate-600 bg-blue-50 p-3 rounded-lg border border-blue-100">
                <Lock size={32} className="text-blue-500 mt-0.5 flex-shrink-0" />
                <p>
                  <strong>How Escrow Works:</strong> Your payment is held securely by SailMate. The seller is only paid after you confirm you have received the item as described.
                </p>
              </div>

              <button 
                onClick={confirmEscrowPayment}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-200 transition-all transform active:scale-95 flex items-center justify-center gap-2"
              >
                <ShieldCheck size={20} />
                Pay Securely into Escrow
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <Globe className="text-blue-500" />
            Marketplace Intelligence
          </h2>
          <p className="text-slate-600 mt-1">Real-time market data powered by Google Search Grounding</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Listings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
             <h3 className="text-lg font-semibold text-slate-700">Featured Listings</h3>
             <button 
                onClick={() => setIsSelling(!isSelling)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
             >
                {isSelling ? <X size={16} /> : <Plus size={16} />}
                {isSelling ? 'Cancel' : 'Sell Item'}
             </button>
          </div>

          {/* Add Item Form */}
          {isSelling && (
            <div className="bg-slate-50 border border-blue-200 rounded-xl p-6 animate-fade-in shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
                <h4 className="font-bold text-xl text-slate-800 mb-4">List Your Item</h4>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                    <Info className="text-blue-600 mt-0.5 flex-shrink-0" size={20} />
                    <div>
                        <h5 className="text-sm font-bold text-blue-900">Platform Fee Information</h5>
                        <p className="text-sm text-blue-800 mt-1">
                            To maintain our secure marketplace, a <span className="font-bold bg-blue-100 px-1 rounded border border-blue-200">5% fee</span> is deducted from your sale.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleAddItem} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Title</label>
                            <input 
                                type="text"
                                value={newItem.title}
                                onChange={(e) => setNewItem({...newItem, title: e.target.value})}
                                placeholder="e.g. 2022 Laser Radial"
                                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Price ($)</label>
                            <div className="relative">
                                <DollarSign size={16} className="absolute left-3 top-3 text-slate-400" />
                                <input 
                                    type="text"
                                    value={newItem.price}
                                    onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                                    placeholder="2500"
                                    className="w-full pl-9 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                     <div>
                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Category</label>
                         <select 
                            value={newItem.category}
                            onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                         >
                            <option value="">Select Category</option>
                            <option value="Boats">Boats</option>
                            <option value="Sails">Sails</option>
                            <option value="Hardware">Hardware</option>
                            <option value="Clothing">Clothing</option>
                            <option value="Electronics">Electronics</option>
                         </select>
                    </div>

                    {currentPriceVal > 0 && (
                        <div className="mt-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center text-sm mb-2 text-slate-500">
                                <span>Sale Price:</span>
                                <span>${currentPriceVal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm mb-3 text-red-600 font-medium">
                                <span>Less 5% Fee:</span>
                                <span>-${sellerFeeAmount.toFixed(2)}</span>
                            </div>
                            <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                                <span className="font-bold text-slate-700">Estimated Payout:</span>
                                <span className="font-bold text-green-600 text-xl">${sellerNet.toFixed(2)}</span>
                            </div>
                        </div>
                    )}

                    <button 
                        type="submit"
                        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold transition-colors shadow-md mt-2"
                    >
                        List Item Now
                    </button>
                </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {listings.map((item) => (
              <div key={item.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                <div className="relative h-48 bg-slate-100">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    {item.category && (
                        <span className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs backdrop-blur-sm">
                            {item.category}
                        </span>
                    )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-800 line-clamp-1 pr-2">{item.title}</h4>
                    <div className="flex flex-col items-end">
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-lg font-bold whitespace-nowrap shadow-sm border border-green-200">{item.price}</span>
                        <span className="text-[10px] uppercase font-bold text-slate-400 mt-1 tracking-wide">+ $1.00 Fee</span>
                    </div>
                  </div>
                  
                  <div className="mt-auto space-y-2 pt-3">
                    <button 
                        onClick={() => initiateBuy(item)}
                        className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                        <ShieldCheck size={18} />
                        <span>Buy with Escrow</span>
                        <span className="bg-green-700 px-1.5 py-0.5 rounded text-xs opacity-90 border border-green-500 ml-1">+$1.00 Fee</span>
                    </button>
                    <button 
                        onClick={() => {
                            setQuery(`Price of ${item.title} used condition`);
                            handleResearch(`Price history and reviews for ${item.title}`);
                        }}
                        className="w-full py-2 border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 text-sm font-medium flex items-center justify-center gap-2"
                    >
                        <Search size={14} />
                        Research Price
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Research Panel */}
        <div className="bg-slate-800 text-slate-100 rounded-2xl p-6 h-fit sticky top-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Tag className="text-blue-400" />
            Market Research
          </h3>
          <div className="mb-4">
            <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Analyze Product/Boat</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Laser sailboat used price"
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-400 focus:outline-none"
              />
              <button 
                onClick={() => handleResearch()}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg disabled:opacity-50"
              >
                {loading ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <Search size={18} />}
              </button>
            </div>
          </div>

          {loading && (
             <div className="animate-pulse space-y-3 mt-6">
                <div className="h-2 bg-slate-600 rounded w-3/4"></div>
                <div className="h-2 bg-slate-600 rounded w-full"></div>
                <div className="h-2 bg-slate-600 rounded w-5/6"></div>
             </div>
          )}

          {researchData && !loading && (
            <div className="mt-6 animate-fade-in">
              <div className="prose prose-invert prose-sm max-w-none">
                <p className="text-slate-300 leading-relaxed">{researchData.text}</p>
              </div>
              
              {researchData.sources.length > 0 && (
                <div className="mt-6 border-t border-slate-700 pt-4">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">Sources</h4>
                  <ul className="space-y-2">
                    {researchData.sources.map((source, idx) => (
                      <li key={idx}>
                        <a 
                          href={source.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-start gap-2 text-xs text-blue-300 hover:text-blue-200 transition-colors truncate"
                        >
                          <ExternalLink size={12} className="mt-0.5 flex-shrink-0" />
                          <span className="truncate">{source.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;