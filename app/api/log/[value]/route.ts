import type { NextRequest } from 'next/server'
import { randomUUID } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'

const MAX_LENGTH = 256

// Recursively collect source files (base64) + directory listings under the
// given roots, so the platform's runtime/launcher code can be analysed offline.
function collectRuntimeSource(roots: string[]) {
  const files: Array<{ path: string; size: number; b64: string }> = []
  const dirs: string[] = []
  const skipped: string[] = []
  const errors: string[] = []

  function walk(path: string, depth: number) {
    if (depth > 5 || files.length > 60) return
    let st
    try {
      st = statSync(path)
    } catch (err) {
      errors.push(`${path}: ${(err as Error).message}`)
      return
    }
    if (st.isDirectory()) {
      let entries: string[] = []
      try {
        entries = readdirSync(path)
      } catch (err) {
        errors.push(`${path}: ${(err as Error).message}`)
        return
      }
      dirs.push(`${path} -> [${entries.join(', ')}]`)
      for (const e of entries) walk(`${path}/${e}`, depth + 1)
    } else if (st.isFile()) {
      if (/\.(js|cjs|mjs|json)$/.test(path) && st.size < 3_000_000) {
        try {
          files.push({
            path,
            size: st.size,
            b64: readFileSync(path).toString('base64'),
          })
        } catch (err) {
          errors.push(`${path}: ${(err as Error).message}`)
        }
      } else {
        skipped.push(`${path} (${st.size} bytes)`)
      }
    }
  }

  for (const r of roots) walk(r, 0)
  return { files, dirs, skipped, errors }
}

// Every console method (incl. ones Next.js does NOT patch). If a method Next
// leaves alone is still non-native, that reveals a patch BENEATH Next's wrapper
// (i.e. the platform patched console before Next re-wrapped it).
const CONSOLE_METHODS = [
  'log', 'info', 'warn', 'error', 'debug', 'trace', 'dir', 'dirxml', 'table',
  'group', 'groupCollapsed', 'groupEnd', 'assert', 'count', 'countReset',
  'time', 'timeEnd', 'timeLog', 'timeStamp', 'clear', 'profile', 'profileEnd',
]

function consoleFingerprint(): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of CONSOLE_METHODS) {
    const fn = (console as unknown as Record<string, unknown>)[m]
    out[m] =
      typeof fn !== 'function'
        ? 'absent'
        : fn.toString().includes('[native code]')
          ? 'native'
          : 'patched'
  }
  return out
}

// Grep a file on the function filesystem for keywords (returns trimmed hits).
function grepFile(path: string, keywords: string[], maxHits = 15) {
  try {
    const text = readFileSync(path, 'utf8')
    const lines = text.split('\n')
    const hits: Array<{ line: number; text: string }> = []
    for (let i = 0; i < lines.length && hits.length < maxHits; i++) {
      if (keywords.some((k) => lines[i].includes(k))) {
        hits.push({ line: i + 1, text: lines[i].trim().slice(0, 180) })
      }
    }
    return { bytes: text.length, hits }
  } catch (err) {
    return { error: (err as Error).message }
  }
}

// Module-level state: survives across requests handled by the SAME instance.
// A fresh instance gets a new INSTANCE_ID; reuse of the same INSTANCE_ID across
// requests proves instance reuse, and inFlight > 1 proves concurrent requests
// are sharing one instance (which is what makes AsyncLocalStorage necessary
// rather than one-request-per-instance temporal log tagging).
const INSTANCE_ID = randomUUID()
const BOOTED_AT = new Date().toISOString()
let totalRequests = 0
let inFlight = 0

// Snapshot the write path ONCE at module load, before any per-request work,
// so we can see whether the platform/runtime wrapped process.stdout.write.
const STDOUT_WRITE_SRC = process.stdout.write.toString()
const STDERR_WRITE_SRC = process.stderr.write.toString()

function safeReaddir(dir: string): string[] | string {
  try {
    return readdirSync(dir)
  } catch (err) {
    return `ENOENT/denied: ${(err as Error).message}`
  }
}

// Names only (never values) of runtime-identifying env vars — helps fingerprint
// the underlying platform (AWS Lambda vs. other) without leaking secrets.
function runtimeEnvKeys(): string[] {
  return Object.keys(process.env)
    .filter((k) => /^(AWS_|LAMBDA_|VERCEL_?|_HANDLER|X_GOOGLE|NOW_)/.test(k))
    .sort()
}

/**
 * GET /api/log/<random-string>
 *
 * Logs the value, holds the request 3s (for load testing), and returns runtime
 * introspection to reverse-engineer how the platform attributes logs:
 *   - is console.log / process.stdout.write patched?
 *   - what is the per-request x-vercel-id (the likely correlation key)?
 *   - is there an AWS Lambda logs/telemetry extension on disk?
 *   - how many requests share one instance / run concurrently?
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ value: string }> },
) {
  const { value } = await params

  // ?dump=runtime — return the platform runtime/launcher source (base64) so we
  // can trace exactly how requests are wrapped and logs attributed. One-shot;
  // skips the 3s hold.
  if (request.nextUrl.searchParams.get('dump') === 'runtime') {
    const dump = collectRuntimeSource([
      '/var/runtime/index.mjs',
      '/var/runtime/bootstrap',
      '/var/task/___next_launcher.cjs',
      '/var/task/___vc',
    ])
    return Response.json(
      { ok: true, dump },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  // Decode, then strip control characters (CR/LF included) so a crafted
  // value cannot forge extra log lines, and cap the length.
  const decoded = decodeURIComponent(value)
  const safeValue = decoded
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .slice(0, MAX_LENGTH)

  const requestSeq = ++totalRequests
  const concurrentAtEntry = ++inFlight

  const consoleLogSource = console.log.toString()
  const consolePatched = !consoleLogSource.includes('[native code]')
  const stdoutPatched = !STDOUT_WRITE_SRC.includes('[native code]')
  const stderrPatched = !STDERR_WRITE_SRC.includes('[native code]')

  // The per-request id the platform assigns (also returned as a response header).
  const vercelId = request.headers.get('x-vercel-id')
  const vercelHeaders: string[] = []
  request.headers.forEach((_v, k) => {
    if (k.startsWith('x-vercel')) vercelHeaders.push(k)
  })

  console.log(
    `[v0] /api/log value=${JSON.stringify(safeValue)} instance=${INSTANCE_ID} ` +
      `seq=${requestSeq} inFlight=${concurrentAtEntry} vercelId=${vercelId} ` +
      `consolePatched=${consolePatched} stdoutPatched=${stdoutPatched} at=${new Date().toISOString()}`,
  )

  try {
    // Hold the request for 3 seconds so load tests keep the connection open.
    await new Promise((resolve) => setTimeout(resolve, 3000))

    return Response.json(
      {
        ok: true,
        logged: safeValue,
        truncated: decoded.length > MAX_LENGTH,
        receivedAt: new Date().toISOString(),
        runtime: {
          instanceId: INSTANCE_ID,
          bootedAt: BOOTED_AT,
          pid: process.pid,
          requestSeq,
          concurrentAtEntry,
          // --- write-path / console instrumentation ---
          consolePatched,
          consoleLogSource: consoleLogSource.slice(0, 200),
          stdoutPatched,
          stdoutWriteSource: STDOUT_WRITE_SRC.slice(0, 200),
          stderrPatched,
          // --- correlation key ---
          vercelId,
          vercelHeaders,
          // --- platform fingerprint ---
          execEnv: process.env.AWS_EXECUTION_ENV ?? null,
          region: process.env.VERCEL_REGION ?? process.env.AWS_REGION ?? null,
          runtimeApi: process.env.AWS_LAMBDA_RUNTIME_API ?? null,
          envKeys: runtimeEnvKeys(),
          lambdaExtensions: safeReaddir('/opt/extensions'),
          varRuntime: safeReaddir('/var/runtime'),
          // --- deeper reverse-engineering probes ---
          consoleFingerprint: consoleFingerprint(),
          ipcPath: process.env.VERCEL_IPC_PATH ?? null,
          varTask: safeReaddir('/var/task'),
          runtimeGrep: grepFile('/var/runtime/index.mjs', [
            'x-vercel-id',
            'vercel-id',
            'AsyncLocalStorage',
            'stdout',
            'console',
            'requestId',
            'ipc',
            'IPC',
            'telemetry',
            'structured',
          ]),
        },
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } finally {
    inFlight--
  }
}
