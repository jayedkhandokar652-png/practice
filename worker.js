// Serves the mp3 files with proper HTTP Range support (needed so phones can jump to the middle of a long recording).
// Everything else is served directly by Workers Assets.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!/\.mp3$/i.test(url.pathname)) return env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

    const res = await env.ASSETS.fetch(new Request(url.toString(), { method: "GET" }));
    if (res.status !== 200) return res;
    const buf = await res.arrayBuffer();
    const size = buf.byteLength;
    const base = {
      "Content-Type": "audio/mpeg",
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400",
      "Access-Control-Allow-Origin": "*",
    };

    const m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get("Range") || "").trim());
    if (!m || (m[1] === "" && m[2] === "")) {
      return new Response(request.method === "HEAD" ? null : buf, { status: 200, headers: { ...base, "Content-Length": String(size) } });
    }
    let start, end;
    if (m[1] === "") { const n = Math.min(parseInt(m[2], 10), size); start = size - n; end = size - 1; }
    else { start = parseInt(m[1], 10); end = m[2] === "" ? size - 1 : Math.min(parseInt(m[2], 10), size - 1); }
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { ...base, "Content-Range": `bytes */${size}` } });
    }
    const body = request.method === "HEAD" ? null : buf.slice(start, end + 1);
    return new Response(body, {
      status: 206,
      headers: { ...base, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  },
};
