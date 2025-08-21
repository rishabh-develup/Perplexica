import { QdrantVectorStore } from '@langchain/qdrant';
import { OpenAIEmbeddings } from '@langchain/openai';
import { Document } from '@langchain/core/documents';

interface JobFilters {
  location?: string;
  minExperience?: number;
  maxExperience?: number;
  minSalary?: number;
  maxSalary?: number;
  jobType?: string;
  workLocation?: string;
}

export class QdrantJobRetriever {
  private vectorStore: QdrantVectorStore;
  private embeddings: OpenAIEmbeddings;

  constructor() {
    const qdrantUrl = process.env.QDRANT_URL;
    const qdrantApiKey = process.env.QDRANT_API_KEY;

    if (!qdrantUrl) {
      throw new Error('QDRANT_URL environment variable is required');
    }

    this.embeddings = new OpenAIEmbeddings({
      modelName: 'text-embedding-3-large',
      dimensions: 3072,
    });

    this.vectorStore = new QdrantVectorStore(this.embeddings, {
      url: qdrantUrl,
      apiKey: qdrantApiKey,
      collectionName: 'job_embeddings_v2',
    });
  }

  async searchJobs(
    query: string,
    filters?: JobFilters,
    topK: number = 15
  ): Promise<Document[]> {
    try {
      // Build filter conditions for Qdrant
      const filterConditions: any[] = [];

      if (filters?.location) {
        filterConditions.push({
          key: 'address',
          match: {
            text: filters.location.toLowerCase(),
          },
        });
      }

      if (filters?.minExperience !== undefined || filters?.maxExperience !== undefined) {
        const experienceFilter: any = {
          key: 'min_experience',
          range: {},
        };

        if (filters.minExperience !== undefined) {
          experienceFilter.range.gte = filters.minExperience;
        }

        if (filters.maxExperience !== undefined) {
          experienceFilter.range.lte = filters.maxExperience;
        }

        filterConditions.push(experienceFilter);
      }

      if (filters?.minSalary !== undefined || filters?.maxSalary !== undefined) {
        const salaryFilter: any = {
          key: 'min_salary',
          range: {},
        };

        if (filters.minSalary !== undefined) {
          salaryFilter.range.gte = filters.minSalary;
        }

        if (filters.maxSalary !== undefined) {
          salaryFilter.range.lte = filters.maxSalary;
        }

        filterConditions.push(salaryFilter);
      }

      if (filters?.jobType) {
        filterConditions.push({
          key: 'job_type',
          match: {
            text: filters.jobType,
          },
        });
      }

      if (filters?.workLocation) {
        filterConditions.push({
          key: 'work_location',
          match: {
            text: filters.workLocation,
          },
        });
      }

      // Perform similarity search
      const results = await this.vectorStore.similaritySearchWithScore(
        query,
        topK,
        filterConditions.length > 0 ? { must: filterConditions } : undefined
      );

      // Convert to Documents with proper metadata
      const documents = results.map(([doc, score]) => {
        const metadata = doc.metadata as any;
        
        return new Document({
          pageContent: this.formatJobContent(metadata),
          metadata: {
            title: metadata.job_title || 'Unknown Job Title',
            company: metadata.posted_by?.company_name || 'Unknown Company',
            location: metadata.address || 'Unknown Location',
            salary: metadata.min_salary && metadata.max_salary 
              ? `₹${metadata.min_salary.toLocaleString()} - ₹${metadata.max_salary.toLocaleString()}`
              : 'Salary not specified',
            experience: metadata.min_experience && metadata.max_experience
              ? `${metadata.min_experience}-${metadata.max_experience} years`
              : metadata.experience_required || 'Experience not specified',
            jobType: metadata.job_type || 'Unknown',
            workLocation: metadata.work_location || 'Unknown',
            education: metadata.minimum_education || 'Not specified',
            description: metadata.job_description || '',
            jobId: metadata.job_id || '',
            postedDate: metadata.created_at || '',
            expiryDate: metadata.expiry_date || '',
            candidatesRequired: metadata.no_of_candidates_required || 1,
            ageRange: metadata.min_age && metadata.max_age 
              ? `${metadata.min_age}-${metadata.max_age} years`
              : 'Not specified',
            gender: metadata.gender || 'Any',
            payType: metadata.pay_type || 'Not specified',
            similarityScore: score,
            source: 'Qdrant Job Database',
          },
        });
      });

      return documents;
    } catch (error) {
      console.error('Error searching jobs in Qdrant:', error);
      return [];
    }
  }

  private formatJobContent(metadata: any): string {
    const parts = [];

    if (metadata.job_title) {
      parts.push(`Job Title: ${metadata.job_title}`);
    }

    if (metadata.posted_by?.company_name) {
      parts.push(`Company: ${metadata.posted_by.company_name}`);
    }

    if (metadata.address) {
      parts.push(`Location: ${metadata.address}`);
    }

    if (metadata.job_type) {
      parts.push(`Job Type: ${metadata.job_type}`);
    }

    if (metadata.work_location) {
      parts.push(`Work Location: ${metadata.work_location}`);
    }

    if (metadata.min_salary && metadata.max_salary) {
      parts.push(`Salary: ₹${metadata.min_salary.toLocaleString()} - ₹${metadata.max_salary.toLocaleString()}`);
    }

    if (metadata.pay_type) {
      parts.push(`Pay Type: ${metadata.pay_type}`);
    }

    if (metadata.min_experience && metadata.max_experience) {
      parts.push(`Experience: ${metadata.min_experience}-${metadata.max_experience} years`);
    } else if (metadata.experience_required) {
      parts.push(`Experience: ${metadata.experience_required}`);
    }

    if (metadata.minimum_education) {
      parts.push(`Education: ${metadata.minimum_education}`);
    }

    if (metadata.min_age && metadata.max_age) {
      parts.push(`Age Range: ${metadata.min_age}-${metadata.max_age} years`);
    }

    if (metadata.gender) {
      parts.push(`Gender: ${metadata.gender}`);
    }

    if (metadata.no_of_candidates_required) {
      parts.push(`Candidates Required: ${metadata.no_of_candidates_required}`);
    }

    if (metadata.job_description) {
      parts.push(`Description: ${metadata.job_description}`);
    }

    if (metadata.created_at) {
      parts.push(`Posted: ${new Date(metadata.created_at).toLocaleDateString()}`);
    }

    if (metadata.expiry_date) {
      parts.push(`Expires: ${new Date(metadata.expiry_date).toLocaleDateString()}`);
    }

    return parts.join('\n');
  }

  async extractJobFilters(query: string): Promise<JobFilters> {
    const filters: JobFilters = {};
    const lowerQuery = query.toLowerCase();

    // Extract location
    const cities = [
      'mumbai', 'delhi', 'bangalore', 'hyderabad', 'chennai', 'kolkata',
      'pune', 'ahmedabad', 'jaipur', 'lucknow', 'kanpur', 'nagpur',
      'indore', 'thane', 'bhopal', 'visakhapatnam', 'patna', 'vadodara',
      'ghaziabad', 'ludhiana', 'agra', 'nashik', 'faridabad', 'meerut',
      'belgaum', 'karnataka', 'maharashtra', 'tamil nadu', 'telangana',
      'west bengal', 'uttar pradesh', 'gujarat', 'rajasthan', 'madhya pradesh'
    ];

    for (const city of cities) {
      if (lowerQuery.includes(city)) {
        filters.location = city;
        break;
      }
    }

    // Extract experience level
    const experiencePatterns = [
      { pattern: /(\d+)\+?\s*years?\s*experience/i, extract: (match: RegExpMatchArray) => ({ min: parseInt(match[1]), max: parseInt(match[1]) + 2 }) },
      { pattern: /fresher|entry\s*level|0\s*years/i, extract: () => ({ min: 0, max: 1 }) },
      { pattern: /senior|experienced/i, extract: () => ({ min: 5, max: 15 }) },
      { pattern: /mid\s*level|intermediate/i, extract: () => ({ min: 2, max: 5 }) },
      { pattern: /(\d+)-(\d+)\s*years/i, extract: (match: RegExpMatchArray) => ({ min: parseInt(match[1]), max: parseInt(match[2]) }) }
    ];

    for (const pattern of experiencePatterns) {
      const match = query.match(pattern.pattern);
      if (match) {
        const exp = pattern.extract(match);
        filters.minExperience = exp.min;
        filters.maxExperience = exp.max;
        break;
      }
    }

    // Extract salary
    const salaryPatterns = [
      { pattern: /salary\s*(?:above|over|more\s*than)\s*(\d+)/i, extract: (match: RegExpMatchArray) => ({ min: parseInt(match[1]) * 1000, max: undefined }) },
      { pattern: /salary\s*(?:below|under|less\s*than)\s*(\d+)/i, extract: (match: RegExpMatchArray) => ({ min: undefined, max: parseInt(match[1]) * 1000 }) },
      { pattern: /(\d+)-(\d+)\s*(?:k|lakh|thousand)/i, extract: (match: RegExpMatchArray) => ({ min: parseInt(match[1]) * 1000, max: parseInt(match[2]) * 1000 }) }
    ];

    for (const pattern of salaryPatterns) {
      const match = query.match(pattern.pattern);
      if (match) {
        const salary = pattern.extract(match);
        if (salary.min !== undefined) filters.minSalary = salary.min;
        if (salary.max !== undefined) filters.maxSalary = salary.max;
        break;
      }
    }

    // Extract job type
    if (lowerQuery.includes('remote') || lowerQuery.includes('work from home')) {
      filters.workLocation = 'Work From Home';
    } else if (lowerQuery.includes('office') || lowerQuery.includes('onsite')) {
      filters.workLocation = 'Work From Office';
    }

    if (lowerQuery.includes('full time') || lowerQuery.includes('fulltime')) {
      filters.jobType = 'Full Time';
    } else if (lowerQuery.includes('part time') || lowerQuery.includes('parttime')) {
      filters.jobType = 'Part Time';
    } else if (lowerQuery.includes('contract')) {
      filters.jobType = 'Contract';
    }

    return filters;
  }
}
