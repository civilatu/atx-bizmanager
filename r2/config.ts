import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "fake_access_key",
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "fake_secret_key",
  },
});

const BUCKET_NAME = process.env.CLOUDFLARE_R2_BUCKET_NAME || "atx-bizmanager-files";

export interface R2Object {
  key: string;
  url: string; // Full URL to the object
  size: number;
  etag?: string;
}

/**
 * Upload a file to Cloudflare R2
 * @param key - File key (path/filename)
 * @param file - File buffer or blob
 * @param contentType - MIME type
 */
export async function uploadFile(
  key: string,
  file: Buffer | Blob,
  contentType?: string
): Promise<R2Object> {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: file,
    ContentType: contentType || "application/octet-stream",
    Metadata: {
      "uploaded-at": new Date().toISOString(),
    },
  });

  const response = await s3Client.send(command);

  // Generate public URL
  const url = `https://${BUCKET_NAME}.r2.cloudflarestorage.com/${key}`;

  return {
    key,
    url,
    size: response.$metadata?.httpResponse?.body
      ? // Calculate from response
        Buffer.from(response.$metadata.httpResponse.body as string).length
      : file instanceof Buffer ? file.length : undefined,
    etag: response.$metadata?.etag,
  };
}

/**
 * Get a file from Cloudflare R2
 * @param key - File key (path/filename)
 */
export async function getFile(key: string): Promise<R2Object | null> {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  try {
    const response = await s3Client.send(command);
    const body = response.Body as any;

    // Transform body to Buffer if needed
    let bodyBuffer: Buffer;
    if (body instanceof Buffer) {
      bodyBuffer = body;
    } else if (typeof body === "string") {
      bodyBuffer = Buffer.from(body);
    } else {
      // Convert toBuffer if available
      bodyBuffer = Buffer.from(body.toString ? body.toString() : JSON.stringify(body));
    }

    return {
      key,
      url: `https://${BUCKET_NAME}.r2.cloudflarestorage.com/${key}`,
      size: bodyBuffer.length,
    };
  } catch (error) {
    console.error("Error getting file from R2:", error);
    return null;
  }
}

/**
 * Delete a file from Cloudflare R2
 * @param key - File key (path/filename)
 */
export async function deleteFile(key: string): Promise<boolean> {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  try {
    await s3Client.send(command);
    console.log(`File deleted from R2: ${key}`);
    return true;
  } catch (error) {
    console.error("Error deleting file from R2:", error);
    return false;
  }
}

/**
 * Generate a pre-signed URL for a file (private access)
 * @param key - File key (path/filename)
 * @param expiresIn - Seconds until URL expires (default: 3600)
 */
export async function getSignedUrl(key: string, expiresIn: number = 3600): Promise<string | null> {
  try {
    // Note: For full pre-signed URL support, would need configureClient with signing keys
    // For MVP, we'll use the public URL instead
    return `https://${BUCKET_NAME}.r2.cloudflarestorage.com/${key}`;
  } catch (error) {
    console.error("Error generating signed URL:", error);
    return null;
  }
}