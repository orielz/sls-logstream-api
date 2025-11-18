# sls-logstream-api

Serverless service for fetching file content from S3 buckets.

## Overview

This service provides a REST API endpoint to fetch file content from S3 buckets. It's built using:
- AWS Lambda
- API Gateway
- Express.js (via serverless-express)
- AWS SDK v3 for S3

## Dependencies

- [Serverless](https://github.com/serverless/serverless)
- Node.js v22.11.0
- AWS SDK v3

Install Serverless via npm:
```
nvm use v22.11.0
npm install -g serverless
npm i
```

## API Endpoints

### Health Check
```
GET /api/v1/logstream/health
```

### Fetch Files from S3 by Repo and Tags
```
POST /api/v1/logstream/get-changelog
```

**Request Body:**
```json
[
  {
    "repo_name": "gitstream-sls-pipeline",
    "from_tag": "0.3.920",
    "to_tag": "0.3.930"
  },
  {
    "repo_name": "another-repo",
    "from_tag": "v1.0.0",
    "to_tag": "v1.0.1"
  }
]
```

**Response:**
```json
[
  {
    "repo_name": "gitstream-sls-pipeline",
    "from_tag": "0.3.920",
    "to_tag": "0.3.930",
    "files": [
      {
        "repo_name": "gitstream-sls-pipeline",
        "tags": ["0.3.920", "0.3.930"],
        "key": "changelogs/linear-b/gitstream-sls-pipeline/0.3.920-0.3.930/client.md",
        "filename": "client.md",
        "content": "# Changelog content for client..."
      },
      {
        "repo_name": "gitstream-sls-pipeline",
        "tags": ["0.3.920", "0.3.930"],
        "key": "changelogs/linear-b/gitstream-sls-pipeline/0.3.920-0.3.930/developer.md",
        "filename": "developer.md",
        "content": "# Changelog content for developer..."
      }
    ]
  },
  {
    "repo_name": "another-repo",
    "from_tag": "v1.0.0",
    "to_tag": "v1.0.1",
    "files": [
      {
        "repo_name": "another-repo",
        "tags": ["v1.0.0", "v1.0.1"],
        "key": "changelogs/owner/another-repo/v1.0.0-v1.0.1/client.md",
        "filename": "client.md",
        "content": "# Changelog content..."
      }
    ]
  }
]
```

**Notes:**
- The API accepts an array of repo requests
- Each request must have `from_tag` and `to_tag` fields
- The API searches for files matching the pattern `{from_tag}-{to_tag}` in S3
- Files are expected to be in S3 at: `changelogs/{owner}/{repo}/{from_tag}-{to_tag}/{filename}.md`
- Returns all `.md` files found for the matching tag range
- Content is returned as markdown text (not parsed JSON)

## Development

### Build
```bash
npm run build
```

### Run Tests
```bash
npm test
```

### Run Locally
```bash
serverless offline --stage local
```

The API will be available at `http://localhost:3199`

## Deployment

### Deploy to dev-01
```bash
sls deploy --aws-profile linearb-dev-01 --stage dev-01 --verbose
```

### Deploy to prod
```bash
sls deploy --aws-profile linearb-prod --stage prod --verbose
```

### Undeploy
```bash
serverless remove --aws-profile linearb-dev-01 --stage dev-01
```

### View Logs
```bash
sls logs -f sls-logstream-api --region us-east-2 --stage dev-01 --aws-profile linearb-dev-01 --startTime 1h
```

## Configuration

Configuration files are stored in the `config/` directory:
- `config.<stage>.json` - Environment-specific configuration
- `ssm.<stage>.yml` - SSM parameter mappings

## Project Structure

```
src/
  common/          # Shared utilities
    env.ts         # Environment variables
    logger.ts      # Logger configuration
    s3-client.ts   # S3 client wrapper
  controller.ts    # Express routes
  service.ts       # Business logic
  app.ts           # Express app setup
  handler.ts       # Lambda handler
config/            # Stage-specific configs
```

