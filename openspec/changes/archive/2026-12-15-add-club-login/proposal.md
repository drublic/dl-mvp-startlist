# Proposal

## Why

Calendars and start lists are open to anyone who opens the app. Riders and admins are the same person, so later Startgeld requests cannot tell who asked or who may see the overview. Club members need a local login with one rider and one admin before the season data is usable. This is [RAC-13](https://linear.app/raceplanner/issue/RAC-13/add-restricted-club-login).

## What Changes

- Sign-in with two hardcoded accounts: rider **Leo K.** and one club admin. Wrong credentials stay on the login screen. No account creation, OAuth, magic links, or member directory
- **BREAKING:** calendars, start lists, and rider add/remove are not available until a session exists. A signed-out visit shows the login screen and no race names
- A session survives a browser refresh. Sign-out clears it. Both roles may use the existing calendars and start lists, including add and remove
- The header account area shows the signed-in name and a sign-out control. The non-functional "Not signed in" placeholder goes away on signed-in pages
- Admin may open a reimbursement overview route. A rider who opens that route is refused and does not see the overview. The overview has no request rows in this change
- Out of scope: creating, listing, or persisting Startgeld requests (that is RAC-12), payment, hosting, and a real member directory

## Capabilities

### New Capabilities

- `club-login`: Hardcoded rider and admin sign-in, a session that survives refresh, the signed-out gate on season data, and the admin-only reimbursement overview route

### Modified Capabilities

- `app-shell`: The account area becomes the signed-in identity and sign-out control. Viewing the shell no longer means the season is public

## Impact

- New login screen and an admin-only overview route in the existing Next.js app. Root layout and header gain a session. Race server actions must refuse a signed-out caller
- Header test that expects "Not signed in" on an open landing page changes with the account requirement
- No new database tables. Season SQLite behavior stays as specified in `category-calendar` and `start-list`
- Assumption: the rider account is Leo K., the name RAC-12 already uses on Amateure *Rund um Merken*. The admin account is not a name on a start list
