import config from '../../config/app.config.js';

// S3-compatible object storage (AWS S3, Cloudflare R2, MinIO, Backblaze...). Requires @aws-sdk/client-s3.
let clientPromise;
async function getClient() {
  if (!clientPromise) {
    clientPromise = import('@aws-sdk/client-s3').then((sdk) => ({
      sdk,
      client: new sdk.S3Client({
        region: config.upload.s3.region || 'auto',
        endpoint: config.upload.s3.endpoint || undefined,
        forcePathStyle: Boolean(config.upload.s3.endpoint),
        credentials: config.upload.s3.accessKeyId ? { accessKeyId: config.upload.s3.accessKeyId, secretAccessKey: config.upload.s3.secretAccessKey } : undefined,
      }),
    }));
  }
  return clientPromise;
}

export default {
  name: 's3',
  async save({ key, buffer, mimeType }) {
    if (!config.upload.s3.bucket) throw new Error('S3_BUCKET is not configured');
    const { sdk, client } = await getClient();
    await client.send(new sdk.PutObjectCommand({
      Bucket: config.upload.s3.bucket, Key: key, Body: buffer, ContentType: mimeType,
      CacheControl: 'public, max-age=31536000, immutable', ContentDisposition: 'inline',
    }));
    return { key, url: this.urlFor(key) };
  },
  async delete(key) {
    const { sdk, client } = await getClient();
    await client.send(new sdk.DeleteObjectCommand({ Bucket: config.upload.s3.bucket, Key: key }));
  },
  urlFor: (key) => `${(config.upload.s3.publicUrl || '').replace(/\/$/, '')}/${key}`,
};
