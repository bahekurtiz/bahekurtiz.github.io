// 410 Gone for junk / spam URLs that were never pages on this site (GSC "Not found (404)" cleanup, owner 28 Dec 2026).
// 410 tells Google the URL is gone for good – no redirect (redirecting junk to real pages looks like a soft 404).
export const gone = () => new Response("410 Gone – this address was never a page on bahekurtiz.com.\n", {
  status: 410,
  headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "public, max-age=86400" },
});
