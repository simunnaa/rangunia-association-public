<p align="center">
  <img src="public/rangunia-seal.png" width="130" alt="Public University Student Association of Rangunia seal">
</p>
<h1 align="center">Public University Student Association of Rangunia</h1>
<p align="center">
  <a href="https://rangunia-association.onrender.com/">Website</a> ·
  <a href="https://rangunia-association.onrender.com/admission-help">Admission Help Desk</a> ·
  <a href="docs/FEATURES.md">Feature guide</a> ·
  <a href="docs/OPERATIONS.md">Setup and deployment</a>
</p>

A student from Rangunia preparing for an admission exam in another city may know the university but have no one to ask about the campus. This portal helps them find a current student or graduate from their hometown who has chosen to share contact information.

The association also uses the site to review membership applications, publish committee updates, and share events and photographs across campuses.

## Try it locally

Use **Node.js 24** and npm in the project root.

```sh
npm ci --include=dev
npm run demo
```

Open the [sample SUST search](http://127.0.0.1:5051/admission-help?campus=SUST) and choose **Contact** on a profile. Switch the message draft between Bangla and English. To try the [dashboard](http://127.0.0.1:5051/admin), use the temporary login printed in your terminal.

The demo uses fictional profiles and a disposable MongoDB replica set on loopback. It downloads the MongoDB test binary on first use. No Atlas account or `.env` file is needed. Stop with **Ctrl+C** to discard changes. Set `DEMO_PORT` if port 5051 is busy.

## What you can do

| Visitor | Features |
| --- | --- |
| Applicant or newly admitted student | Find a campus by name, city or abbreviation. Filter by department or earlier sessions, copy a message draft or ask the association for an introduction. |
| Student or graduate | Apply for membership, choose contact visibility and decide whether to appear in the Help Desk. |
| Community member | Browse the directories, advisors, committee history, events, notices, gallery and sponsors. |
| Administrator | Review applications, moderate published records, respond to private messages and manage pages, photos and maintenance mode. |
| Owner | Manage administrator access and review the activity log. |

The shared [institution catalogue](lib/institutions.js) includes 61 public universities and 41 government or armed forces medical colleges. The Help Desk uses the same published profiles as the directories. The server removes restricted fields before sending profiles to visitors.

## How it works

| Directory | Responsibility |
| --- | --- |
| [app](app) | React interface, responsive styles, search, forms and the admin dashboard |
| [lib](lib) | Shared form definitions, institution aliases, campus matching and message drafts |
| [server](server) | Express API, MongoDB transactions, sessions, review permissions and image processing |
| [public](public) | Local fonts, association artwork, photographs and the maintenance game |
| [tests](tests) | Directory, privacy, approval, authentication, API and React interface checks |

Vite builds the frontend. Express serves the compiled site and API from one origin. MongoDB stores records and images. For persistent use, follow the [local setup and Render deployment guide](docs/OPERATIONS.md). The [example environment](.env.example) uses a local development database and leaves owner credentials blank.

## Check a change

```sh
npm test
```

The suite builds the frontend and runs against an isolated replica set. The [GitHub Actions workflow](.github/workflows/test.yml) runs the same checks on pushes and pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md) for review guidelines.

## Privacy and attribution

This repository contains application code and public assets. Real profiles, uploads, private messages, sessions and credentials belong outside Git. See [SECURITY.md](SECURITY.md) for private reporting.

- [Gumai Beel](https://commons.wikimedia.org/wiki/File:গুমাই_বিল_এর_একাংশ.jpg) by Smshaheen123 and [Karnaphuli River near Rangunia](https://commons.wikimedia.org/wiki/File:Karnaphuli_River_near_Rangunia,_Chattogram.jpg) by Sakib toni. The resized and cropped WebP adaptations remain under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Photo credits](public/photo-credits.html)
- [DM Sans](public/dm-sans-LICENSE.txt) and [Source Serif 4](public/source-serif-4-LICENSE.txt) retain their respective font licenses.
- The association name and seal identify this project. No additional software license has been selected for the application code.
