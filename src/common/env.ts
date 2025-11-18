// dotenv will take by default from root project .env file
// it wont override exiting variables
import * as dotenv from 'dotenv';
const envFile = process.env['NODE_ENV'] === 'test' ? '.env-ci' : '.env';
const parsed = dotenv.config({ path: envFile });

function getEnv(varName, defaultValue?) {
  let envVariable = process.env[varName];
  if (!envVariable && defaultValue === undefined) {
    throw new Error(`environment variable ${varName} is undefined`);
  }

  return envVariable || defaultValue;
}

/**
 * The current environment
 */
export const ENV = getEnv('ENV');

/**
 * console logging level
 */
export const CONSOLE_LOGGING_LEVEL = getEnv('CONSOLE_LOGGING_LEVEL', 'info');

/**
 * remote (DD) logging level
 */
export const REMOTE_LOGGING_LEVEL = getEnv('REMOTE_LOGGING_LEVEL', 'info');

/**
 * AWS default region name (optional, will use AWS_REGION or Lambda region if not set)
 */
export const AWS_DEFAULT_REGION = getEnv('AWS_DEFAULT_REGION', process.env.AWS_REGION || 'us-east-1');

/**
 * Default S3 bucket for logstream files
 */
export const LOGSTREAM_S3_BUCKET = getEnv('LOGSTREAM_S3_BUCKET', '');



