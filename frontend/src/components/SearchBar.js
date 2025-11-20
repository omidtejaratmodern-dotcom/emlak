import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';

const SearchBar = ({ showTabs = true }) => {
  const navigate = useNavigate();
  const [listingType, setListingType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (listingType !== 'all') params.append('listing_type', listingType);
    if (searchQuery) params.append('search', searchQuery);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="w-full">
      {showTabs && (
        <div className="mb-4">
          <div className="inline-flex gap-2 bg-white/10 backdrop-blur-sm border border-white/20 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setListingType('all')}
              className={`px-4 py-2 rounded-md transition-colors ${
                listingType === 'all' ? 'bg-[#FF6B6B] text-white' : 'text-white hover:bg-white/10'
              }`}
            >
              همه
            </button>
            <button
              type="button"
              onClick={() => setListingType('sale')}
              className={`px-4 py-2 rounded-md transition-colors ${
                listingType === 'sale' ? 'bg-[#FF6B6B] text-white' : 'text-white hover:bg-white/10'
              }`}
            >
              برای فروش
            </button>
            <button
              type="button"
              onClick={() => setListingType('rent')}
              className={`px-4 py-2 rounded-md transition-colors ${
                listingType === 'rent' ? 'bg-[#FF6B6B] text-white' : 'text-white hover:bg-white/10'
              }`}
            >
              برای اجاره
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="جستجو بر اساس آدرس، استان، شهر، نام ملک..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 h-12 text-base bg-white"
          />
        </div>
        <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#ff5252] h-12 px-8">
          <Search className="w-5 h-5 ml-2" />
          جستجو
        </Button>
      </form>
    </div>
  );
};

export default SearchBar;
