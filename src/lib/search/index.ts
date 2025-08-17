import MetaSearchAgent from '@/lib/search/metaSearchAgent';
import { JobSearchAgent } from '@/lib/search/jobSearchAgent';
import prompts from '../prompts';

export const searchHandlers: Record<string, MetaSearchAgent | JobSearchAgent> = {
  // Existing web search modes
  webSearch: new MetaSearchAgent({
    activeEngines: [],
    queryGeneratorPrompt: prompts.webSearchRetrieverPrompt,
    responsePrompt: prompts.webSearchResponsePrompt,
    rerank: true,
    rerankThreshold: 0.3,
    searchWeb: true,
    summarizer: true,
  }),
  academicSearch: new MetaSearchAgent({
    activeEngines: ['arxiv', 'google scholar', 'pubmed'],
    queryGeneratorPrompt: prompts.academicSearchRetrieverPrompt,
    responsePrompt: prompts.academicSearchResponsePrompt,
    rerank: true,
    rerankThreshold: 0,
    searchWeb: true,
    summarizer: false,
  }),
  writingAssistant: new MetaSearchAgent({
    activeEngines: [],
    queryGeneratorPrompt: '',
    responsePrompt: prompts.writingAssistantPrompt,
    rerank: true,
    rerankThreshold: 0,
    searchWeb: false,
    summarizer: false,
  }),
  wolframAlphaSearch: new MetaSearchAgent({
    activeEngines: ['wolframalpha'],
    queryGeneratorPrompt: prompts.wolframAlphaSearchRetrieverPrompt,
    responsePrompt: prompts.wolframAlphaSearchResponsePrompt,
    rerank: false,
    rerankThreshold: 0,
    searchWeb: true,
    summarizer: false,
  }),
  youtubeSearch: new MetaSearchAgent({
    activeEngines: ['youtube'],
    queryGeneratorPrompt: prompts.youtubeSearchRetrieverPrompt,
    responsePrompt: prompts.youtubeSearchResponsePrompt,
    rerank: true,
    rerankThreshold: 0.3,
    searchWeb: true,
    summarizer: false,
  }),
  redditSearch: new MetaSearchAgent({
    activeEngines: ['reddit'],
    queryGeneratorPrompt: prompts.redditSearchRetrieverPrompt,
    responsePrompt: prompts.redditSearchResponsePrompt,
    rerank: true,
    rerankThreshold: 0.3,
    searchWeb: true,
    summarizer: false,
  }),

  // New job search modes
  generalJobSearch: new JobSearchAgent({
    searchMode: 'general',
    queryGeneratorPrompt: prompts.jobSearchQueryPrompt,
    responsePrompt: prompts.jobSearchResponsePrompt,
    enableFilters: true,
    enableReranking: false, // Qdrant handles this
    maxResults: 20,
  }),
  
  skillBasedSearch: new JobSearchAgent({
    searchMode: 'skills',
    queryGeneratorPrompt: prompts.skillBasedSearchPrompt,
    responsePrompt: prompts.jobSearchResponsePrompt,
    enableFilters: true,
    enableReranking: false,
    maxResults: 15,
  }),
  
  locationBasedSearch: new JobSearchAgent({
    searchMode: 'location',
    queryGeneratorPrompt: prompts.locationBasedSearchPrompt,
    responsePrompt: prompts.jobSearchResponsePrompt,
    enableFilters: true,
    enableReranking: false,
    maxResults: 25,
  }),
  
  companySearch: new JobSearchAgent({
    searchMode: 'company',
    queryGeneratorPrompt: prompts.companySearchPrompt,
    responsePrompt: prompts.jobSearchResponsePrompt,
    enableFilters: false,
    enableReranking: false,
    maxResults: 30,
  }),
  
  recentJobs: new JobSearchAgent({
    searchMode: 'recent',
    queryGeneratorPrompt: prompts.recentJobsPrompt,
    responsePrompt: prompts.jobSearchResponsePrompt,
    enableFilters: true,
    enableReranking: false,
    maxResults: 20,
  }),
};
