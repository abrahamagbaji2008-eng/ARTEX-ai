interface Env {
  ARTEX_API_ORIGIN: string;
}

/**
 * Same-origin API proxy for the static Next.js export on Cloudflare Pages.
 *
 * Keeps the existing web client on /api/*, forwards request bodies and auth
 * headers to the Go API, and returns the upstream body as a stream so
 * Server-Sent Events are not buffered by an application-level proxy.
 */
export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  const configuredOrigin = env.ARTEX_API_ORIGIN?.trim();
  if (!configuredOrigin) {
    return Response.json(
      { error: "The ARTEX API origin has not been configured." },
      { status: 503 },
    );
  }

  let origin: URL;
  try {
    origin = new URL(configuredOrigin);
  } catch {
    return Response.json(
      { error: "The ARTEX API origin is invalid." },
      { status: 500 },
    );
  }

  if (origin.protocol !== "https:") {
    return Response.json(
      { error: "The ARTEX API origin must use HTTPS." },
      { status: 500 },
    );
  }

  const incoming = new URL(request.url);
  const upstream = new URL(
    `${incoming.pathname}${incoming.search}`,
    origin.origin,
  );

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("cf-connecting-ip");
  headers.delete("cf-ray");
  headers.delete("x-forwarded-host");

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  try {
    const response = await fetch(new Request(upstream, init));
    // Do not read response.text()/json(): preserve streaming API responses.
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  } catch {
    return Response.json(
      { error: "The ARTEX API is temporarily unreachable." },
      { status: 502 },
    );
  }
};
