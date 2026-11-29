# H2AI — single-page website

A dependency-free static website built from the H2AI Dual Engine Strategy deck. No build command, npm, server, or paid template is required. The site uses semantic HTML, responsive CSS, inline vector illustrations, and vanilla JavaScript. Version 1.1 uses the company-supplied H2AI logo, extracted from its PDF without redrawing or recoloring, and a matching teal, charcoal and white palette.

Version 1.4 retains WhatsApp and phone capture, restores the original interest dropdown and enquiry message, and saves all five fields through the private Google Sheets integration. The storage endpoint must be configured before real submissions are enabled. See `setup/CONNECT_GOOGLE_SHEETS.md`.

## Preview locally
Open `index.html` in a browser after extracting the ZIP. Keep `styles.css`, `main.js`, and `assets/` next to it. Or run `python -m http.server 8000` from this directory and open `http://localhost:8000`.

## Before public launch
1. Confirm the company name, copy and revised brand palette. The supplied logo is already applied.
2. Official contacts: `Chaitanyak@h2ai.in` and `+91 93468 46678` for calls and WhatsApp. Follow `setup/CONNECT_GOOGLE_SHEETS.md` to activate storage. The standalone preview uses sample-only mode and never transmits or stores information. The deployment form remains disabled until a valid endpoint is configured.
3. When the final URL is known, add a canonical link and `og:url` to `index.html`, an absolute `og:image` URL pointing to `assets/social-card.png`, and update the Twitter card to `summary_large_image`. Add the confirmed URL to the Organization JSON-LD and generate a one-page `sitemap.xml`; reference it in `robots.txt`. No fictitious URL is included.
4. Verify the official email, mobile navigation, site content, and HTTPS on the deployed site. Add actual LinkedIn/other social links only when confirmed.

## Publish with GitHub Pages
- Use a company-owned GitHub account/organization and a repository such as `h2ai-website`. GitHub Free supports Pages for public repositories; do not upload secrets or private source material.
- Upload the extracted website files (including the `assets` directory and `.nojekyll`) to the repository root on `main`. Do not upload the ZIP itself.
- Go to Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/ (root)` → Save.
- Open the GitHub Pages URL shown in Settings and check the site.
- Review GitHub Pages usage restrictions for commercial hosting before using it for a public company site. If the site becomes a commercial service, storefront or otherwise falls outside the allowed use, choose a commercial-friendly static host instead. This code is portable.

## Connect your GoDaddy domain
First verify the domain in GitHub, then set the custom domain under repository Settings → Pages. Follow GitHub's current DNS instructions at https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site and create the corresponding records in GoDaddy DNS. Keep existing mail-related MX/TXT records intact. Enable Enforce HTTPS after DNS is verified. Do not add guessed DNS records or move nameservers unnecessarily. No DNS change is made by this package.

## Files
- `index.html`: page content and metadata
- `styles.css`: visual design, responsive behavior and accessibility styling
- `main.js`: menu, enquiry submission and endpoint configuration
- `assets/logo.png`: company-supplied logo, cropped from the PDF
- `assets/favicon.png` and `assets/favicon.svg`: compact icon derived from the supplied AI circle
- `assets/social-card.png`: social-sharing asset (configure absolute URL before launch)
- `robots.txt`: crawler instructions
- `.nojekyll`: disables Jekyll processing

## Verification
Version 1.4 includes frontend validation and explicit success/error states. Actual Google deployment and storage are not configured or verified. Verify the sheet receives a test row from the public site before launch. The WhatsApp link uses the supplied number; account availability and telephone connectivity have not been verified.

## Updating an existing repository
Upload all extracted files and folders into the existing repository root and commit the changes to `main`. Keep the same relative paths. GitHub Pages will rebuild automatically if configured. The old favicon SVG is overwritten for compatibility.

If upgrading an existing v1.3 Google Sheet, back it up, replace the Apps Script, run setup() again, then update the existing web app deployment to a new version before publishing v1.4. The existing five columns and records stay in place; two new columns are appended. See the setup guide.
