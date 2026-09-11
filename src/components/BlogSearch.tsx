import React, { useState } from 'react';
import { useTranslations } from '../i18n/utils';

type PostSummary = {
  title: string;
  description: string;
  date: string;
  url: string;
};

export default function BlogSearch({ posts, lang }: { posts: PostSummary[], lang: string }) {
  const [query, setQuery] = useState('');

  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(query.toLowerCase()) || 
    post.description.toLowerCase().includes(query.toLowerCase())
  );

  // Initialize translation function
  const translate = useTranslations(lang as 'en' | 'cs');

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <input
        type="text"
        placeholder={`${translate('blog.search')}...`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full mb-8 p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-1 focus:ring-sky-400 dark:focus:ring-sky-600 outline-none"
      />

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
