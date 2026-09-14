import React, { useState } from 'react';
import { useTranslations } from '../i18n/utils';

type PostSummary = {
  title: string;
  description: string;
  date: string;
  url: string;
};

// Removes accents/diacritics and strips punctuation (hyphens, dots, commas, spaces, etc.)
const normalizeText = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Strips accents (e.g., 'á' -> 'a', 'č' -> 'c')
    .replace(/[^a-zA-Z0-9]/g, '')     // Strips punctuation ('.', ',', '-', spaces, etc.)
    .toLowerCase();

export default function BlogSearch({ posts, lang }: { posts: PostSummary[], lang: string }) {
  const [query, setQuery] = useState('');
  const normalizedQuery = normalizeText(query);

  const filteredPosts = posts.filter(post => 
    normalizeText(post.title).includes(normalizedQuery) || 
    normalizeText(post.description).includes(normalizedQuery)
  );

  // Initialize translation function
  const translate = useTranslations(lang as 'en' | 'cs');

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="relative flex-1 mb-8">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder={`${translate('blog.search')}...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white"
          />
        </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {filteredPosts.map((post) => (
          <a key={post.url} href={post.url} className="group block p-6 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-sky-400 dark:hover:border-sky-600">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-sky-600 dark:group-hover:text-sky-400">{post.title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{post.date}</p>
            <p className="text-gray-700 dark:text-gray-300 line-clamp-3">{post.description}</p>
          </a>
        ))}
        
        {filteredPosts.length === 0 && (
          <p className="col-span-2 text-center text-gray-500">
            {translate('blog.not-found')}
          </p>
        )}
      </div>
    </div>
  );
}
