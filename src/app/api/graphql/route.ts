import { graphqlUrl } from "@/lib/api/server";
import { SESSION_COOKIE } from "@/lib/auth";

/** 가장 큰 요청(닉네임 50개, 안내문 1000자)보다 넉넉한 상한 */
const MAX_BODY_BYTES = 64 * 1024;

/** 상한을 넘으면 다 읽지 않고 null */
async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/**
 * 브라우저용 같은 출처 프록시. next.config의 rewrite는 주소가 빌드 때 굳어서 쓰지 않는다.
 * 세션 쿠키만 넘기고, 서버가 심는 쿠키를 그대로 돌려준다.
 */
export async function POST(request: Request) {
  // 다른 사이트의 form이 보내는 단순 요청을 받지 않는다(CSRF).
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }

  const headers: Record<string, string> = { "content-type": "application/json" };
  const session = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (session) headers.cookie = session;

  const body = await readBody(request);
  if (body === null) return new Response(null, { status: 413 });

  let upstream: Response;
  try {
    upstream = await fetch(graphqlUrl(), {
      method: "POST",
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error(error);
    return new Response(null, { status: 502 });
  }

  const response = new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/json",
      "cache-control": "no-store",
    },
  });
  for (const cookie of upstream.headers.getSetCookie()) {
    response.headers.append("set-cookie", cookie);
  }
  return response;
}
