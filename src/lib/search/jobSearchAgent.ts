import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { Embeddings } from '@langchain/core/embeddings';
import { BaseMessage } from '@langchain/core/messages';
import { JobSearchService } from '../jobs/jobSearchService';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { RunnableSequence } from '@langchain/core/runnables';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { EventEmitter } from 'events';

interface JobSearchConfig {
  searchMode: string;
  queryGeneratorPrompt: string;
  responsePrompt: string;
  enableFilters: boolean;
  enableReranking: boolean;
  maxResults: number;
}

export class JobSearchAgent {
  private config: JobSearchConfig;
  private jobSearchService: JobSearchService;

  constructor(config: JobSearchConfig) {
    this.config = config;
    this.jobSearchService = new JobSearchService();
  }

  async searchAndAnswer(
    message: string,
    history: BaseMessage[],
    llm: BaseChatModel,
    embeddings: Embeddings,
    optimizationMode: 'speed' | 'balanced' | 'quality',
    fileIds: string[],
    systemInstructions: string,
  ): Promise<EventEmitter> {
    const emitter = new EventEmitter();

    try {
      // Set the embedding model in the service
      this.jobSearchService.setEmbeddingModel(embeddings);

      // 1. Extract search intent and filters using AI
      const searchIntent = await this.extractSearchIntent(message, llm);
      
      // 2. Perform job search with Qdrant
      const searchResults = await this.jobSearchService.searchJobs(
        searchIntent.query,
        searchIntent.filters,
        this.config.maxResults
      );

      // 3. Generate AI response
      const response = await this.generateResponse(
        message,
        searchResults,
        searchIntent,
        llm
      );

      // 4. Emit results for streaming
      emitter.emit('data', JSON.stringify({
        type: 'response',
        data: response
      }));

      // 5. Emit job results as sources (with safe property access)
      if (searchResults.jobs && searchResults.jobs.length > 0) {
        const safeJobData = searchResults.jobs.map(job => ({
          id: job.id || 'unknown',
          title: job.payload?.job_id || 'Unknown Position', // Map from job_id
          company: 'Unknown Company', // Not available in your schema
          location: job.payload?.work_location || 'Unknown Location', // Map from work_location
          score: job.score || 0,
          salary: job.payload?.min_salary && job.payload?.max_salary ? {
            min: job.payload.min_salary,
            max: job.payload.max_salary
          } : undefined,
          jobType: job.payload?.job_type || 'Unknown Type', // Map from job_type
          remote: job.payload?.work_location?.toLowerCase().includes('remote') || false, // Determine from location
          postedAt: job.payload?.start_date || 'Unknown Date' // Map from start_date
        }));

        emitter.emit('data', JSON.stringify({
          type: 'sources',
          data: safeJobData
        }));
      } else {
        emitter.emit('data', JSON.stringify({
          type: 'sources',
          data: []
        }));
      }

      emitter.emit('end');
    } catch (error) {
      console.error('JobSearchAgent error:', error);
      emitter.emit('error', JSON.stringify({
        type: 'error',
        data: error instanceof Error ? error.message : 'An unknown error occurred during job search'
      }));
    }

    return emitter;
  }

  private async extractSearchIntent(message: string, llm: BaseChatModel) {
    const prompt = ChatPromptTemplate.fromTemplate(`
      You are a job search assistant. Extract the search query and filters from the user's message.
      
      User message: {message}
      
      Extract and return a JSON object with:
      - query: the main search query (job title, role, or description)
      - filters: object with any mentioned filters
      
      Available filter fields:
      - location: city, state, country, or remote
      - skills: technical skills, programming languages, tools
      - experience: entry-level, mid-level, senior, etc.
      - salary: minimum or maximum salary expectations
      - company: specific company names
      - jobType: full-time, part-time, contract, internship
      - remote: true/false for remote work preference
      
      Example output:
      {{
        "query": "software engineer",
        "filters": {{
          "location": "San Francisco",
          "skills": ["Python", "React"],
          "experience": "mid-level",
          "remote": true
        }}
      }}
      
      Only include filters that are explicitly mentioned in the user's message.
    `);

    const chain = RunnableSequence.from([
      prompt,
      llm,
      new StringOutputParser()
    ]);

    try {
      const result = await chain.invoke({ message });
      return JSON.parse(result);
    } catch (error) {
      // Fallback to simple query extraction
      return {
        query: message,
        filters: {}
      };
    }
  }

  private async generateResponse(
    message: string,
    searchResults: any,
    searchIntent: any,
    llm: BaseChatModel
  ) {
    // Safely build job summary with error handling
    let jobSummary = 'No jobs found';
    
    if (searchResults.jobs && searchResults.jobs.length > 0) {
      try {
        jobSummary = searchResults.jobs.slice(0, 5).map((job: any, index: number) => {
          const title = job.payload?.title || 'Unknown Position';
          const company = job.payload?.company || 'Unknown Company';
          const location = job.payload?.location || 'Unknown Location';
          const jobType = job.payload?.jobType || 'Unknown Type';
          
          return `${index + 1}. ${title} at ${company} (${location}) - ${jobType}`;
        }).join('\n');
      } catch (error) {
        console.error('Error building job summary:', error);
        jobSummary = 'Jobs found but unable to display details';
      }
    }

    const prompt = ChatPromptTemplate.fromTemplate(`
      You are a helpful job search assistant. Based on the search results, provide a helpful response.
      
      User query: {message}
      Search intent: {searchIntent}
      Found jobs: {jobCount}
      
      Job results summary:
      {jobSummary}
      
      Provide a helpful response that:
      1. Acknowledges what the user is looking for
      2. Mentions how many relevant jobs were found
      3. Highlights key opportunities (top 3-5 jobs)
      4. Suggests refinements if needed
      5. Is conversational and helpful
      
      Format the response nicely with job details when mentioning specific opportunities.
      
      Response:
    `);

    const chain = RunnableSequence.from([
      prompt,
      llm,
      new StringOutputParser()
    ]);

    return await chain.invoke({
      message,
      searchIntent: JSON.stringify(searchIntent),
      jobCount: searchResults.total || 0,
      jobSummary
    });
  }
} 