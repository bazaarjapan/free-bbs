import { NextResponse } from "next/server";
import type { ZodSchema } from "zod";
import { ZodError } from "zod";

import { UploadError } from "@/lib/usecases/uploads";

export const ok = <T>(data: T, init?: ResponseInit) =>
  NextResponse.json(data, init);

export const handleApiError = (error: unknown) => {
  if (error instanceof UploadError) {
    return NextResponse.json(
      {
        error: error.code,
        message: error.message,
      },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "validation_error",
        details: error.flatten(),
      },
      { status: 422 },
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json(
      {
        error: "invalid_json",
        message: error.message,
      },
      { status: 400 },
    );
  }

  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: "internal_error",
        message: error.message,
      },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      error: "unknown_error",
    },
    { status: 500 },
  );
};

export const parseJson = async <T>(
  request: Request,
  schema: ZodSchema<T>,
): Promise<T> => {
  const data = await request.json();
  return schema.parse(data);
};
