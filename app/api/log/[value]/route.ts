import type { NextRequest } from 'next/server'

const MAX_LENGTH = 256

/**
 * GET /api/log/<random-string>
 *
 * Accepts an arbitrary string as a path param and logs it on the server.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ value: string }> },
) {
  const { value } = await params

  // Decode, then strip control characters (CR/LF included) so a crafted
  // value cannot forge extra log lines, and cap the length.
  const decoded = decodeURIComponent(value)
  const safeValue = decoded
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .slice(0, MAX_LENGTH)

  console.log(
    `[v0] /api/log received value=${JSON.stringify(safeValue)} length=${decoded.length} at=${new Date().toISOString()}`,
  )

  // Hold the request for 3 seconds so load tests keep the connection open.
  await new Promise((resolve) => setTimeout(resolve, 3000))

  return Response.json(
    {
      ok: true,
      logged: safeValue,
      truncated: decoded.length > MAX_LENGTH,
      receivedAt: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
