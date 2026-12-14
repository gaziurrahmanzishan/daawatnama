import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: ["/", "/designs", "/pricing"], disallow: ["/dashboard", "/for/", "/api/"] }] };
}
