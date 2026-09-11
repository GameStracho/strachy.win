import React, { useState } from 'react';

type Game = {
  title: string;
  releaseDate: string;
  developer: string;
  coverUrl: string;
  yearFirstFinished: number;
  lastPlayedYear: number;
  rank: number;
  hasAllAchievements: boolean;
  timesFinished: number;
  additionalInfo?: string;
};

export default function GamesList({ games, lang }: { games: Game[], lang: string }) {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedYear, setSelectedYear] = useState<string>('all');

  // Extract unique years for filtering
  const years = Array.from(new Set(games.map(g => g.yearFirstFinished))).sort((a, b) => b - a);

  // 1. Filter by year if selected
  const filteredGames = selectedYear === 'all' 
    ? games 
    : games.filter(g => g.yearFirstFinished.toString() === selectedYear);

  // 2. Sort by rank (Normal = 1, 2, 3... | Reversed = ...3, 2, 1)
  const sortedGames = [...filteredGames].sort((a, b) => {
    return sortOrder === 'asc' ? a.rank - b.rank : b.rank - a.rank;
  });

  // 3. Group games by year for the separators
  const groupedByYear = sortedGames.reduce((acc, game) => {
    const year = game.yearFirstFinished;
    if (!acc[year]) acc[year] = [];
    acc[year].push(game);
    return acc;
  }, {} as Record<number, Game[]>);

  // Get sorted years keys depending on sort order
  const groupYears = Object.keys(groupedByYear).map(Number).sort((a, b) => 
    sortOrder === 'asc' ? b - a : a - b
  );

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 font-sans">
      
      {/* Controls Bar: Year Filter & Sort Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-10 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-800">
        
        {/* Year Filter Buttons */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mr-2">
            {lang === 'cs' ? 'Rok:' : 'Year:'}
          </span>
          <button
            onClick={() => setSelectedYear('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedYear === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
            }`}
          >
            {lang === 'cs' ? 'Vše' : 'All'}
          </button>
          {years.map(year => (
            <button
              key={year}
              onClick={() => setSelectedYear(year.toString())}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedYear === year.toString() 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {year}
            </button>
          ))}
        </div>

        {/* Sort Order Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
            {lang === 'cs' ? 'Řazení:' : 'Sort:'}
          </span>
          <button
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-1.5"
          >
            {sortOrder === 'asc' 
              ? (lang === 'cs' ? '↑ Normální (#1 → #N)' : '↑ Normal (#1 → #N)') 
              : (lang === 'cs' ? '↓ Obráceně (#N → #1)' : '↓ Reversed (#N → #1)')
            }
          </button>
        </div>

      </div>

      {/* Grouped Games by Year with Separators */}
      {groupYears.map(year => (
        <div key={year} className="mb-12">
          
          {/* Year Separator Header */}
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              {year}
            </h2>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800"></div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              {groupedByYear[year].length} {lang === 'cs' ? 'hry' : 'games'}
            </span>
          </div>

          {/* Cards Grid for this Year */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupedByYear[year].map((game) => (
              <div
                key={game.title}
                className={`relative flex bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-md transition-all ${
                  game.hasAllAchievements 
                    ? 'border-2 border-yellow-500 shadow-yellow-500/10' 
                    : 'border border-gray-200 dark:border-gray-800'
                }`}
              >
                {/* Upper-Left Corner: Numerical Rank Badge */}
                <div className="absolute top-2 left-2 z-10 bg-black/70 backdrop-blur-md text-white font-black text-xs px-2.5 py-1 rounded-md border border-white/10 shadow">
                  #{game.rank}
                </div>

                {/* Upper-Right Corner: Finished Count */}
                <div className="absolute top-2 right-2 z-10 bg-black/70 backdrop-blur-md text-gray-300 font-medium text-xs px-2 py-1 rounded-md border border-white/10 shadow">
                  {game.timesFinished}x {lang === 'cs' ? 'dohráno' : 'finished'}
                </div>

                {/* Left Side: Cover Art */}
                <div className="relative w-1/3 min-h-[180px] bg-gray-800 flex-shrink-0">
                  <img
                    src={game.coverUrl}
                    alt={game.title}
                    crossOrigin=''
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Lower-Left Corner: Achievement Trophy */}
                  {game.hasAllAchievements && (
                    <div className="absolute bottom-2 left-2 bg-yellow-500 text-gray-950 p-1.5 rounded-full shadow-lg flex items-center justify-center" title="All Achievements Unlocked">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 003.61-2.96C19.08 10.63 21 8.55 21 6V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
                      </svg>
                    </div>
                  )}
                </div>

                {/* Right Side: Information */}
                <div className="w-2/3 p-4 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight mb-1 pr-12">
                      {game.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      {game.developer} • {game.releaseDate}
                    </p>

                    <div className="text-xs text-gray-700 dark:text-gray-300 space-y-1">
                      <p><span className="font-semibold">{lang === 'cs' ? 'První dohrání:' : 'First Finished:'}</span> {game.yearFirstFinished}</p>
                      <p><span className="font-semibold">{lang === 'cs' ? 'Naposledy hrano:' : 'Last Played:'}</span> {game.lastPlayedYear}</p>
                      {game.additionalInfo && (
                        <p className="italic text-gray-500 dark:text-gray-400 pt-1 border-t border-gray-100 dark:border-gray-800">
                          {game.additionalInfo}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      ))}

      {sortedGames.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          {lang === 'cs' ? 'Žádné hry pro tento filtr.' : 'No games found for this filter.'}
        </p>
      )}

    </div>
  );
}