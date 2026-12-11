'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Search, RotateCcw, ChevronDown } from 'lucide-react';

export const VEHICLE_DATA = {
  'Maruti Suzuki': [
    'Swift',
    'Brezza',
    'Baleno',
    'Dzire',
    'Ertiga',
    'Grand Vitara',
    'Fronx',
    'Jimny',
    'Wagon R',
    'Alto K10',
    'Celerio',
    'Ignis',
    'XL6',
    'Invicto',
  ],
  'Hyundai': [
    'Creta',
    'Venue',
    'i20',
    'Verna',
    'Exter',
    'Grand i10 Nios',
    'Alcazar',
    'Tucson',
    'Ioniq 5',
    'Aura',
  ],
  'Tata Motors': [
    'Nexon',
    'Punch',
    'Harrier',
    'Safari',
    'Altroz',
    'Tiago',
    'Tigor',
    'Curvv',
  ],
  'Mahindra': [
    'Thar',
    'Scorpio-N',
    'Scorpio Classic',
    'XUV700',
    'XUV3XO',
    'Bolero',
    'Bolero Neo',
    'XUV400 EV',
  ],
  'Toyota': [
    'Fortuner',
    'Innova Crysta',
    'Innova Hycross',
    'Urban Cruiser Hyryder',
    'Glanza',
    'Hilux',
    'Camry',
    'Vellfire',
  ],
  'Kia': [
    'Seltos',
    'Sonet',
    'Carens',
    'EV6',
    'Carnival',
  ],
  'Honda': [
    'City',
    'Elevate',
    'Amaze',
    'WR-V',
    'Jazz',
    'Civic',
  ],
  'Volkswagen': [
    'Virtus',
    'Taigun',
    'Polo',
    'Vento',
    'Tiguan',
  ],
  'Skoda': [
    'Slavia',
    'Kushaq',
    'Kodiaq',
    'Octavia',
    'Superb',
  ],
  'MG Motors': [
    'Hector',
    'Astor',
    'ZS EV',
    'Comet EV',
    'Gloster',
  ],
  'Renault': [
    'Kwid',
    'Triber',
    'Kiger',
    'Duster',
  ],
  'Nissan': [
    'Magnite',
    'Kicks',
  ],
  'Ford': [
    'EcoSport',
    'Endeavour',
    'Figo',
    'Aspire',
  ],
  'BMW': [
    '3 Series',
    '5 Series',
    'X1',
    'X3',
    'X5',
  ],
  'Mercedes-Benz': [
    'C-Class',
    'E-Class',
    'GLA',
    'GLC',
    'GLE',
  ],
  'Audi': [
    'A4',
    'A6',
    'Q3',
    'Q5',
    'Q7',
  ],
};

const DEFAULT_CATEGORY_GROUPS = [
  {
    name: 'Interior Accessories',
    slug: 'interior-accessories',
    subcategories: [
      'Seat Covers',
      'Floor Mats',
      'Steering Covers',
      'Car Organizers',
      'Neck Pillows & Cushions',
      'Sun Shades',
      'Car Perfumes',
    ],
  },
  {
    name: 'Exterior Accessories',
    slug: 'exterior-accessories',
    subcategories: [
      'Car Covers',
      'Door Visors',
      'Mud Flaps',
      'Bumper Protectors',
      'Door Guards',
    ],
  },
  {
    name: 'Car Electronics & Gadgets',
    slug: 'car-electronics-gadgets',
    subcategories: [
      'Mobile Holders',
      'Car Chargers',
      'Dash Cameras',
      'Parking Cameras & Sensors',
      'Music Systems',
    ],
  },
  {
    name: 'Lights & Lighting',
    slug: 'lights-lighting',
    subcategories: [
      'LED Headlights',
      'Fog Lights',
      'DRL Lights',
      'Interior Lights',
    ],
  },
  {
    name: 'Car Care & Cleaning',
    slug: 'car-care-cleaning',
    subcategories: [
      'Polish & Wax',
      'Car Shampoo',
      'Microfiber Cloths',
      'Tyre Care',
      'Dashboard Cleaners',
    ],
  },
  {
    name: 'Safety & Emergency',
    slug: 'safety-emergency',
    subcategories: [
      'Tyre Inflators',
      'Emergency Kits',
      'Wheel Locks',
      'Safety Tools',
    ],
  },
];

export default function HeroVehicleFilter({ categories = [] }) {
  const router = useRouter();

  // Inputs kept as requested by user
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  // Replaced Year with Sub Categories
  const [selectedSubcategory, setSelectedSubcategory] = useState('');

  // Extract category groups and mapping
  const { categoryGroups, subcategorySlugMap } = useMemo(() => {
    const groups = categories && categories.length > 0
      ? categories.filter((c) => c.subcategories && c.subcategories.length > 0)
      : DEFAULT_CATEGORY_GROUPS;

    const slugMap = {};
    groups.forEach((cat) => {
      (cat.subcategories || []).forEach((sub) => {
        const subName = typeof sub === 'string' ? sub : sub?.name;
        if (subName) {
          slugMap[subName.toLowerCase()] = cat.slug;
        }
      });
    });

    return { categoryGroups: groups, subcategorySlugMap: slugMap };
  }, [categories]);

  // Models list dependent on selected brand
  const availableModels = selectedBrand && VEHICLE_DATA[selectedBrand]
    ? VEHICLE_DATA[selectedBrand]
    : [];

  const handleBrandChange = (e) => {
    setSelectedBrand(e.target.value);
    setSelectedModel(''); // Reset model when brand changes
  };

  const handleSearch = (e) => {
    e.preventDefault();

    // Filter strictly by Sub Category as requested:
    // "Model aur Vehicle Brand ke base pe abhi ke liye filter nahi chalana, filter sirf Sub Category ke according hi chalega, lekin woh input field remove nahi karni."
    if (selectedSubcategory) {
      const parentCatSlug = subcategorySlugMap[selectedSubcategory.toLowerCase()];
      if (parentCatSlug) {
        router.push(
          `/products?category=${encodeURIComponent(parentCatSlug)}&subcategory=${encodeURIComponent(
            selectedSubcategory
          )}`
        );
      } else {
        router.push(`/products?subcategory=${encodeURIComponent(selectedSubcategory)}`);
      }
    } else {
      router.push('/products');
    }
  };

  const handleReset = () => {
    setSelectedBrand('');
    setSelectedModel('');
    setSelectedSubcategory('');
  };

  return (
    <div className="w-full max-w-4xl">
      {/* Title & Subtitle Matching Image */}
      <div className="mb-4 sm:mb-6 text-left">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-wide uppercase leading-tight drop-shadow-md">
          SELECT YOUR VEHICLE
        </h1>
        <p className="text-xs sm:text-sm md:text-base font-medium text-slate-200 mt-1.5 sm:mt-2 drop-shadow-sm">
          Over 100,000 Car and Bike Accessories
        </p>
      </div>

      {/* Horizontal Filter Bar (Brand, Model, Sub Categories, Search, Reset) */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 p-1.5 sm:p-2 bg-black/40 sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none rounded-2xl sm:rounded-none"
      >
        {/* 1. Select Vehicle Brand (Kept in UI as requested) */}
        <div className="relative flex-1 min-w-[150px]">
          <select
            value={selectedBrand}
            onChange={handleBrandChange}
            aria-label="Select Vehicle Brand"
            className="w-full bg-white text-slate-800 text-xs sm:text-sm font-semibold py-2.5 sm:py-3 pl-3.5 pr-8 rounded-md border border-[var(--theme-border)] shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-navbar-active)] cursor-pointer appearance-none truncate"
          >
            <option value="">Select Vehicle Brand</option>
            {Object.keys(VEHICLE_DATA).map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* 2. Select Model (Kept in UI as requested) */}
        <div className="relative flex-1 min-w-[140px]">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={!selectedBrand}
            aria-label="Select Model"
            className="w-full bg-white text-slate-800 text-xs sm:text-sm font-semibold py-2.5 sm:py-3 pl-3.5 pr-8 rounded-md border border-[var(--theme-border)] shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-navbar-active)] cursor-pointer appearance-none truncate disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
          >
            <option value="">
              {selectedBrand ? 'Select Model' : 'Select Model'}
            </option>
            {availableModels.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* 3. Sub Categories Dropdown (Replaces Year as requested) */}
        <div className="relative flex-1 min-w-[170px]">
          <select
            value={selectedSubcategory}
            onChange={(e) => setSelectedSubcategory(e.target.value)}
            aria-label="Sub Categories"
            className="w-full bg-white text-slate-800 text-xs sm:text-sm font-semibold py-2.5 sm:py-3 pl-3.5 pr-8 rounded-md border border-[var(--theme-border)] shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-navbar-active)] cursor-pointer appearance-none truncate"
          >
            <option value="">Sub Categories</option>
            {categoryGroups.map((cat) => (
              <optgroup
                key={cat._id || cat.name}
                label={cat.name}
                className="font-bold text-slate-900 bg-slate-100"
              >
                {(cat.subcategories || []).map((sub) => {
                  const subName = typeof sub === 'string' ? sub : sub?.name;
                  if (!subName) return null;
                  return (
                    <option
                      key={subName}
                      value={subName}
                      className="font-medium text-slate-700 bg-white"
                    >
                      {subName}
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* 4. SEARCH Button (Red matching theme active) */}
        <button
          type="submit"
          className="bg-[var(--theme-search-btn-bg)] hover:bg-[var(--theme-search-btn-hover)] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider px-5 py-2.5 sm:py-3 rounded-md flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0"
        >
          <Search className="w-4 h-4" />
          <span>SEARCH</span>
        </button>

        {/* 5. RESET Button (Dark Navy matching theme secondary) */}
        <button
          type="button"
          onClick={handleReset}
          className="bg-[var(--theme-secondary)] hover:bg-[var(--theme-secondary-hover)] text-white font-bold text-xs sm:text-sm uppercase tracking-wider px-4 py-2.5 sm:py-3 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0 border border-slate-700/50"
        >
          RESET
        </button>
      </form>
    </div>
  );
}
