'use client';

import React, { useState } from 'react';

interface JobVectorSearchWidgetProps {
  onSearch: (query: string, focusMode: string) => void;
}

export default function JobVectorSearchWidget({ onSearch }: JobVectorSearchWidgetProps) {
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query, 'jobVectorSearch');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
        Job Vector Search
      </h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Job Search Query
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., software developer jobs in Bangalore, marketing jobs with 3 years experience"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
        </div>
        
        <button
          onClick={handleSearch}
          disabled={!query.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200"
        >
          Search Jobs
        </button>
      </div>
      
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        <p>Searching jobs from Qdrant vector database...</p>
        <p className="mt-2">
          <strong>Collection:</strong> job_embeddings_v2<br/>
          <strong>Model:</strong> text-embedding-3-large (3072 dimensions)<br/>
          <strong>Distance:</strong> Cosine similarity
        </p>
      </div>
    </div>
  );
}
