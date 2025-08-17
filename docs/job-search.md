# Job Search System

Perplexica now includes a powerful job search engine that integrates with your existing Qdrant vector database containing job embeddings and metadata.

## 🚀 Features

- **Vector-based job search** using semantic similarity
- **Advanced filtering** by location, skills, experience, salary, company, etc.
- **AI-powered query understanding** to extract search intent and filters
- **Real-time search results** with streaming responses
- **Job tracking** - save, apply, and view job details
- **Search history** - track your job search patterns

## 🔧 Setup

### 1. Environment Variables

Add these to your `.env.local` file:

```bash
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=your_qdrant_api_key_here
```

### 2. Database Schema

The system automatically creates these tables:
- `job_searches` - Track job search queries and results
- `job_applications` - Track job applications and status

## 🎯 Search Modes

### General Job Search
- **Mode**: `generalJobSearch`
- **Description**: Search all jobs with intelligent filtering
- **Best for**: General job hunting

### Skills-Based Search
- **Mode**: `skillBasedSearch`
- **Description**: Focus on specific technical skills and technologies
- **Best for**: Finding jobs matching your skill set

### Location-Based Search
- **Mode**: `locationBasedSearch`
- **Description**: Search jobs in specific cities, states, or remote
- **Best for**: Geographic job hunting

### Company Search
- **Mode**: `companySearch`
- **Description**: Find jobs at specific companies
- **Best for**: Targeting particular organizations

### Recent Jobs
- **Mode**: `recentJobs`
- **Description**: Find recently posted job opportunities
- **Best for**: Fresh job openings

## 💬 Usage Examples

### Basic Job Search
```
User: "Find software engineer jobs in San Francisco"
System: Searches for software engineer positions in SF with vector similarity
```

### Skills-Based Search
```
User: "I'm looking for Python and React developer positions"
System: Extracts skills and finds jobs matching Python + React requirements
```

### Advanced Filtering
```
User: "Senior data scientist roles with $150k+ salary, remote work"
System: Applies multiple filters: senior level, salary range, remote preference
```

## 🗄️ Qdrant Collection Structure

Your `job_embeddings` collection should contain:

```json
{
  "id": "job_123",
  "vector": [0.1, 0.2, 0.3, ...], // Job description embedding
  "payload": {
    "title": "Senior Software Engineer",
    "company": "Tech Corp",
    "location": "San Francisco, CA",
    "description": "Job description text...",
    "requirements": ["Python", "React", "AWS"],
    "skills": ["Python", "React", "AWS", "Docker"],
    "experience": "senior",
    "salary": {"min": 120000, "max": 180000},
    "jobType": "full-time",
    "remote": true,
    "postedAt": "2024-01-15T00:00:00Z",
    "applicationUrl": "https://company.com/apply"
  }
}
```

## 🔍 Search Process

1. **Query Processing**: AI extracts search intent and filters
2. **Vector Generation**: Query is converted to embedding vector
3. **Qdrant Search**: Vector similarity search with metadata filtering
4. **Result Ranking**: Jobs ranked by relevance score
5. **AI Response**: Helpful summary with job highlights
6. **Streaming**: Real-time results to user interface

## 🎨 Customization

### Adding New Search Modes

1. Create new prompt in `src/lib/prompts/jobSearchPrompts.ts`
2. Add to `src/lib/search/index.ts`
3. Update UI components as needed

### Modifying Filters

Edit `JobSearchService.buildQdrantFilters()` to add new filter types.

### Custom Prompts

Modify the AI prompts in `jobSearchPrompts.ts` to change how the system interprets queries.

## 📊 Analytics

The system tracks:
- Search queries and filters used
- Number of results found
- Search patterns and trends
- Job application status

## 🚨 Troubleshooting

### Common Issues

1. **No results found**: Check Qdrant connection and collection name
2. **Filter not working**: Verify metadata field names in Qdrant
3. **Slow search**: Check vector dimension and collection size

### Debug Mode

Enable debug logging by setting:
```bash
DEBUG=job-search:*
```

## 🔮 Future Enhancements

- **Job recommendations** based on search history
- **Salary insights** and market analysis
- **Company reviews** integration
- **Application tracking** dashboard
- **Email alerts** for new matching jobs
- **Resume optimization** suggestions

## 📞 Support

For issues or questions about the job search system, check:
1. Qdrant connection and collection status
2. Environment variable configuration
3. Database schema and migrations
4. AI model availability and configuration 