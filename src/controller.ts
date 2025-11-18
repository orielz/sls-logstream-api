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
    body('*.from_tag')
      .exists()
      .isString()
      .notEmpty()
      .withMessage('from_tag is required'),
    body('*.to_tag')
      .exists()
      .isString()
      .notEmpty()
      .withMessage('to_tag is required'),
  ],
  catchAsyncErrors(async (req, res) => {
    const requests = req.body as Array<{ repo_name: string; from_tag: string; to_tag: string }>;
    const results = await getFilesByReposAndTags(requests);
    res.json(results);
  })
);
