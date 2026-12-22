import { useEffect, useState } from 'react';
import { useTranslations } from '../../i18n/utils';
import FilterButton from '../FilterButton';
import MultiSelect from '../MultiSelect';
import SearchBar from '../SearchBar';
import Select from '../Select';

type PostSummary = {
  title: string;
  description: string;
  date: string;
  /** Raw ISO date string used for year-based filtering and sorting */
  dateRaw: string;
  url: string;
  project: string;
  postType: string;
  tags: string[];
};

// Colored badge styles per post type — only post type gets color treatment
const getPostTypeStyles = (postType: string) => {
  const type = postType.toLowerCase();
  if (type === 'release' || type === 'vydání')
    return 'bg-green-600/15 text-green-400 border-green-500/40';
  if (type === 'patch notes' || type === 'aktualizace')
    return 'bg-blue-500/15 text-blue-400 border-blue-500/40';
  if (type === 'devlog' || type === 'vývojový deník')
    return 'bg-purple-500/15 text-purple-400 border-purple-500/40';
  if (type === 'announcement') return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/40';
  return 'bg-brand-bg-ternary text-brand-text-secondary border-transparent';
};

// Removes accents/diacritics and strips punctuation
const normalizeText = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

export default function BlogList({ posts, lang }: { posts: PostSummary[]; lang: string }) {
  const translate = useTranslations(lang as 'en' | 'cs');

  const [isInitialized, setIsInitialized] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [selectedPostTypes, setSelectedPostTypes] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  // Derive unique filter values from data
  const allYears = Array.from(
    new Set(posts.map((p) => new Date(p.dateRaw).getFullYear().toString()))
  ).sort((a, b) => Number(b) - Number(a));
  const allProjects = Array.from(new Set(posts.map((p) => p.project))).sort();
  const allPostTypes = Array.from(new Set(posts.map((p) => p.postType))).sort();

  // --- URL SYNC --- //
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const years = params.get('years');
    const projects = params.get('projects');
    const types = params.get('types');
    if (q !== null) setSearchQuery(q);
    if (years !== null) setSelectedYears(years.split(','));
    if (projects !== null) setSelectedProjects(projects.split(','));
    if (types !== null) setSelectedPostTypes(types.split(','));
    if (params.has('sort')) setSortOrder(params.get('sort') as 'newest' | 'oldest');
    if (params.has('filter')) setShowFilters(params.get('filter') === 'true');
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const years = params.get('years');
      const projects = params.get('projects');
      const types = params.get('types');
      setSearchQuery(params.get('q') || '');
      setSelectedYears(years !== null ? years.split(',') : []);
      setSelectedProjects(projects !== null ? projects.split(',') : []);
      setSelectedPostTypes(types !== null ? types.split(',') : []);
      setSortOrder((params.get('sort') as 'newest' | 'oldest') || 'newest');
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
    if (selectedProjects.length > 0) params.set('projects', selectedProjects.join(','));
    if (selectedPostTypes.length > 0) params.set('types', selectedPostTypes.join(','));
    if (sortOrder !== 'newest') params.set('sort', sortOrder);
    if (showFilters) params.set('filter', 'true');

    const newSearch = params.toString() ? `?${params.toString()}` : '';
    if (window.location.search !== newSearch) {
      window.history.replaceState(window.history.state, '', window.location.pathname + newSearch);
    }
  }, [
    isInitialized,
    searchQuery,
    selectedYears,
    selectedProjects,
    selectedPostTypes,
    sortOrder,
    showFilters,
  ]);

  // --- FILTERING & SORTING --- //
  const filteredPosts = posts.filter((post) => {
    if (searchQuery) {
      const q = normalizeText(searchQuery);
      if (!normalizeText(post.title).includes(q) && !normalizeText(post.description).includes(q))
        return false;
    }
    const postYear = new Date(post.dateRaw).getFullYear().toString();
    if (selectedYears.length > 0 && !selectedYears.includes(postYear)) return false;
    if (selectedProjects.length > 0 && !selectedProjects.includes(post.project)) return false;
    if (selectedPostTypes.length > 0 && !selectedPostTypes.includes(post.postType)) return false;
    return true;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    const diff = new Date(b.dateRaw).valueOf() - new Date(a.dateRaw).valueOf();
    return sortOrder === 'newest' ? diff : -diff;
  });

  const hasActiveFilters =
    selectedYears.length > 0 ||
    selectedProjects.length > 0 ||
    selectedPostTypes.length > 0 ||
    sortOrder !== 'newest';

  if (!isInitialized) return null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Search & Filter Bar */}
      <div className="flex items-center gap-2 mb-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={`${translate('blog.search')}...`}
        />
        <FilterButton
          isActive={showFilters || hasActiveFilters}
          onClick={() => setShowFilters(!showFilters)}
        />
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="relative mb-10">
          {/* Upward-pointing triangle pointing at the filter button */}
          <div className="absolute right-[15px] -top-[11px] w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[11px] border-b-brand-border-primary" />
          <div className="absolute right-[16px] -top-[9px] w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-b-[10px] border-b-brand-bg-secondary z-10" />
          <div className="bg-brand-bg-secondary p-6 rounded-xl border border-brand-border-primary space-y-6">
            {/* Sort by date */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">
                {translate('blog.filter-sort')}
              </span>
              <div>
                <Select
                  value={sortOrder}
                  onChange={(value) => setSortOrder(value as 'newest' | 'oldest')}
                  options={[
                    { value: 'newest', label: `${translate('blog.filter-sort-newest')} (↑)` },
                    { value: 'oldest', label: `${translate('blog.filter-sort-oldest')} (↓)` },
                  ]}
                />
              </div>
            </div>

            {/* Projects Filter */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">
                {translate('blog.filter-project')}
              </span>
              <MultiSelect
                options={allProjects}
                selectedValues={selectedProjects}
                onChange={setSelectedProjects}
                allLabel={translate('blog.filter-all')}
              />
            </div>

            {/* Post Type Filter */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">
                {translate('blog.filter-type')}
              </span>
              <MultiSelect
                options={allPostTypes}
                selectedValues={selectedPostTypes}
                onChange={setSelectedPostTypes}
                allLabel={translate('blog.filter-all')}
              />
            </div>

            {/* Year Filter */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-text-ternary">
                {translate('blog.filter-year')}
              </span>
              <MultiSelect
                options={allYears}
                selectedValues={selectedYears}
                onChange={setSelectedYears}
                allLabel={translate('blog.filter-all')}
              />
            </div>
          </div>
        </div>
      )}

      {/* Post Grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {sortedPosts.map((post) => (
          <a
            key={post.url}
            href={post.url}
            className="group flex flex-col p-6 bg-brand-bg-secondary hover:bg-brand-bg-ternary border border-brand-border-primary rounded-2xl shadow-lg hover:border-brand-border-accent"
          >
            <h2 className="text-xl font-semibold text-brand-text-primary mb-1 group-hover:text-brand-text-accent-hover transition-colors">
              {post.title}
            </h2>
            <p className="text-xs text-brand-text-ternary mb-3">{post.date}</p>
            <p className="text-sm text-brand-text-secondary line-clamp-3 flex-1">
              {post.description}
            </p>

            {/* Tag badges — border-t separator like project card tech stack */}
            <div className="border-t border-brand-border-primary pt-4 mt-4 flex flex-wrap gap-1.5">
              {/* Project badge — neutral pill (matches year badge on project card) */}
              <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-brand-bg-ternary text-brand-text-secondary">
                {post.project}
              </span>
              {/* Post type badge — colored, same pill shape */}
              <span
                className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border ${getPostTypeStyles(post.postType)}`}
              >
                {post.postType}
              </span>
              {/* Additional tags — same neutral pill as project */}
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-brand-bg-ternary text-brand-text-secondary"
                >
                  {tag}
                </span>
              ))}
            </div>
          </a>
        ))}

        {sortedPosts.length === 0 && (
          <p className="col-span-2 text-center text-brand-text-ternary py-16">
            {translate('blog.not-found')}
          </p>
        )}
      </div>
    </div>
  );
}
