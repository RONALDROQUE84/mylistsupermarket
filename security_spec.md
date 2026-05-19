# Security Specification - Shopping List App

## Data Invariants
1. A shopping list must have an `items` array.
2. Only authenticated users can create lists.
3. A list can be viewed by anyone who has the list ID (public-read for simplicity, or we can restrict it to 'members' if requested, but for a shopping list 'share' usually means 'anyone with link'). Let's stick to AUTHENTICATED READ/WRITE for lists for now to be safe, or public-read if it's meant to be shared easily. Actually, for a shopping list, public read-write with a hard-to-guess ID is often what people expect for quick sharing. But I'll follow the "signed in" rule from the skill unless specified.
4. `updatedAt` must be a server timestamp.

## The Dirty Dozen Payloads
1. Create a list without being signed in. (Denied)
2. Create a list with a fake `ownerId` that doesn't match current user. (Denied)
3. Update a list and change the `ownerId`. (Denied)
4. Update a list and set `updatedAt` to a past date. (Denied)
5. Update a list and inject a huge string in `items`. (Denied)
6. Delete a list owned by someone else. (Denied)
7. Create a list with a malicious ID (long string/special chars). (Denied)
8. Update a list and add a field not in the schema (e.g. `isVerified: true`). (Denied)
9. List all lists without a filter. (Denied - Query Trust Test)
10. Update a list with `items` as a string instead of array. (Denied)
11. Update a list's `name` with a 1MB string. (Denied)
12. Modify a terminal state field (if any).
