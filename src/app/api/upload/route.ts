import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { auth } from "~/server/auth";
import { env } from "~/env";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

/**
 * Lazily initialised S3 client — only created when R2 env vars are present.
 * Avoids crash at module load time when R2 is not configured.
 */
function getS3Client() {
  if (!env.R2_ENDPOINT || !env.R2_ACCESS_KEY || !env.R2_SECRET_KEY) {
    return null;
  }
  return new S3Client({
    region: "auto",
    endpoint: env.R2_ENDPOINT,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY,
      secretAccessKey: env.R2_SECRET_KEY,
    },
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Validate R2 configuration
  const s3 = getS3Client();
  if (!s3 || !env.R2_BUCKET_NAME || !env.R2_PUBLIC_URL) {
    return Response.json(
      { error: "Файлове сховище не налаштовано. Зверніться до адміністратора." },
      { status: 503 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return Response.json(
      { error: "Підтримуються JPG, PNG, WebP, PDF" },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (buffer.length > MAX_FILE_SIZE) {
    return Response.json(
      { error: "Максимальний розмір 10МБ" },
      { status: 400 },
    );
  }

  const key = `seller-docs/${session.user.id}/${Date.now()}-${file.name}`;

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      }),
    );
  } catch (err) {
    console.error("[R2 Upload Error]", err);
    return Response.json(
      { error: "Помилка завантаження файлу. Спробуйте ще раз." },
      { status: 500 },
    );
  }

  // Use public CDN URL (not the S3 API endpoint)
  const url = `${env.R2_PUBLIC_URL}/${key}`;
  return Response.json({ url, key });
}
