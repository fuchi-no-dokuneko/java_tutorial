# Generator contract

The previous generator schema was two JavaScript arrays embedded in
`build-site.mjs`. The target schema is
`cloudflare-pages/tutorial-catalog.json` version 1.0.0: ordered lesson records
and ordered documentation records. The checked-in catalog is the complete
offline migration of the former arrays; no runtime or user data changes.

Lesson order is ascending numeric `order`, then normalized UTF-8 `id` bytes.
Documentation uses `order`, then normalized UTF-8 title bytes. Java files and
generated functions use normalized UTF-8 path bytes, source line, class, method,
and kind as stable tie-breakers. Locale settings therefore cannot change output.

`npm run check` generates into an isolated directory and compares every output
byte with `dist`. A malformed catalog, duplicate lesson ID or documentation
path, missing generated function page, or any output drift fails the command.

Supported generation toolchain: Node.js 22 or newer. Reference Java programs
target JDK 21 because the concurrency lesson uses Java 21 virtual threads.
