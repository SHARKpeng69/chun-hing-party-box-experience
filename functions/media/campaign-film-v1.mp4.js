// Pages static delivery can return the full asset for Range requests.
// Serve a single byte range for cold playback and seeking.
export async function onRequest({request, env}) {
  const headers = new Headers(request.headers);
  const range = headers.get('range');
  headers.delete('range');
  const asset = await env.ASSETS.fetch(new Request(request, {headers}));
  if (!range || request.method !== 'GET' || !asset.ok) return asset;
  const bytes = await asset.arrayBuffer();
  const size = bytes.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  let start = Number(match?.[1] || 0);
  let end = match?.[2] ? Number(match[2]) : size - 1;
  if (match && !match[1] && match[2]) {
    start = Math.max(0, size - Number(match[2]));
    end = size - 1;
  }
  const outputHeaders = new Headers(asset.headers);
  outputHeaders.set('Accept-Ranges', 'bytes');
  if (!match || (!match[1] && !match[2]) || start >= size || end < start) {
    outputHeaders.set('Content-Range', `bytes */${size}`);
    outputHeaders.delete('Content-Length');
    return new Response(null, {status: 416, headers: outputHeaders});
  }
  end = Math.min(end, size - 1);
  outputHeaders.set('Content-Range', `bytes ${start}-${end}/${size}`);
  outputHeaders.set('Content-Length', String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), {status: 206, headers: outputHeaders});
}
