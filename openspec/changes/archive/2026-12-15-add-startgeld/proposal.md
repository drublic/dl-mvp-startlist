# Proposal

## Why

A rider who was on a race has no way to ask the club to reimburse the entry fee (Startgeld), and an admin has no list of who asked, for which race, how much, and what is still open. Club login makes the rider and the admin different people; this change is the request those two roles were split for. This is [RAC-12](https://linear.app/raceplanner/issue/RAC-12/add-startgeld-reimbursement-requests).

## What Changes

- A signed-in rider can request Startgeld for a race their name is on, stating the amount they paid. A new request is open
- The rider sees only their own requests: race, amount, and open or closed
- The admin overview at `/reimbursement` lists every request: rider, race, amount, and open or closed. The admin can mark a request closed. Closed requests stay listed
- One request per rider per race. A second request for the same race is refused and the first stays
- Requests persist in the existing SQLite file. A refresh and a new process still show them
- A request for a cancelled race is refused, including when a name is already on that start list. Removing a rider later does not delete a request already stored
- Sample path: after Leo K. is added to Amateure *Rund um Merken*, he requests 15,00 €. The admin overview shows that request as open. The season sheet has no fee column, so 15,00 € is the sample amount, not a value read from the sheet
- Out of scope: payment, hosting, entry-form or Meldeschluss URLs, a member directory, and changing the two hardcoded accounts

## Capabilities

### New Capabilities

- `startgeld`: A rider's reimbursement request for a race they were on, their own list, the admin overview of every request, open or closed, and SQLite persistence. Cancelled races cannot be requested

### Modified Capabilities

- None. `start-list` add and remove rules stay as they are. `category-calendar` and `app-shell` requirements do not change

## Impact

- Depends on `add-club-login` (RAC-13): the rider session is Leo K., the admin session is Club admin, and `/reimbursement` already exists. This change fills that overview. Until login is applied, there is no session to attach a request to
- Conflict to resolve in this change, not by editing the login change: `add-club-login` requires the admin overview to list no rider, race, or amount. That holds only while no request exists. After Leo K. requests 15,00 €, the overview shows that row. A rider still cannot open `/reimbursement`
- New requests table in `data/startlist.sqlite`, written from the race page for the signed-in rider and read by the admin overview
- Leo K. is not in the Merken seed. The sample adds him with the existing start-list action, then requests. The seed itself does not change
- Assumption: the rider types the amount. Zero, negative, and non-numeric amounts are refused. The admin closes a request; there is no reopen, delete, or payout
