import { createLogger } from '@linearb/linode-logger';
import { ENV } from './env';

const app = 'sls-logstream-api';

/*
errors outside lambda requests (on init), wont have aws RequestId in context
 */
export default createLogger({
  app,
  environment: ENV,
  DD_API_KEY: '',
  consoleLevel: 'info'
});



