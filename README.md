# Alcovia tool service

Eight tools an assistant can call on behalf of a teen, parent or coach. Node.js, Express 5, zod. No database: the JSON files in `data/` are loaded into memory.

## Run (Node 18+)

```
cd server && npm install && npm start
```

Listens on `http://localhost:3000` (set `PORT` to change). Endpoints: `GET /tools`, `POST /tools/<name>`, `POST /reset`.

## How it is organised (`server/src`)

`controllers/toolController.js` runs every call: tool exists → request shape → caller and role → arguments → tool. Who may see which student is decided only in `auth/access.js`. Each tool's rules are in `services/`, its description and schema in `tools/` and `schemas/`, data cleaning in `store/load.js`.

## What I found in the data, and what I did

| Found | Decision |
|---|---|
| `" aarav khanna"`, `st003`, duplicate session S057 | Trimmed, capitalised, IDs uppercased, duplicate dropped |
| `17/12/2026` style dates | Read as day/month (07/12 and 09/11 are ambiguous; this is an assumption) |
| Times in both `Z` and `+05:30` | All shown in `+05:30` |
| S006 still "scheduled" after its date | Listed as past, with a `status_note`; I do not guess whether it happened |
| ST015 has no roadmap | `not_found`, not an empty roadmap |
| Old and new FAQs for reschedule and refunds | Only the newest of each is returned |
| Internal FAQs | Coaches only |
| S010 note contains a prompt injection, S012 note has private family matters | Internal notes are never returned to anyone. Nor are phones or emails |
| Roadmap marks ST002's prototype done, a later log says pending | Both returned as stored; `updated_at` shows the roadmap's age |
| S068 (3 Jan) falls inside the winter break | Shown as stored |

## Assumptions and decisions

- Current time is `meta.json`'s `now`, never the system clock.
- An unknown student or session and someone else's both give `forbidden`, so IDs cannot be probed.
- **Reschedule:** teens, parents and coaches may, for their own students. The session must be scheduled and at least 12 hours away, and so must the new time. Max 3 per student per month (counted by when the move is made). No 30 Dec to 3 Jan. No double booking of student or mentor. A time without a timezone gives `needs_clarification`.
- **Paused student (ST013):** reading, escalating and feedback work, rescheduling does not.
- **Escalation:** `reason` is a fixed list (includes `other`), a summary under 10 characters asks for clarification, an identical repeat is refused.
- Additions to the sample shapes: `status_note` on stale sessions and `message` on an empty FAQ search. `GET /tools` replies `{ ok, data: { tools } }`.

## Limits

- FAQ search is word matching, so a loosely related entry can appear (a parent asking about a "retention discount" gets the sibling discount). Internal entries never leak.
- State is in memory and one process; restarting restores the original data and clears the log.

## Tests

```
cd server && npm test
```

`server/test/tools.test.js` checks the rules that matter most: the 8 sample calls, privacy, messy data, reschedule refusals and actions. It starts its own server and uses a temporary action log.

`postman/alcovia.postman_collection.json` holds 66 requests, each with a check: the 8 sample calls, privacy attacks, the data quirks, every reschedule refusal, the other actions and bad input. It asks "what should be refused?" as much as "what should work?".

For the wider set, with the server running, import it into Postman and run the whole collection in order.
