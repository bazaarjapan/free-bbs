const REALM = 'NoticeBoard';

type BasicAuthSuccess = {
  authorized: true;
  username: string;
};

type BasicAuthFailure = {
  authorized: false;
  reason: string;
};

export type BasicAuthResult = BasicAuthSuccess | BasicAuthFailure;

export const verifyBasicAuth = (authorizationHeader?: string | null): BasicAuthResult => {
  const adminUser = process.env.ADMIN_USER;
  const adminPass = process.env.ADMIN_PASS;

  if (!adminUser || !adminPass) {
    return {
      authorized: false,
      reason: "環境変数 ADMIN_USER / ADMIN_PASS が設定されていません",
    };
  }

  if (!authorizationHeader || !authorizationHeader.startsWith("Basic ")) {
    return {
      authorized: false,
      reason: "Basic Auth ヘッダーが見つかりません",
    };
  }

  try {
    const credentials = Buffer.from(
      authorizationHeader.replace(/^Basic\s+/i, ""),
      "base64",
    )
      .toString("utf8")
      .split(":");

    const [username, password] = credentials;
    if (username === adminUser && password === adminPass) {
      return { authorized: true, username };
    }

    return {
      authorized: false,
      reason: "Basic Auth 資格情報が無効です",
    };
  } catch {
    return {
      authorized: false,
      reason: "Basic Auth ヘッダーを解析できませんでした",
    };
  }
};

export const buildUnauthorizedResponse = () => {
  return new Response("Unauthorized", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
    },
  });
};
