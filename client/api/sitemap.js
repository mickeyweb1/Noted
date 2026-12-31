
export default async function handler(_request, response) {
  const primaryApiBase = (
    process.env.SEO_API_URL ||
    process.env.VITE_API_URL ||
    ""
  ).replace(/\/+$/, "");

  const fallbackApiBase = (
    process.env.SEO_API_FALLBACK_URL ||
    process.env.VITE_API_FALLBACK_URL ||
    ""
  ).replace(/\/+$/, "");

  const apiBases = [...new Set(
    [primaryApiBase, fallbackApiBase].filter(Boolean)
  )];

  if (!apiBases.length) {
    response.status(503).send(
      "No Noted API backend is configured."
    );
    return;
  }

  let upstream = null;

  for (let index = 0; index < apiBases.length; index += 1) {
    try {
      const result = await fetch(
        `${apiBases[index]}/seo/sitemap.xml`,
        {
          headers: { Accept: "application/xml" },
          signal: AbortSignal.timeout(10000),
        }
      );

      if (
        result.status >= 500 &&
        index < apiBases.length - 1
      ) {
        continue;
      }

      upstream = result;
      break;
    } catch (error) {
      if (index === apiBases.length - 1) {
        console.error("Unable to retrieve Noted sitemap:", error);
      }
    }
  }

  if (!upstream) {
    response.status(502).send(
      "The sitemap service is temporarily unavailable."
    );
    return;
  }

  const body = await upstream.text();

  response
    .status(upstream.status)
    .setHeader(
      "Content-Type",
      upstream.headers.get("content-type") ||
        "application/xml; charset=utf-8"
    )
    .setHeader(
      "Cache-Control",
      "public, max-age=300, stale-while-revalidate=3600"
    )
    .send(body);
}
