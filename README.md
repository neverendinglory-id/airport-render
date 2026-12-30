# airport-render

Remotion airport EXIT scene (HD720, 720x1280, 69 frames), rendered in the cloud
with coldframe (GitHub Actions, 8 parallel machines).

## One-time setup (workflow file)

The Muse GitHub App cannot write `.github/workflows/` (403), so add it once
from the web UI:

1. Open this repo -> **Actions** tab -> **New workflow** -> **set up a workflow yourself**.
2. Name the file `coldframe.yml`, delete the template, paste the full contents
   of `coldframe-workflow.yml` from this repo root.
3. **Commit changes** to `main`. The push trigger starts the render automatically.

After that: Actions tab -> coldframe -> Run workflow -> composition HD720, chunks 8.
The MP4 is attached to the run as an artifact.
