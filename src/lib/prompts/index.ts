import {
  academicSearchResponsePrompt,
  academicSearchRetrieverPrompt,
} from './academicSearch';
import {
  redditSearchResponsePrompt,
  redditSearchRetrieverPrompt,
} from './redditSearch';
import { webSearchResponsePrompt, webSearchRetrieverPrompt } from './webSearch';
import {
  wolframAlphaSearchResponsePrompt,
  wolframAlphaSearchRetrieverPrompt,
} from './wolframAlpha';
import { writingAssistantPrompt } from './writingAssistant';
import {
  youtubeSearchResponsePrompt,
  youtubeSearchRetrieverPrompt,
} from './youtubeSearch';
import {
  jobSearchQueryPrompt,
  jobSearchResponsePrompt,
  skillBasedSearchPrompt,
  locationBasedSearchPrompt,
  companySearchPrompt,
  recentJobsPrompt,
} from './jobSearchPrompts';

export default {
  webSearchResponsePrompt,
  webSearchRetrieverPrompt,
  academicSearchResponsePrompt,
  academicSearchRetrieverPrompt,
  redditSearchResponsePrompt,
  redditSearchRetrieverPrompt,
  wolframAlphaSearchResponsePrompt,
  wolframAlphaSearchRetrieverPrompt,
  writingAssistantPrompt,
  youtubeSearchResponsePrompt,
  youtubeSearchRetrieverPrompt,
  // Job search prompts
  jobSearchQueryPrompt,
  jobSearchResponsePrompt,
  skillBasedSearchPrompt,
  locationBasedSearchPrompt,
  companySearchPrompt,
  recentJobsPrompt,
};
