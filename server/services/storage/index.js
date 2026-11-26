import config from '../../config/app.config.js';
import local from './local.storage.js';
import s3 from './s3.storage.js';

/** Storage abstraction: save({key,buffer,mimeType}) / delete(key) / urlFor(key). Selected by STORAGE_DRIVER. */
export const storage = config.upload.driver === 's3' ? s3 : local;
export default storage;
