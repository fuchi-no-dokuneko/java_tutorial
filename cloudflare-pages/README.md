# Cloudflare Pages Site

This directory builds a static Cloudflare Pages website for the Java tutorial.

The generated site includes:

- a course home page
- one page per lesson
- learner workbook content
- instructor notes
- setup, delivery, assessment, and edge-case docs
- a function index
- one generated page for every Java function, method, constructor, compact record constructor, and interface method detected under `lesson_*`

Every function page includes:

- a tutorial comment
- signature breakdown
- parameter notes
- concept explanation
- walkthrough steps
- implementation checklist
- edge-case prompts
- source comments and TODOs
- common mistakes
- source excerpt

## Build Locally

From this directory:

```bash
npm run build
```

The output directory is:

```text
dist
```

Open `dist/index.html` locally or deploy `dist` as a static site.

## Build And Serve On Local Port 8080

From the repository root:

```bash
scripts/serve_cloudflare_pages_8080.sh
```

Or from this `cloudflare-pages` directory:

```bash
npm run local:8080
```

Then open:

```text
http://127.0.0.1:8080/
```

The default bind host is `0.0.0.0`, so the site is also reachable from other devices that can access this machine on port `8080`.

Override host or port if needed:

```bash
HOST=127.0.0.1 PORT=8080 scripts/serve_cloudflare_pages_8080.sh
```

## Cloudflare Pages Settings

If the Git repository root is `java_tutorial`, use:

```text
Root directory: cloudflare-pages
Build command: npm run build
Build output directory: dist
```

If Cloudflare Pages asks for a framework preset, choose `None` or static HTML.

## Verify Function Pages

Run:

```bash
npm run verify
```

The verification mode rebuilds the site and fails if any detected Java function does not have a generated HTML page.
It also fails if a generated function page is missing the required tutorial sections.
