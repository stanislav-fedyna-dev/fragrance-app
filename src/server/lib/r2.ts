/**
 * Cloudflare R2 storage client.
 * Story 3.2 — AC #5
 *
 * File path pattern: listings/{listingId}/{uuid}.webp
 * Uses S3-compatible API via @aws-sdk/client-s3.
 */
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { env } from "~/env";
import { randomUUID } from "crypto";

let _r2Client: S3Client | null = null;

function getR2Client(): S3Client {
  if (_r2Client) return _r2Client;

  if (!env.R2_ENDPOINT || !env.R2_ACCESS_KEY || !env.R2_SECRET_KEY || !env.R2_BUCKET_NAME) {
    throw new Error(
      "R2 не налаштовано: перевірте R2_ENDPOINT, R2_ACCESS_KEY, R2_SECRET_KEY, R2_BUCKET_NAME",
    );
  }

  _r2Client = new S3Client({
    region: "auto",
    endpoint: env.R2_ENDPOINT,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY,
      secretAccessKey: env.R2_SECRET_KEY,
    },
  });
  return _r2Client;
}

/**
 * Upload a buffer to R2 storage.
 * @returns Public URL for the uploaded object.
 */
export async function uploadToR2(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<string> {
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return `${env.R2_PUBLIC_URL}/${key}`;
}

/**
 * Delete an object from R2 storage.
 */
export async function deleteFromR2(key: string): Promise<void> {
  await getR2Client().send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
    }),
  );
}

/**
 * Generate a unique storage key for a listing image.
 * Pattern: listings/{listingId}/{uuid}.webp
 */
export function generateImageKey(listingId: string): string {
  return `listings/${listingId}/${randomUUID()}.webp`;
}
