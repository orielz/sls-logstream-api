import { Router } from 'express';
import { body } from 'express-validator';
import { catchAsyncErrors } from '@linearb/linode-common';
import { getFilesByReposAndTags } from './service';

export const logstreamRouter = Router();

logstreamRouter.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

logstreamRouter.post(
  '/get-changelog',
  [
    body().isArray().withMessage('Body must be an array'),
    body('*.repo_name')
      .exists()
      .isString()
      .notEmpty()
      .withMessage('repo_name is required'),
    body('*.tags').exists().isArray().withMessage('tags must be an array'),
    body('*.tags.*')
      .isString()
      .notEmpty()
      .withMessage('Each tag must be a non-empty string'),
  ],
  catchAsyncErrors(async (req, res) => {
    const requests = req.body as Array<{ repo_name: string; tags: string[] }>;
    const results = await getFilesByReposAndTags(requests);
    res.json(results);
  })
);
