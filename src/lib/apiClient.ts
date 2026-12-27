import "server-only";
import { cookies } from "next/headers";

export async function apiClient(
  endpoint: string,
  init: RequestInit = {},
  options: { includeCookies?: boolean } = {},
) {
  const { includeCookies = true } = options;

  const headers = new Headers(init.headers);

  if (includeCookies) {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore
      .getAll()
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join("; ");

    if (cookieHeader) {
      headers.set("Cookie", cookieHeader);
    }
  }

  const method = (init.method || "GET").toUpperCase();
  const hasBody = init.body !== undefined && init.body !== null;

  if (
    hasBody &&
    !headers.has("Content-Type") &&
    method !== "GET" &&
    method !== "HEAD"
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const baseUrl = process.env.API_URL || "http://localhost:5000/api/v1";
  const url = `${baseUrl}${endpoint}`;

  const res = await fetch(url, {
    ...init,
    headers,
  });

  return res.status >= 500 ? hideTechnicalError(res) : res;
}

// Some 500/502 responses carry internal details in `message`
// ("Transaction failed during <step>: <reason>"). The backend asks clients not
// to display those, so log them and pass on a generic message instead.
async function hideTechnicalError(res: Response) {
  const body = await res
    .clone()
    .json()
    .catch(() => null);

  if (!body?.message?.startsWith("Transaction failed during")) {
    return res;
  }

  console.error("Backend error:", res.status, body.message);

  return Response.json(
    { ...body, message: "Something went wrong. Please try again later." },
    { status: res.status },
  );
}
