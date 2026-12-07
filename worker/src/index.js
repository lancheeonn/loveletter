export default {
  async fetch(request, env) {
    const incomingUrl = new URL(request.url);

    // Block search engine crawlers on the custom domain
    if (incomingUrl.pathname === "/robots.txt") {
      return new Response("User-agent: *\nDisallow: /\n", {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=86400"
        }
      });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const origin = (env.GITHUB_PAGES_ORIGIN || "").replace(/\/+$/, "");
    if (!origin) {
      return new Response("GITHUB_PAGES_ORIGIN is not configured", { status: 500 });
    }

    const basePath = (env.GITHUB_PAGES_BASE_PATH || "").replace(/\/+$/, "");
    const cleanPath = incomingUrl.pathname === "/" ? "/index.html" : incomingUrl.pathname;
    const targetUrl = new URL(`${origin}${basePath}${cleanPath}${incomingUrl.search}`);

    const upstreamRequest = new Request(targetUrl.toString(), {
      method: request.method,
      headers: {
        "Accept": request.headers.get("Accept") || "*/*",
        "Accept-Encoding": request.headers.get("Accept-Encoding") || "gzip, br",
        "User-Agent": request.headers.get("User-Agent") || "Cloudflare-Worker"
      },
      redirect: "follow"
    });

    const upstreamResponse = await fetch(upstreamRequest);
    const headers = new Headers(upstreamResponse.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.delete("x-github-request-id");

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers
    });
  }
};
