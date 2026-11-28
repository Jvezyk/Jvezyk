# JV/ Engineering Archive

## Identity
Paper #f2f0ea, ink #181d1b, blue #235fa7, moss #53635c. Dark variant: #181f20, #f2f0ea, #83c0ff, #b3c4c0. Serif heading, sans body, monospace labels. SVGs are local and have no remote dependencies; the identity has a finite CSS animation and a reduced-motion rule. GitHub may render SVG animations differently or show the static frame. No JavaScript in rendered README.

## Projects
Seven original plates in assets/projects, both themes. Reuse them in personal repositories if desired by copying the relevant pair and the picture markup. No collaborative repository was changed. Private source repositories remain private; only public portfolio links and public summaries are present. The atlas itself is an illustration; the actual project links and expandable descriptions follow it.

## Data
The updater uses an explicit allowlist of five repositories; verifies public visibility before querying; accepts only commits with author.login Jvezyk and one parent; reads at most 100 commits from each default branch. Snapshot covers twelve 7-day windows ending on the collection date (UTC), no inferred contributions. The log contains up to six recent actual commit subjects with canonical links; limited sanitization removes common URLs, emails, credential patterns and markup characters. No profile or private contribution API. If a request fails, generation stops before writing. Existing files remain visible. The initial snapshot uses the same render functions, from public GitHub connector responses.

Run node scripts/update-archive.mjs with Node 22. Optional GITHUB_TOKEN, never commit a token. GitHub Actions runs Monday/Thursday, manually and on updater/workflow changes. A competing push will fail normally (no force push). Scheduled workflows can be disabled by GitHub inactivity rules or account settings. Inspect Actions after publication. No test of GitHub rendering or automated job execution is claimed before verification.
