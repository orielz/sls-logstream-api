import logger from './common/logger';
const serverlessExpress = require('@vendia/serverless-express');
import { getCurrentInvoke } from '@vendia/serverless-express';

// global variable server to keep hot in lambda
// server is set at the first call and reused then
// cache also db conn if any (such as postgres)
// https://github.com/vendia/serverless-express/issues/351
//https://github.com/vendia/serverless-express/issues/414
let server;

const log = {
  info(message, additional) {
    logger.info(message, additional);
  },
  debug(message, additional) {},
  error(message, additional) {
    logger.error(message, additional);
  }
};

function exitHandler(options: any, err: any) {
  const { event, context } = getCurrentInvoke();
  logger.info(`request id ${context?.awsRequestId}, exitHandler: `, context);
  if (options.cleanup && server && server.close) {
    server.close();
  }
  if (err) {
    logger.error(err);
  }
  if (options.exit) process.exit(1);
}

process.on('uncaughtException', exitHandler.bind(null, { exit: true }));

import { app } from './app';

export const handler = (event, context) => {
  event.awsRequestId = `${context.awsRequestId}`;
  logger.info('got event', event);

  if (server) {
    return server(event, context);
  }
  // can init db connections etc here
  server = serverlessExpress({ app, log });

  return server(event, context);
};



