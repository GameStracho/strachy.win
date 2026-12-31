import { useEffect, useState } from 'react';
import SearchBar from '../SearchBar';
import { AstroIcon, GodotIcon, UnityIcon } from '../tech-stack/Icon';
import GameCard from './GameCard';

type GameEngine = 'Native' | 'Godot' | 'Unity';

type Game = {
  name: string;
  engine: GameEngine;
  href: string;
  icon: string;
};

type EngineGroup = {
  name: GameEngine;
  Icon: typeof AstroIcon;
};

const engineGroups: EngineGroup[] = [
  { name: 'Native', Icon: AstroIcon },
  { name: 'Godot', Icon: GodotIcon },
  { name: 'Unity', Icon: UnityIcon },
];

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

type GamesListProps = {
  games: Game[];
  searchPlaceholder: string;
  noGamesFound: string;
};

export default function GamesList({ games, searchPlaceholder, noGamesFound }: GamesListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const normalizedQuery = normalizeText(searchQuery);
  const filteredGames = games.filter((game) => normalizeText(game.name).includes(normalizedQuery));

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearchQuery(params.get('q') ?? '');
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setSearchQuery(new URLSearchParams(window.location.search).get('q') ?? '');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    const params = new URLSearchParams(window.location.search);
    if (searchQuery) params.set('q', searchQuery);
    else params.delete('q');

    const search = params.toString();
    const newSearch = search ? `?${search}` : '';
    if (window.location.search !== newSearch) {
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${newSearch}`
      );
    }
  }, [isInitialized, searchQuery]);

  if (!isInitialized) return null;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-10">
        <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder={searchPlaceholder} />
      </div>

      <div className="space-y-10">
        {engineGroups.map(({ name, Icon }) => {
          const sectionGames = filteredGames.filter((game) => game.engine === name);
          if (sectionGames.length === 0) return null;

          return (
            <section key={name}>
              <div className="mb-6 flex items-center gap-4">
                <h2 className="flex items-center gap-3 text-2xl font-semibold text-brand-text-secondary">
                  <Icon size={28} />
                  {name}
                </h2>
                <div className="h-px flex-1 bg-brand-bg-ternary" />
              </div>
              <div
                className="grid gap-4"
                style={{
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 10rem))',
                }}
              >
                {sectionGames.map((game) => (
                  <GameCard key={game.href} name={game.name} href={game.href} icon={game.icon} />
                ))}
              </div>
            </section>
          );
        })}

        {filteredGames.length === 0 && (
          <p className="py-12 text-center text-brand-text-ternary">{noGamesFound}</p>
        )}
      </div>
    </div>
  );
}
