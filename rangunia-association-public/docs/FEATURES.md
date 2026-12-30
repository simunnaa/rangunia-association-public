# Using the association portal

## Admission Help Desk

Open **Admission Help** at `/admission-help`. Applicants and newly admitted students use the same search and contact list. Search for a campus by name, city or abbreviation. **Copy campus link** shares the selected institution. Links such as `/admission-help?campus=SUST` work for unambiguous abbreviations.

- Choose a campus to see published members and alumni from Rangunia. Narrow the list by role or department. If you entered in 2026–27, choose **Before 2026–27** to find people who entered earlier. Profiles without a usable session are excluded when this filter is on.
- **Public contacts only** shows people who have shared an email, phone or social profile. **Contact** lets you open their available links. Choose a topic and edit a Bangla or English draft before copying it or opening your email app. The website never sends these drafts automatically.
- **Ask the team** sends a private question to the association’s **Contact inbox**. An administrator can reply by email and help with an introduction. The form works even when a campus has no published profiles.
- The Help Desk reuses the directory's public data. Published member and alumni profiles appear by default when the institution can be matched. If a legacy university name does not match, edit that profile and select the institution from the list. Applicants and administrators can check **Hide this profile from the Admission Help Desk** while leaving the main directory entry available. Email and phone visibility continue to use the existing sharing controls.
- Under **Page titles**, edit the heading and introduction for **Admission Help Desk**. Under **Site settings**, pause the desk to remove its links and show a contact option on the page. This leaves the member and alumni directories available.

## Website and dashboard guide

| Area | What it does |
| --- | --- |
| Home | Three-line full name, separate navigation links, local photo slideshow, notices, events, committee, advisors, totals, gallery and sponsors. Sections with no published content stay compact. |
| Members and alumni | Public search with institution, department and academic session filters. Profile grids show two cards per row below 700 px, three at 700–1023 px, and four at 1024 px and above. Graduates also have profession and country filters. Direct application links are `/members/apply` and `/alumni/apply`. |
| Applications | Students and alumni submit without an account. Administrators review, edit, approve or reject. Approving publishes the reviewed profile. A rejected application remains private and the applicant can submit again. |
| Identity | Profiles use Rangunia as the fixed hometown. Enter a full name, department and session, such as 2022–23. Search for a public university or government medical college by name, abbreviation or former name. Choose one of the listed institutions. Private medical colleges are excluded. Email is required for member and alumni applications. Phone, social links and photos are optional. Phone and email have separate public visibility controls. |
| Executive committee | Create a numbered term, select the current one and assign officers. Copy details from a published profile or enter them manually. Hiding a committee hides all linked officers, posts and photos. Reassign or remove its linked records before deleting it. |
| Events, notices and gallery | Add events, activities, notices and photographs. Choose a term or publish for the whole association. Event times use Bangladesh time. Mark priority and featured posts in the editor. |
| Contact inbox | Messages are private. Open one to mark it read, mark unread or delete. Reply by email opens your mail app. This project does not send automated email. |
| Site settings and page titles | Change the logo, introductions, public contacts, mission, registration notices, application switches and page text. Unpublish a custom page title to restore the default. |
| Home slideshow | Published slides replace the two default photos. Enable the hometown photo option to keep them alongside uploaded slides. The first published slide follows display order. |
| Maintenance | Site settings can show the penalty shootout during a break. Administrators can still access `/admin`. Anyone can play at `/penalty-shootout.html` during normal operation. |
| Activity log | Shows the most recent 100 changes with actor, action, record reference and time. |

The browser accepts JPEG, PNG and WebP images up to 5 MB. It converts uploads to WebP. The server decodes and re-encodes them, removes metadata and stores the result with the associated record. Images on pending or hidden profiles are accessible only to administrators. Deleting or replacing a record’s photo removes the old image.

## Institution list

All five profile forms and the server use [the institution list](../lib/institutions.js). The December 2026 list contains 61 public universities, 40 civilian government medical colleges and Armed Forces Medical College. The source links are in the file. The first name in each row is the stored name. Extra terms help people search. When adding a new institution, update the count checks in `tests/institutions.test.js` and `tests/interface.js`, then run `npm test`.

New profiles must use a listed institution. An existing profile can retain its original spelling. The public and admin filters show only institutions represented by profiles in the current directory. No database migration is needed. Administrator-written page titles and descriptions are preserved.
