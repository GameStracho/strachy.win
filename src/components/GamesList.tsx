import React, { useState, useEffect, useRef } from 'react';
import { useTranslations } from '../i18n/utils';
import Select from './Select';
import Checkbox from './Checkbox';
import MultiSelect from './MultiSelect';


type Game = {
  title: string;
  titleCs?: string;
  releaseYear: number;
  developer: string;
  platforms: string[];
  coverUrl: string;
  firstFinishedYear: number;
  lastPlayedYear: number;
  rank: number;
  hasAllAchievements: boolean;
  timesFinished: number;
  additionalInfo?: string[];
  additionalInfoCs?: string[];
};

// Helper for colored platform badges
const getPlatformStyles = (platform: string) => {
  const p = platform.toLowerCase();
  if (p.includes('xbox')) return 'bg-green-600 text-white border-green-700';
  if (p.includes('ps ') || p.includes('playstation') || p.includes('vita')) return 'bg-blue-600 text-white border-blue-700';
  if (p.includes('steam')) return 'bg-gray-700 text-white border-gray-800';
  if (p.includes('nintendo') || p.includes('switch')) return 'bg-red-600 text-white border-red-700';
  if (p.includes('epic games')) return 'bg-black text-white border-gray-900'
  if (p.includes('gog')) return 'bg-purple-800 text-white border-purple-900'
  if (p.includes('origin')) return 'bg-orange-600 text-white border-orange-700'
  if (p.includes('uplay') || p.includes('ubisoft')) return 'text-blue-600 border-blue-600'
  return 'bg-white text-black border-black'; // Default
};

// Removes accents/diacritics and strips punctuation (hyphens, dots, commas, spaces, etc.)
const normalizeText = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Strips accents (e.g., 'á' -> 'a', 'č' -> 'c')
    .replace(/[^a-zA-Z0-9]/g, '')     // Strips punctuation ('.', ',', '-', spaces, etc.)
    .toLowerCase();

export default function GamesList({ games, lang }: { games: Game[], lang: string }) {
  const translate = useTranslations(lang as 'en' | 'cs');

  const [isInitialized, setIsInitialized] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // State for Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYears, setSelectedYears] = useState<string[]>([]); // empty = all
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]); // empty = all
  const [sortBy, setSortBy] = useState<'rank' | 'timesFinished'>('rank');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [achievementsOnly, setAchievementsOnly] = useState(false);
  const [multipleTimesOnly, setMultipleTimesOnly] = useState(false);

  // Extract unique filters from data
  const allYears = Array.from(new Set(games.map(g => g.firstFinishedYear))).sort((a, b) => b - a);
  const allPlatforms = Array.from(new Set(games.flatMap(g => g.platforms))).sort();

  // --- URL SYNC LOGIC --- //
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('q')) setSearchQuery(params.get('q')!);
    if (params.has('years')) setSelectedYears(params.get('years')!.split(','));
    if (params.has('platforms')) setSelectedPlatforms(params.get('platforms')!.split(','));
    if (params.has('sort')) setSortBy(params.get('sort') as 'rank' | 'timesFinished');
    if (params.has('order')) setSortOrder(params.get('order') as 'asc' | 'desc');
    if (params.has('achievements')) setAchievementsOnly(params.get('achievements') === 'true');
    if (params.has('multiple')) setMultipleTimesOnly(params.get('multiple') === 'true');
    if (params.has('filter')) setShowFilters(params.get('filter') === 'true');
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setSearchQuery(params.get('q') || '');
      setSelectedYears(params.has('years') ? params.get('years')!.split(',') : []);
      setSelectedPlatforms(params.has('platforms') ? params.get('platforms')!.split(',') : []);
      setSortBy((params.get('sort') as 'rank' | 'timesFinished') || 'rank');
      setSortOrder((params.get('order') as 'asc' | 'desc') || 'asc');
      setAchievementsOnly(params.get('achievements') === 'true');
      setMultipleTimesOnly(params.get('multiple') === 'true');
      setShowFilters(params.has('filter') ? params.get('filter') === 'true' : false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (selectedYears.length > 0) params.set('years', selectedYears.join(','));
    if (selectedPlatforms.length > 0) params.set('platforms', selectedPlatforms.join(','));
    if (sortBy !== 'rank') params.set('sort', sortBy);
    if (sortOrder !== 'asc') params.set('order', sortOrder);
    if (achievementsOnly) params.set('achievements', 'true');
    if (multipleTimesOnly) params.set('multiple', 'true');
    if (showFilters) params.set('filter', 'true');

    const newSearch = params.toString() ? `?${params.toString()}` : '';
    if (window.location.search !== newSearch) {
      const newUrl = window.location.pathname + newSearch;
      window.history.replaceState(window.history.state, '', newUrl);
    }
  }, [isInitialized, searchQuery, selectedYears, selectedPlatforms, sortBy, sortOrder, achievementsOnly, multipleTimesOnly, showFilters]);

  // --- FILTERING & SORTING LOGIC --- //
  const filteredGames = games.filter(game => {
      if (searchQuery) {
        const normalizedQuery = normalizeText(searchQuery);
        const normalizedTitle = normalizeText(lang === 'cs' && game.titleCs ? game.titleCs : game.title);
        const normalizedDev = normalizeText(game.developer);
        
        // Matches title or developer, ignoring accents, dashes, dots, and spaces
        if (!normalizedTitle.includes(normalizedQuery) && !normalizedDev.includes(normalizedQuery)) return false;
    }
  
    if (selectedYears.length > 0 && !selectedYears.includes(game.firstFinishedYear.toString())) return false;
    if (selectedPlatforms.length > 0 && !game.platforms.some(p => selectedPlatforms.includes(p))) return false;
    if (achievementsOnly && !game.hasAllAchievements) return false;
    if (multipleTimesOnly && game.timesFinished < 2) return false;
    
    return true;
  });

  const sortedGames = [...filteredGames].sort((a, b) => {
    if (sortBy === 'rank') return sortOrder === 'asc' ? a.rank - b.rank : b.rank - a.rank;
    return sortOrder === 'asc' ? a.timesFinished - b.timesFinished : b.timesFinished - a.timesFinished;
  });

  const groupedByYear = sortedGames.reduce((acc, game) => {
    const year = game.firstFinishedYear;
    if (!acc[year]) acc[year] = [];
    acc[year].push(game);
    return acc;
  }, {} as Record<number, Game[]>);

  const groupYears = Object.keys(groupedByYear).map(Number).sort((a, b) => sortOrder === 'asc' || sortBy == 'timesFinished' ? a - b : b - a);

  if (!isInitialized) return null; // Prevent hydration flash

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 font-sans">
      
      {/* Search & Filter Bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="group relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-brand-text-ternary group-hover:text-brand-text-accent-hover group-focus-within:text-brand-text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            name="search"
            placeholder={`${translate('finished-games.search')}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="no-hover-scale w-full pl-10 pr-4 py-3 text-brand-text-primary bg-brand-bg-secondary hover:bg-brand-bg-ternary border border-brand-border-primary rounded-xl focus:ring-2 focus:ring-brand-border-accent outline-none"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-3 rounded-xl border transition-colors flex items-center justify-center ${
            showFilters || selectedYears.length > 0 || selectedPlatforms.length > 0 || achievementsOnly || multipleTimesOnly || sortBy !== 'rank'
              ? 'bg-brand-bg-accent hover:bg-brand-bg-accent-hover text-brand-text-primary border-brand-border-accent hover:border-brand-border-accent-hover'
              : 'bg-brand-bg-secondary hover:bg-brand-bg-ternary border-brand-border-primary text-brand-text-secondary hover:text-brand-text-accent-hover'
          }`}
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
        </button>
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="relative mb-10">
          {/* Upward-pointing triangle pointing at the filter button */}
          <div className="absolute right-[15px] -top-[11px] w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[11px] border-b-brand-border-primary" />
          <div className="absolute right-[16px] -top-[9px] w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-b-[10px] border-b-brand-bg-secondary z-10" />
          <div className="bg-brand-bg-secondary p-6 rounded-xl border border-brand-border-primary space-y-6">
            
            {/* Sorting & Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">{translate('finished-games.sort-by')}</span>
                <div className="flex flex-wrap gap-2">
                  <Select
                    value={sortBy}
                    onChange={(value) => setSortBy(value as 'rank' | 'timesFinished')}
                    options={[
                      { value: 'rank', label: translate('finished-games.rank') },
                      { value: 'timesFinished', label: translate('finished-games.times-finished') },
                    ]}
                  />
                  <Select
                    value={sortOrder}
                    onChange={(value) => setSortOrder(value as 'asc' | 'desc')}
                    options={[
                      { value: 'asc', label: `${translate('finished-games.asc')} (↑)` },
                      { value: 'desc', label: `${translate('finished-games.desc')} (↓)` },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">{translate('finished-games.attributes')}</span>
                <div className="flex flex-col gap-2">
                  <Checkbox
                    checked={achievementsOnly}
                    onChange={setAchievementsOnly}
                    label={`🏆 ${translate('finished-games.completion-only')}`}
                  />
                  <Checkbox
                    checked={multipleTimesOnly}
                    onChange={setMultipleTimesOnly}
                    label={`🔁 ${translate('finished-games.multiple-finishes')}`}
                  />
                </div>
              </div>
            </div>

            {/* Platforms Filter */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">{translate('finished-games.platforms')}</span>
              <MultiSelect
                options={allPlatforms}
                selectedValues={selectedPlatforms}
                onChange={setSelectedPlatforms}
                allLabel={translate('finished-games.all')}
              />
            </div>

            {/* Years Filter */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">{translate('finished-games.years')}</span>
              <MultiSelect
                options={allYears.map(year => year.toString())}
                selectedValues={selectedYears}
                onChange={setSelectedYears}
                allLabel={translate('finished-games.all')}
              />
            </div>

          </div>
        </div>
      )}

      {/* Render Grouped Games */}
      {groupYears.map(year => (
        <div key={year} className="mb-12">
          
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-2xl font-black text-brand-text-primary">{year}</h2>
            <div className="flex-1 h-px bg-brand-bg-ternary"></div>
            <span className="text-xs font-bold text-brand-text-ternary uppercase tracking-widest">{groupedByYear[year].length} {translate(`finished-games.${groupedByYear[year].length === 1 ? 'game' : groupedByYear[year].length < 5 ? 'games-2' : 'games-5'}`)}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupedByYear[year].map((game) => {
              const title = lang === 'cs' && game.titleCs ? game.titleCs : game.title;
              const additionalInfo = lang === 'cs' ? game.additionalInfoCs : game.additionalInfo;

              return (
                <div
                  key={`${title} (${game.releaseYear})`}
                  className="relative"
                >
                  {/* Diagonal shine line border — sweeps from top-right to bottom-left */}
                  {game.hasAllAchievements && (
                    <div
                      className="pointer-events-none absolute overflow-hidden rounded-xl z-40"
                      style={{
                        inset: '-4px',
                        padding: '4px',
                        mask: 'radial-gradient(circle 20px at 28px calc(100% - 28px), transparent 0, transparent 20px, #fff 20.5px) content-box, linear-gradient(#fff 0 0)',
                        WebkitMask: 'radial-gradient(circle 20px at 28px calc(100% - 28px), transparent 0, transparent 20px, #fff 20.5px) content-box, linear-gradient(#fff 0 0)',
                        WebkitMaskComposite: 'destination-out',
                        maskComposite: 'exclude',
                      } as React.CSSProperties}
                      aria-hidden="true"
                    >
                      <div
                        className="animate-shine-sweep absolute"
                        style={{
                          width: '300%',
                          height: '300%',
                          top: '-100%',
                          left: '-100%',
                          background: 'linear-gradient(45deg, transparent calc(50% - 140px), rgba(254, 240, 138, 0.2) calc(50% - 88px), rgba(253, 224, 71, 0.8) calc(50% - 32px), rgba(254, 240, 138, 0.8) calc(50% - 8px), rgba(254, 240, 138, 0.8) calc(50% + 8px), rgba(253, 224, 71, 0.8) calc(50% + 32px), rgba(254, 240, 138, 0.2) calc(50% + 88px), transparent calc(50% + 140px))',
                        } as React.CSSProperties}
                      />
                    </div>
                  )}

                  <div
                    className={`relative flex bg-brand-bg-secondary rounded-xl overflow-hidden shadow-lg transition-all ${
                      game.hasAllAchievements 
                        ? 'ring-4 ring-outset ring-yellow-400 shadow-yellow-400/20' 
                        : 'border border-brand-border-primary'
                    }`}
                  >

                    {/* Upper-Left Corner: Rank */}
                    <div className="absolute top-2 left-2 z-30 bg-black/70 text-white font-black text-xs px-2.5 py-1 rounded-md shadow-lg border border-gray-900/10">
                      #{game.rank}
                    </div>

                    {/* Upper-Right Corner: Times Finished */}
                    {game.timesFinished > 1 && <div className="absolute top-2 right-2 z-30 bg-brand-bg-ternary text-brand-text-primary font-bold text-xs px-2.5 py-1 rounded-md shadow-lg border border-gray-900/10">
                      {game.timesFinished}x
                    </div>
                    }
                    {/* Lower-Left Corner: Fixed Achievement Trophy */}
                    {game.hasAllAchievements && (
                      <div className="absolute bottom-2 left-2 z-30 bg-yellow-400 text-yellow-950 p-2 rounded-full shadow-xl border-2 border-yellow-300 flex items-center justify-center" title="All Achievements Unlocked">
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                          <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 003.61-2.96C19.08 10.63 21 8.55 21 6V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
                        </svg>
                      </div>
                    )}

                    {/* Left Side: Cover Art */}
                    <div className="relative w-1/3 min-h-[190px] bg-brand-bg-ternary flex-shrink-0">
                      <img src={game.coverUrl} alt={title} crossOrigin='' className="w-full h-full object-cover" />
                    </div>

                    {/* Right Side: Information */}
                    <div className="w-2/3 p-4 flex flex-col">
                      <div className="mb-2">
                        <h3 className="text-lg font-bold text-brand-text-primary leading-tight pr-8">
                          {title}
                        </h3>
                        <p className="text-xs text-brand-text-ternary mt-1">
                          {game.developer} • {game.releaseYear}
                        </p>
                      </div>

                      {/* Dynamic Platform Badges */}
                      <div className="flex flex-wrap gap-1 mb-4">
                        {game.platforms.map(platform => (
                          <span key={platform} className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${getPlatformStyles(platform)}`}>
                            {platform}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto text-xs text-brand-text-secondary space-y-1">
                        { game.lastPlayedYear != game.firstFinishedYear &&
                          <p><span className="font-semibold">{translate('finished-games.last-played')}</span> {game.lastPlayedYear}</p>
                        }
                        {additionalInfo && additionalInfo.map((info, index) => 
                          <p key={`${title}-${game.releaseYear}-info-${index}`} className="italic text-brand-text-secondary pt-2 mt-2 border-t border-brand-border-primary line-clamp-2">
                            {info}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {sortedGames.length === 0 && (
        <p className="text-center text-brand-text-ternary py-16">
          {translate('finished-games.no-games-found')}
        </p>
      )}

    </div>
  );
}