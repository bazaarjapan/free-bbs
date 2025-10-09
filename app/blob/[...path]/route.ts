import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import mime from "mime-types";

const LOCAL_ROOT = path.join(process.cwd(), ".data/blob-store");

type RouteParams = {
  path: string[];
};

type RouteContext = {
  params: RouteParams | Promise<RouteParams>;
};

const resolveParams = (
  params: RouteContext["params"],
): Promise<RouteParams> => {
  return Promise.resolve(params);
};

export async function GET(_request: Request, context: RouteContext) {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "NOT_AVAILABLE" }, { status: 404 });
  }

  const { path: pathSegments } = await resolveParams(context.params);

  const filePath = path.join(LOCAL_ROOT, ...pathSegments);

  try {
    const buffer = await readFile(filePath);
    const contentType = mime.lookup(filePath) || "application/octet-stream";
    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength,
    ) as ArrayBuffer;
    return new NextResponse(arrayBuffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
}
