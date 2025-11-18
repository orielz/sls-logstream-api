import { S3Client, GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { fromIni } from '@aws-sdk/credential-providers';
import { LOGSTREAM_S3_BUCKET } from './env';
import logger from './logger';

// Initialize S3 client with AWS profile support
// Use AWS_REGION or AWS_DEFAULT_REGION from environment, fallback to us-east-1
const awsProfile = process.env.AWS_PROFILE || 'linearb-dev-01';
const awsRegion = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1';
const s3Client = new S3Client({
  region: awsRegion,
  credentials: fromIni({ profile: awsProfile })
});

export interface FetchFileOptions {
  bucket: string;
  key: string;
}

export interface FileResult {
  repo_name: string;
  tags: string[];
  key: string;
  filename: string;
  content: string;
  error?: string;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export const fetchFileFromS3 = async (options: FetchFileOptions): Promise<string> => {
  const { bucket, key } = options;

  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key
    });

    const response = await s3Client.send(command);
    const bodyString = (await response.Body?.transformToString()) || '';

    logger.info(`Successfully fetched file from S3: ${bucket}/${key}`, {
      contentLength: response.ContentLength,
      contentType: response.ContentType
    });

    return bodyString;
  } catch (error) {
    logger.error(`Error fetching file from S3: ${bucket}/${key}`, error);
    throw new Error(`Failed to fetch file from S3: ${error.message}`);
  }
};

export const findFilesByRepoAndTags = async (
  repoName: string,
  tags: string[]
): Promise<FileResult[]> => {
  const bucket = LOGSTREAM_S3_BUCKET;
  const sanitizedRepo = sanitizeFileName(repoName);
  const prefix = `changelogs/`;
  const results: FileResult[] = [];

  try {
    // List all objects with the changelogs prefix
    const listCommand = new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix
    });

    const listResponse = await s3Client.send(listCommand);

    if (!listResponse.Contents || listResponse.Contents.length === 0) {
      logger.info(`No files found in S3 bucket: ${bucket} with prefix: ${prefix}`);
      return results;
    }

    // Filter objects that match the repo name and tags
    // Expected format: changelogs/{owner}/{repo}/{tag1}-{tag2}/{filename}.md
    const matchingObjects = listResponse.Contents.filter((object) => {
      if (!object.Key || !object.Key.endsWith('.md')) {
        return false;
      }

      const keyParts = object.Key.split('/');
      if (keyParts.length < 5) {
        return false;
      }

      // changelogs/{owner}/{repo}/{tag1}-{tag2}/{filename}.md
      const repoInKey = keyParts[2]; // changelogs/{owner}/{repo}/...
      if (sanitizeFileName(repoInKey) !== sanitizedRepo) {
        return false;
      }

      // Check if tags match
      const tagDir = keyParts[3]; // changelogs/{owner}/{repo}/{tag1}-{tag2}/
      
      if (tags.length === 0) {
        return true; // If no tags specified, return all files for this repo
      }

      if (tags.length === 1) {
        // Single tag: check if directory name contains the tag
        return tagDir.includes(sanitizeFileName(tags[0]));
      }

      // Multiple tags: check if directory matches the pattern {tag1}-{tag2}
      // Try all combinations of tags
      for (let i = 0; i < tags.length; i++) {
        for (let j = i + 1; j < tags.length; j++) {
          const tag1 = sanitizeFileName(tags[i]);
          const tag2 = sanitizeFileName(tags[j]);
          const expectedPattern1 = `${tag1}-${tag2}`;
          const expectedPattern2 = `${tag2}-${tag1}`;
          
          if (tagDir === expectedPattern1 || tagDir === expectedPattern2) {
            return true;
          }
        }
      }

      // Also check if any single tag matches
      return tags.some(tag => tagDir.includes(sanitizeFileName(tag)));
    });

    // Fetch content for matching files
    for (const object of matchingObjects) {
      if (!object.Key) {
        continue;
      }

      try {
        const contentString = await fetchFileFromS3({ bucket, key: object.Key });

        // Extract tags and filename from the key
        const keyParts = object.Key.split('/');
        const tagDir = keyParts[3] || '';
        const filename = keyParts[4] || '';
        const extractedTags = tagDir.split('-').filter(t => t.length > 0);

        results.push({
          repo_name: repoName,
          tags: extractedTags.length > 0 ? extractedTags : tags,
          key: object.Key,
          filename,
          content: contentString
        });
      } catch (error) {
        logger.error(`Error processing file: ${object.Key}`, error);
        const keyParts = object.Key.split('/');
        const filename = keyParts[4] || '';
        results.push({
          repo_name: repoName,
          tags,
          key: object.Key,
          filename,
          content: '',
          error: error.message
        });
      }
    }
  } catch (error) {
    logger.error(`Error searching for files in S3: ${repoName}`, error);
    results.push({
      repo_name: repoName,
      tags,
      key: '',
      filename: '',
      content: '',
      error: error.message
    });
  }

  return results;
};

