#!/bin/bash

# Test script for the logstream API
# Make sure serverless offline is running on port 3199

echo "Testing GET /health endpoint..."
curl -X GET http://localhost:3199/api/v1/logstream/health
echo -e "\n\n"

echo "Testing POST /get-changelog endpoint..."
curl -X POST http://localhost:3199/api/v1/logstream/get-changelog \
  -H "Content-Type: application/json" \
  -d '[
    {
      "repo_name": "gitstream-sls-pipeline",
      "tags": ["0.3.920", "0.3.930"]
    }
  ]'
echo -e "\n"



