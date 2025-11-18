'use strict';

// package requirements
const express = require('express');
const bodyParser = require('body-parser');
import { handleErrors } from '@linearb/linode-common';
import logger from './common/logger';

import { getCurrentInvoke } from '@vendia/serverless-express';
import { logstreamRouter } from './controller';

// initialize app
export const app = express();

app.use(
  bodyParser.json({
    type: 'application/json',
    limit: '5mb'
  })
);
app.use(function (req, res, next) {
  const { event = {}, context = {} } = getCurrentInvoke();
  req.headers['x-request-id'] = `${context.awsRequestId}`;
  next();
});

app.use(bodyParser.urlencoded({ extended: true }));

logger.embed(app);

// configure routes, prefix is using serverless with api/v1/logstream/{proxy*}"
app.use(logstreamRouter);

// global error handling
handleErrors(app, logger, null);



