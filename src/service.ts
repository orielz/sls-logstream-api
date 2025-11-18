import { findFilesByRepoAndTags, FileResult } from './common/s3-client';
import logger from './common/logger';

export interface RepoTagRequest {
  repo_name: string;
  tags: string[];
}

export interface GetFilesResponse {
  repo_name: string;
  tags: string[];
  files: FileResult[];
}

export const getFilesByReposAndTags = async (
  requests: RepoTagRequest[]
): Promise<GetFilesResponse[]> => {
  logger.info(`Fetching files for ${requests.length} repo(s)`, {
    repos: requests.map((r) => ({ repo: r.repo_name, tags: r.tags })),
  });

  const results: GetFilesResponse[] = [];

  // Process each repo request
  for (const request of requests) {
    const { repo_name, tags } = request;

    if (!repo_name) {
      results.push({
        repo_name: '',
        tags: [],
        files: [
          {
            repo_name: '',
            tags: [],
            key: '',
            filename: '',
            content: '',
            error: 'repo_name is required',
          },
        ],
      });
      continue;
    }

    if (!tags || tags.length === 0) {
      results.push({
        repo_name,
        tags: [],
        files: [
          {
            repo_name,
            tags: [],
            key: '',
            filename: '',
            content: '',
            error: 'At least one tag is required',
          },
        ],
      });
      continue;
    }

    try {
      const files = await findFilesByRepoAndTags(repo_name, tags);
      results.push({
        repo_name,
        tags,
        files,
      });
    } catch (error) {
      logger.error(`Error fetching files for repo: ${repo_name}`, error);
      results.push({
        repo_name,
        tags,
        files: [
          {
            repo_name,
            tags,
            key: '',
            filename: '',
            content: '',
            error: error.message,
          },
        ],
      });
    }
  }

  return results;
};
