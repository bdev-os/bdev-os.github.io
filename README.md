<div align="center">

  # BDEV Open Source Ecosystem 
  `bdev-os.github.io`

  **Official GitHub Pages portal for [os.braco.dev](https://os.braco.dev) - Open-source tools, CLI utilities, and developer workflows by BRACODEV (`BDEV`).**

  [![Live Site](https://img.shields.io/badge/Portal-os.braco.dev-22d3ee?style=flat-square)](https://os.braco.dev)
  [![Brand Hub](https://img.shields.io/badge/Brand-braco.dev-a855f7?style=flat-square)](https://braco.dev/es)
  [![Org Profile](https://img.shields.io/badge/GitHub-bdev--os-18181b?style=flat-square&logo=github&logoColor=fafafa)](https://github.com/bdev-os)
  [![License: MIT](https://img.shields.io/badge/License-MIT-34d399?style=flat-square)](./LICENSE)

</div>

---

## Overview

This repository hosts the static web portal published at **[https://os.braco.dev](https://os.braco.dev)** via GitHub Pages. It serves as the central landing page for the **`bdev-os`** ecosystem, linking to governance documents, repositories, and the AI ecosystem at [ia.braco.dev](https://ia.braco.dev).

## Files

| File | Purpose |
| :--- | :--- |
| `index.html` | Dark-mode landing page aligned with the BRACODEV brand manual (`#09090b`, `#18181b`, `#22d3ee`, `#a855f7`) and JSON-LD metadata |
| `CNAME` | Custom domain configuration pointing to `os.braco.dev` |
| `robots.txt` | Crawler rules and sitemap pointer |
| `sitemap.xml` | Initial XML sitemap for search engines |
| `.nojekyll` | Disables Jekyll processing on GitHub Pages |
| `LICENSE` | MIT License |
| `CHANGELOG.md` | Release history |

## Deployment

GitHub Pages deploys automatically from the `main` branch using the custom domain configured in `CNAME`:

- DNS `CNAME` record in Cloudflare: `os` -> `bdev-os.github.io`
- Custom domain verified under **Settings > Verified and approved domains** (`os.braco.dev` and `braco.dev`)

## Contact & Collaboration

- **Web & Technical Blog:** [braco.dev](https://braco.dev)
- **General inquiries:** `hi@braco.dev`
- **Development & Security:** `dev@braco.dev`
- **Lead Architect:** Brayan Rincón ([@bracodev](https://github.com/bracodev))
