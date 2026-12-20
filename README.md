# Anupam Kishore P R · Afterglow

[View the portfolio](https://anupamkishore01-del.github.io/anupam-portfolio/)

## Run

Use Node 22 or 24 with npm. From this folder run

    npm ci
    npm run dev

Open http://localhost:3000. To create the static export run

    npm run build


On Windows use npm.cmd if script execution is restricted. GitHub Actions publishes the out directory on pushes to main. Production assets use the /anupam-portfolio path. See SOURCES.md for attribution.

## Edit

- Profile, email, project facts and social links are in data/content.ts. The four technology groups and six credential cards are in data/profile.ts.
- The hero uses the original built-in ImageGen landscape in public/horizon.webp with a scroll-controlled eclipse, a solar dial, animated contours and procedural Three.js birds. The prompt is in Poster-prompt.txt. public/social.jpg is a locally captured social preview.
- Each Three.js scene lives in components/canvas. Flight and Processor share visibility, resize and disposal logic in runtime.ts. Native scrolling drives CSS variables via components/uiMotion.ts. No scroll capture is required.
- Project artwork is illustrative. Only Olist and Meesho have supplied results and repositories. Add details and real screenshots for the other projects when available.
- public/resume.pdf is an editable-source draft built from the supplied facts. Its source is resume.html. Open that file locally and print to A4 with browser headers and footers disabled to update it, or replace public/resume.pdf with a final PDF.
- Before any release, review the résumé, email, project destinations and qualifications. The credential cards are visual summaries, not original certificates.
- The motion control toggles the animated scene. System reduced motion starts with static views and unstacked projects. Links, disclosures and résumé download work independently of WebGL.

See Scene-map.md for the scene sequence, interaction controls and direct URLs.
