import React, { useState, useEffect } from 'react';
import { useTranslations } from '../i18n/utils';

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
    if (Array.from(params.keys()).length > 0) setShowFilters(true); // Auto-open if filters exist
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

    const newSearch = params.toString() ? `?${params.toString()}` : '';
    if (window.location.search !== newSearch) {
      const newUrl = window.location.pathname + newSearch;
      window.history.replaceState(window.history.state, '', newUrl);
    }
  }, [isInitialized, searchQuery, selectedYears, selectedPlatforms, sortBy, sortOrder, achievementsOnly, multipleTimesOnly]);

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

  // Helper for multi-select arrays
  const toggleArrayItem = (item: string, current: string[], setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    if (item === 'all') setter([]);
    else setter(current.includes(item) ? current.filter(i => i !== item) : [...current, item]);
  };

  if (!isInitialized) return null; // Prevent hydration flash

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 font-sans">
      
      {/* Search & Filter Bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder={`${translate('finished-games.search')}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-3 rounded-xl border transition-colors flex items-center justify-center ${
            showFilters || selectedYears.length > 0 || selectedPlatforms.length > 0 || achievementsOnly || multipleTimesOnly || sortBy !== 'rank'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'
          }`}
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
        </button>
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="mb-10 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl border border-gray-200 dark:border-gray-700 space-y-6">
          
          {/* Sorting & Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{translate('finished-games.sort-by')}</span>
              <div className="flex flex-wrap gap-2">
                <select 
                  value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-lg text-sm px-3 py-2 outline-none"
                >
                  <option value="rank">{translate('finished-games.rank')}</option>
                  <option value="timesFinished">{translate('finished-games.times-finished')}</option>
                </select>
                <select 
                  value={sortOrder} onChange={(e) => setSortOrder(e.target.value as any)}
                  className="bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-lg text-sm px-3 py-2 outline-none"
                >
                  <option value="asc">{`${translate('finished-games.asc')} (↑)`}</option>
                  <option value="desc">{`${translate('finished-games.desc')} (↓)`}</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{translate('finished-games.attributes')}</span>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300 cursor-pointer text-sm font-medium">
                  <input type="checkbox" checked={achievementsOnly} onChange={(e) => setAchievementsOnly(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500 bg-gray-100 border-gray-300" />
                  {`🏆 ${translate('finished-games.completion-only')}`}
                </label>
                <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300 cursor-pointer text-sm font-medium">
                  <input type="checkbox" checked={multipleTimesOnly} onChange={(e) => setMultipleTimesOnly(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500 bg-gray-100 border-gray-300" />
                  {`🔁 ${translate('finished-games.multiple-finishes')}`}
                </label>
              </div>
            </div>
          </div>

          {/* Platforms Filter */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{translate('finished-games.platforms')}</span>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => toggleArrayItem('all', selectedPlatforms, setSelectedPlatforms)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${selectedPlatforms.length === 0 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'}`}>{translate('finished-games.all')}</button>
              {allPlatforms.map(p => (
                <button key={p} onClick={() => toggleArrayItem(p, selectedPlatforms, setSelectedPlatforms)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${selectedPlatforms.includes(p) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'}`}>{p}</button>
              ))}
            </div>
          </div>

          {/* Years Filter */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{translate('finished-games.years')}</span>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => toggleArrayItem('all', selectedYears, setSelectedYears)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${selectedYears.length === 0 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'}`}>{translate('finished-games.all')}</button>
              {allYears.map(y => (
                <button key={y} onClick={() => toggleArrayItem(y.toString(), selectedYears, setSelectedYears)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${selectedYears.includes(y.toString()) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700'}`}>{y}</button>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Render Grouped Games */}
      {groupYears.map(year => (
        <div key={year} className="mb-12">
          
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">{year}</h2>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{groupedByYear[year].length} {translate(`finished-games.${groupedByYear[year].length === 1 ? 'game' : groupedByYear[year].length < 5 ? 'games-2' : 'games-5'}`)}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupedByYear[year].map((game) => {
              const title = lang === 'cs' && game.titleCs ? game.titleCs : game.title;
              const additionalInfo = lang === 'cs' ? game.additionalInfoCs : game.additionalInfo;

              return (
                <div
                  key={`${title} (${game.releaseYear})`}
                  className={`relative flex bg-gray-50 dark:bg-gray-900 rounded-xl overflow-hidden shadow-lg transition-all ${
                    game.hasAllAchievements 
                      ? 'ring-4 ring-outset ring-yellow-400 dark:ring-yellow-500 shadow-yellow-500/20' 
                      : 'border border-gray-200 dark:border-gray-800'
                  }`}
                >
                  {/* Upper-Left Corner: Rank */}
                  <div className="absolute top-2 left-2 z-30 bg-black/90 text-white font-black text-xs px-2.5 py-1 rounded-md shadow-lg border border-white/10">
                    #{game.rank}
                  </div>

                  {/* Upper-Right Corner: Times Finished */}
                  {game.timesFinished > 1 && <div className="absolute top-2 right-2 z-30 bg-black/90 text-gray-200 font-bold text-xs px-2.5 py-1 rounded-md shadow-lg border border-white/10">
                    {game.timesFinished}x
                  </div>
                  }
                  {/* Lower-Left Corner: Fixed Achievement Trophy */}
                  {game.hasAllAchievements && (
                    <div className="absolute bottom-2 left-2 z-30 bg-yellow-400 text-yellow-950 p-2 rounded-full shadow-xl border-2 border-yellow-200 flex items-center justify-center" title="All Achievements Unlocked">
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 003.61-2.96C19.08 10.63 21 8.55 21 6V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
                      </svg>
                    </div>
                  )}

                  {/* Left Side: Cover Art */}
                  <div className="relative w-1/3 min-h-[190px] bg-gray-800 flex-shrink-0">
                    <img src={game.coverUrl} alt={title} crossOrigin='' className="w-full h-full object-cover" />
                  </div>

                  {/* Right Side: Information */}
                  <div className="w-2/3 p-4 flex flex-col">
                    <div className="mb-2">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight pr-8">
                        {title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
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

                    <div className="mt-auto text-xs text-gray-700 dark:text-gray-300 space-y-1">
                      { game.lastPlayedYear != game.firstFinishedYear &&
                        <p><span className="font-semibold">{translate('finished-games.last-played')}</span> {game.lastPlayedYear}</p>
                      }
                      {additionalInfo && additionalInfo.map((info, index) => 
                        <p key={`${title}-${game.releaseYear}-info-${index}`} className="italic text-gray-500 dark:text-gray-400 pt-2 mt-2 border-t border-gray-100 dark:border-gray-800 line-clamp-2">
                          {info}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {sortedGames.length === 0 && (
        <p className="text-center text-gray-500 py-16">
          {translate('finished-games.no-games-found')}
        </p>
      )}

    </div>
  );
}