// No-op stub for the v0 "Built with v0" injection step.
//
// The Vercel build command is `node .v0/inject-built-with-v0.mjs && next build`.
// v0 supplies this file inside its own deploy sandbox, but it is not part of
// this Git repo, so builds triggered from GitHub fail with MODULE_NOT_FOUND.
// This stub does nothing and exits cleanly so the build proceeds to `next build`.
process.exit(0)
