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
        <Tabs value={listingType} onValueChange={setListingType} className="mb-4">
          <TabsList className="bg-white/10 backdrop-blur-sm border border-white/20">
            <TabsTrigger value="all" className="data-[state=active]:bg-[#FF6B6B] data-[state=active]:text-white">
              همه
            </TabsTrigger>
            <TabsTrigger value="sale" className="data-[state=active]:bg-[#FF6B6B] data-[state=active]:text-white">
              برای فروش
            </TabsTrigger>
            <TabsTrigger value="rent" className="data-[state=active]:bg-[#FF6B6B] data-[state=active]:text-white">
              برای اجاره
            </TabsTrigger>
          </TabsList>
        </Tabs>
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
