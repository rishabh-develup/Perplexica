import { QdrantClient } from '@qdrant/js-client-rest';

interface JobFilters {
  location?: string;
  skills?: string[];
  experience?: string;
  salary?: { min?: number; max?: number };
  company?: string;
  jobType?: string;
  remote?: boolean;
}

interface JobResult {
  id: string;
  score: number;
  payload: {
    title: string;
    company: string;
    location: string;
    description: string;
    requirements: string[];
    skills: string[];
    experience: string;
    salary?: { min: number; max: number };
    jobType: string;
    remote: boolean;
    postedAt: string;
    applicationUrl?: string;
    [key: string]: any; // for any additional metadata
  };
}

export class JobSearchService {
  private qdrantClient: QdrantClient;
  private collectionName: string;
  private embeddingModel: any; // Will be set via setEmbeddingModel

  constructor() {
    this.qdrantClient = new QdrantClient({
      url: process.env.QDRANT_URL || 'http://localhost:6333',
      apiKey: process.env.QDRANT_API_KEY,
    });
    this.collectionName = 'job_embeddings'; // your existing collection
  }

  // Method to set the embedding model
  setEmbeddingModel(embeddingModel: any) {
    this.embeddingModel = embeddingModel;
  }

  // Test method to verify Qdrant connectivity
  async testConnection(): Promise<boolean> {
    try {
      console.log('Testing Qdrant connection...');
      console.log('Collection name:', this.collectionName);
      
      // Test basic connectivity
      const collections = await this.qdrantClient.getCollections();
      console.log('Available collections:', collections);
      
      // Test specific collection
      const collectionInfo = await this.qdrantClient.getCollection(this.collectionName);
      console.log('Target collection info:', collectionInfo);
      
      return true;
    } catch (error) {
      console.error('Qdrant connection test failed:', error);
      return false;
    }
  }

  async searchJobs(
    query: string,
    filters: JobFilters = {},
    limit: number = 20
  ): Promise<{ jobs: JobResult[]; total: number; searchId: string }> {
    const searchId = crypto.randomUUID();
    
    try {
      // Check if embedding model is available
      if (!this.embeddingModel) {
        throw new Error('Embedding model not set. Call setEmbeddingModel() first.');
      }

      // Debug: Check collection info first
      try {
        const collectionInfo = await this.qdrantClient.getCollection(this.collectionName);
        console.log('Collection info:', collectionInfo);
      } catch (error) {
        console.error('Error getting collection info:', error);
        throw new Error(`Collection '${this.collectionName}' not found or not accessible`);
      }

      // 1. Generate embedding for the search query
      const queryEmbedding = await this.generateEmbedding(query);
      console.log('Generated embedding dimension:', queryEmbedding.length);
      
      // 2. Build filter conditions for Qdrant
      const filterConditions = this.buildQdrantFilters(filters);
      console.log('Filter conditions:', JSON.stringify(filterConditions, null, 2));
      
      // 3. Perform vector search with filters
      const searchRequest = {
        vector: queryEmbedding,
        limit,
        filter: filterConditions,
        with_payload: true,
        with_vector: false,
        score_threshold: 0.3, // minimum similarity threshold
      };
      
      console.log('Search request:', JSON.stringify(searchRequest, null, 2));
      
      const searchResults = await this.qdrantClient.search(this.collectionName, searchRequest);

      // 4. Transform results
      const jobs = searchResults.map(result => ({
        id: String(result.id), // Convert to string
        score: result.score,
        payload: result.payload as JobResult['payload']
      }));

      return {
        jobs,
        total: jobs.length,
        searchId
      };
    } catch (error) {
      console.error('Error searching jobs:', error);
      throw error;
    }
  }

  private buildQdrantFilters(filters: JobFilters) {
    const conditions: any[] = [];

    if (filters.location) {
      conditions.push({
        key: 'location',
        match: {
          text: {
            value: filters.location,
            fuzzy: 2 // allow some typos
          }
        }
      });
    }

    if (filters.skills && filters.skills.length > 0) {
      const skillConditions = filters.skills.map(skill => ({
        key: 'skills',
        match: {
          text: {
            value: skill,
            fuzzy: 1
          }
        }
      }));
      conditions.push({
        should: skillConditions,
        min_should: 1 // at least one skill should match
      });
    }

    if (filters.experience) {
      conditions.push({
        key: 'experience',
        match: {
          text: {
            value: filters.experience
          }
        }
      });
    }

    if (filters.salary) {
      if (filters.salary.min !== undefined) {
        conditions.push({
          key: 'salary.min',
          range: {
            gte: filters.salary.min
          }
        });
      }
      if (filters.salary.max !== undefined) {
        conditions.push({
          key: 'salary.max',
          range: {
            lte: filters.salary.max
          }
        });
      }
    }

    if (filters.company) {
      conditions.push({
        key: 'company',
        match: {
          text: {
            value: filters.company,
            fuzzy: 2
          }
        }
      });
    }

    if (filters.jobType) {
      conditions.push({
        key: 'jobType',
        match: {
          value: filters.jobType
        }
      });
    }

    if (filters.remote !== undefined) {
      conditions.push({
        key: 'remote',
        match: {
          value: filters.remote
        }
      });
    }

    // Return filter structure for Qdrant
    return conditions.length > 0 ? { must: conditions } : undefined;
  }

  async getJobById(jobId: string): Promise<JobResult | null> {
    try {
      const result = await this.qdrantClient.retrieve(this.collectionName, {
        ids: [jobId],
        with_payload: true,
        with_vector: false,
      });

      if (result.length === 0) return null;

      return {
        id: String(result[0].id), // Convert to string
        score: 1.0, // exact match
        payload: result[0].payload as JobResult['payload']
      };
    } catch (error) {
      console.error('Error retrieving job:', error);
      return null;
    }
  }

  async getSimilarJobs(
    jobId: string,
    limit: number = 10
  ): Promise<JobResult[]> {
    try {
      // First get the job to extract its vector
      const job = await this.getJobById(jobId);
      if (!job) return [];

      // Get the vector from Qdrant
      const vectorResult = await this.qdrantClient.retrieve(this.collectionName, {
        ids: [jobId],
        with_payload: false,
        with_vector: true,
      });

      if (vectorResult.length === 0) return [];

      const jobVector = vectorResult[0].vector;
      if (!jobVector || typeof jobVector === 'object') {
        console.error('Invalid vector format');
        return [];
      }

      // Search for similar jobs
      const similarJobs = await this.qdrantClient.search(this.collectionName, {
        vector: jobVector as number[],
        limit: limit + 1, // +1 to exclude the original job
        filter: {
          must_not: [
            {
              key: 'id',
              match: { value: jobId }
            }
          ]
        },
        with_payload: true,
        with_vector: false,
        score_threshold: 0.5,
      });

      return similarJobs.map(result => ({
        id: String(result.id), // Convert to string
        score: result.score,
        payload: result.payload as JobResult['payload']
      }));
    } catch (error) {
      console.error('Error getting similar jobs:', error);
      return [];
    }
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    try {
      if (!this.embeddingModel) {
        throw new Error('Embedding model not available');
      }
      
      // Generate embedding using the stored model
      return await this.embeddingModel.embedQuery(text);
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw new Error(`Failed to generate embedding: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
} 