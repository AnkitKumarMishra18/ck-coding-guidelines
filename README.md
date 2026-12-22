# CloudKaptan Salesforce Coding Guidelines

A self-contained demo of a Salesforce engineering handbook. The Next.js App Router exports a static site. Hash links let a reviewer open a rule directly on GitHub Pages, including sites under a repository name.

**Audience and privacy.** This build contains original teaching examples and public references. It does not include the internal PDF, Word files, project repositories, client records or actual CK tooling configuration. The rule IDs and severity levels are proposed demo content. Keep confidential material out of the source, assets, search index, local examples and public hosting. Use CK-approved branding and a repository with the correct visibility.

## Show the demo immediately

The separate single-file download opens directly in a desktop browser. You can regenerate it from the source with the offline command below. No server is required and the application does not fetch fonts, images or a search index from a CDN. Official links open externally.

1. Open the home page. Search for **user mode**, **SOQL** or **CK-SEC-001** with Cmd + K or Ctrl + K.
2. Open a guideline, compare the examples, bookmark it and use **Copy link**. The printer icon opens the browser print dialog for PDF export.
3. Open **Developer Tools** to demonstrate the checklist, PMD references, downloadable templates, decision guide and short quiz.
4. Open **AI Code Review**, choose Apex and select **Run demo review**. Click **Line 4** in the report to highlight the problem. Try LWC and SOQL as well.
5. You can type or paste synthetic code. The editor keeps each language draft in React memory while that screen is open. A custom draft displays a clearly labeled reference report for the built-in example. The language changes the fixture. API and project selections are presentation controls. No model, score generator, data upload, PR integration or code execution is connected.

The app stores bookmarks, reading history, checklist completion and appearance in browser local storage. Local file persistence depends on browser settings. Navigating away from the review screen clears all drafts. Use synthetic code without secrets, customer information or private business rules.

## Run the Next.js application

Use Node.js 24 with npm. Extract the ZIP and open a terminal in the folder that contains package.json. Retain dotfiles, including the .github directory.

    npm ci
    npm run dev

Open http://127.0.0.1:3000/ and stop the server with Ctrl+C.

### Verify a production build

    npm run typecheck
    npm test
    npm run build
    npm run preview

Open the address printed in the terminal. The preview server serves only the out directory on loopback and detects the build prefix. Open the production export through an HTTP server, since its scripts use absolute paths.

For a local simulation of a repository URL on macOS or Linux, run these commands.

    NEXT_PUBLIC_BASE_PATH=/ck-coding-guidelines npm run build
    npm run preview

Visit http://127.0.0.1:4173/ck-coding-guidelines/ and refresh a rule link. The production build verifies exported asset paths. A root-domain build uses an empty prefix. Changing the prefix requires rebuilding.

### Regenerate the single-file demo

    npm run offline

Open offline/index.html directly. This bundles the same client components, styles, local images and Latin fonts with esbuild. It is separate from the Next.js production export. Changes to the handbook need a new build in each format you distribute.

## Deploy the source with GitHub Actions

1. Create an empty, authorized repository with GitHub Pages available. Keep the source private under CK policy. A private repository can still serve public Pages. For employee-only sharing use an organization that supports private project Pages, choose private visibility and restrict repository readers to the current employee team. Confirm signed-out access is denied before sharing any restricted version.
2. Open the repository's **Settings → Pages → Build and deployment** and set **Source → GitHub Actions**. If the menu is unavailable until the first push, complete step 3 and then configure Pages. Use **Run workflow** afterwards.
3. From the extracted project folder, replace the example remote with the new repository URL. Start from an empty remote. Do not force-push an existing project.

       git init -b main
       git add .
       git status --short
       git commit -m "Add Salesforce guidelines demo"
       git remote add origin https://github.com/OWNER/REPOSITORY.git
       git push -u origin main

4. In **Actions → Deploy demo to GitHub Pages**, check that both the build and deploy jobs pass. Open the deployment URL. The workflow obtains the site prefix from GitHub. There is no hardcoded owner or repository name. It publishes only the exported out folder.
5. Check the audience and open a shared rule URL in a fresh browser. A later push to main rebuilds the site. The workflow can also be run manually on main.

If you want only a quick static demonstration, upload the standalone index.html to the root of a separate, approved Pages repository and choose **Deploy from a branch → main → / (root)**. Use one publishing source per repository. Uploading a ZIP file alone will not build a site.

If Pages reports a configuration error, confirm the site's plan, source and Actions permissions. If assets return 404, check the configured Pages URL and rebuild with the correct base path. Do not commit node_modules, .next or local credentials.

## Firebase Hosting later

The included firebase.json serves the static export. Use a clean domain-root build with NEXT_PUBLIC_BASE_PATH unset, then use the Firebase CLI in an authorized project.

    npm run build
    firebase login
    firebase deploy --only hosting --project YOUR_PROJECT_ID

An ordinary static host exposes its assets to everyone who can reach them. Firebase Authentication alone cannot protect bundled material. For a protected edition, authorize users through CK's corporate identity and a current employee group at a gateway covering every asset, or load rules, attachments and the search index through an authenticated service with server-side authorization. Keep AI credentials on an approved backend. Do not embed secrets in NEXT_PUBLIC environment variables.

## Maintenance

| Location | Responsibility |
| --- | --- |
| app | Next.js layout, global styling and entry page |
| components/Handbook.tsx | Navigation, home page, search, routes, history and appearance |
| components/Pages.tsx | Rule detail, developer tools, release notes and demo editor |
| components/shared.tsx | Reusable controls, code highlighting and browser storage |
| content/standards.ts | 20 topics and 66 rules. Each row includes a stable number, title, severity, rationale, counterexample, preferred example, review check and optional PMD and version labels |
| content/pmd.ts | 19 links to official PMD rules. These are references, not a scanner |
| content/tools.ts | 10 templates, review fixtures, PR checklist, decisions, quiz and release entries |
| public/images | Bundled brand assets and topic photographs |
| scripts | Content tests, static export checks, offline builder and local preview |
| .github/workflows/pages.yml | GitHub Pages build and deployment |

Keep published topic slugs and IDs stable. To add a rule, choose the next unused number, add its source, update any PMD mapping and run the tests. When adding a new topic, supply its image and icon. Revisit Salesforce examples on seasonal releases and align PMD mappings with the installed analyzer version. Code examples include fragments and illustrative dependencies. The sample Apex and Flow logic has not been compiled or tested in a Salesforce org. Review contract details and permissions before reuse.

### References

- [Next.js static export](https://nextjs.org/docs/app/guides/static-exports)
- [GitHub Pages Actions workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub private Pages](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites)
- [Firebase Hosting](https://firebase.google.com/docs/hosting/quickstart)
- [Salesforce Winter ’27 developer highlights](https://developer.salesforce.com/blogs/2026/10/developers-guide-to-the-winter-27-release)
- [PMD Apex rule catalog](https://docs.pmd-code.org/latest/pmd_rules_apex.html)

See CREDITS.md and licenses for asset details and notices.
