import { findFilesByRepoAndTags, FileResult } from './common/s3-client';
import logger from './common/logger';

export interface RepoTagRequest {
  repo_name: string;
  from_tag: string;
  to_tag: string;
}

export interface GetFilesResponse {
  repo_name: string;
  from_tag: string;
  to_tag: string;
  files: FileResult[];
}

export const getFilesByReposAndTags = async (
  requests: RepoTagRequest[]
): Promise<GetFilesResponse[]> => {
  logger.info(`Fetching files for ${requests.length} repo(s)`, {
    repos: requests.map((r) => ({ repo: r.repo_name, from_tag: r.from_tag, to_tag: r.to_tag })),
  });

  const results: GetFilesResponse[] = [];

  // Process each repo request
  for (const request of requests) {
    const { repo_name, from_tag, to_tag } = request;

    if (!repo_name) {
      results.push({
        repo_name: '',
        from_tag: '',
        to_tag: '',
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

    if (!from_tag || !to_tag) {
      results.push({
        repo_name,
        from_tag: from_tag || '',
        to_tag: to_tag || '',
        files: [
          {
            repo_name,
            tags: [],
            key: '',
            filename: '',
            content: '',
            error: 'from_tag and to_tag are required',
          },
        ],
      });
      continue;
    }

    try {
      const files = await findFilesByRepoAndTags(repo_name, [from_tag, to_tag]);
      results.push({
        repo_name,
        from_tag,
        to_tag,
        files,
      });
    } catch (error) {
      logger.error(`Error fetching files for repo: ${repo_name}`, error);
      results.push({
        repo_name,
        from_tag,
        to_tag,
        files: [
          {
            repo_name,
            tags: [from_tag, to_tag],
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
