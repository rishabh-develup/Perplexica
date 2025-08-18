'use client';

import { useState } from 'react';
import { Bookmark, ExternalLink, MapPin, Building, Calendar, DollarSign, Briefcase } from 'lucide-react';

interface JobResult {
  id: string;
  title: string; // We'll map from job_id or create a title
  company: string; // We'll need to handle this since it's not in the schema
  location: string; // We'll map from work_location
  score: number;
  salary?: { min: number; max: number }; // We'll map from min_salary/max_salary
  jobType: string; // We'll map from job_type
  remote: boolean; // We'll need to determine this from work_location
  postedAt: string; // We'll map from start_date
}

interface JobSearchResultsProps {
  jobs: JobResult[];
  onJobAction: (jobId: string, action: 'save' | 'apply' | 'view') => void;
}

const JobSearchResults: React.FC<JobSearchResultsProps> = ({ jobs, onJobAction }) => {
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  const handleSaveJob = (jobId: string) => {
    setSavedJobs(prev => new Set(prev).add(jobId));
    onJobAction(jobId, 'save');
  };

  const formatSalary = (salary?: { min: number; max: number }) => {
    if (!salary) return 'Salary not specified';
    if (salary.min === salary.max) return `$${salary.min.toLocaleString()}`;
    return `$${salary.min.toLocaleString()} - $${salary.max.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    if (diffDays <= 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  if (jobs.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No jobs found matching your criteria.</p>
        <p className="text-sm text-gray-400 mt-2">Try adjusting your search terms or filters.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Found {jobs.length} job opportunities
        </h3>
        <div className="text-sm text-gray-500">
          Sorted by relevance
        </div>
      </div>
      
      <div className="grid gap-4">
        {jobs.map((job, index) => (
          <div
            key={job.id}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {job.title}
                  </h4>
                  {job.remote && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      Remote
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                  <div className="flex items-center gap-1">
                    <Building className="w-4 h-4" />
                    {job.company}
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {job.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    {job.jobType}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(job.postedAt)}
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                    <DollarSign className="w-4 h-4" />
                    {formatSalary(job.salary)}
                  </div>
                  <div className="text-gray-500">
                    Match: {Math.round(job.score * 100)}%
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col gap-2 ml-4">
                <button
                  onClick={() => handleSaveJob(job.id)}
                  className={`p-2 rounded-lg border transition-colors ${
                    savedJobs.has(job.id)
                      ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700'
                  }`}
                  title={savedJobs.has(job.id) ? 'Job saved' : 'Save job'}
                >
                  <Bookmark className={`w-4 h-4 ${savedJobs.has(job.id) ? 'fill-current' : ''}`} />
                </button>
                
                <button
                  onClick={() => onJobAction(job.id, 'apply')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Apply
                </button>
                
                <button
                  onClick={() => onJobAction(job.id, 'view')}
                  className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                  title="View details"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobSearchResults; 