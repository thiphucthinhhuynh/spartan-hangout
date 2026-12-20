# Demo walkthrough

A 10-minute tour of Spartan Hangout for the presentation (roadmap task 147). It runs on a local machine with the demo data, and needs no hosting.

## Prepare (once, before presenting)

```bash
docker compose up -d
npm run db:reset            # fresh database: drops everything and applies the migrations
npm run db:seed             # demo students, activities, chat, messages, notifications, a report
npm run dev                 # http://localhost:5173
```

`db:reset` asks for confirmation first. If it already ran the seed, `db:seed` says so and changes nothing. Activity dates are relative to the day you seed, so reseed on the day of the demo. Verification emails are printed in the API console, because `SMTP_HOST` is empty in development.

Every demo account uses the password **`goSpartans1`**.

| Account | Role in the demo |
|---|---|
| `sammy.spartan@sjsu.edu` | The main student. Joined activities, a connection, an unread message, a pending request, notifications |
| `maya.chen@sjsu.edu` | Organizer of *Midterm Study Group*, connected to Sammy |
| `alex.rivera@sjsu.edu` | Organizer of *Pickup Soccer*; has asked to connect with Sammy |
| `admin@sjsu.edu` | Administrator with one pending report |

Show the phone layout with the browser's device toolbar (about 390 px wide). Show the tablet and desktop layouts by widening the window (768 px and 1024 px).

## Walkthrough

| # | Step | What it shows | FRs |
|---|---|---|---|
| 1 | Open **Create account**. Try `someone@gmail.com`, then a weak password | Only `@sjsu.edu` emails, password rule, each invalid field named | FR01–FR02 |
| 2 | Register a new `@sjsu.edu` address. Copy the link from the API console and open it | Verification by email, then the account is active | FR03–FR04 |
| 3 | Log in as **Sammy**. **Discover** lists *Recommended* activities | Matches Sammy's interests and free times | FR14–FR15 |
| 4 | **Search**: type *Study*, a date range and a location word | Search by every FR16 criterion | FR16–FR17 |
| 5 | Open *Coffee & Meet New Friends* and **Join** | Join checks, the success page, the organizer is notified | FR18–FR23, FR41 |
| 6 | Open *Smash Bros Night* | A full activity can't be joined | FR21–FR22 |
| 7 | **My plans**, then *Pickup Soccer*, then **Group chat** | Chat with an organizer **Update**; send a message | FR35–FR39 |
| 8 | Header **bell** | Unread notifications: the update, Maya's message, Alex's request | FR40, FR42 |
| 9 | **Inbox**, then Maya | Direct messages between connected students | FR47–FR49 |
| 10 | Bell, then Alex's request, then **Accept** | Connection requests | FR43–FR46 |
| 11 | **Create activity**, then open it again and **Edit** | Organizer creates and edits; participants are notified of changes | FR26–FR30 |
| 12 | On that activity: **Cancel** with a reason | Cancellation and participant notifications | FR31–FR32 |
| 13 | From *Smash Bros Night*'s participants, open Lena Tran's profile: shared interests, no email. **Report**, then **Block** | Reporting is anonymous; blocking hides each from the other | FR13, FR50–FR57 |
| 14 | Log out. Log in as **admin**, then **Reports** | The pending report; mark it **Reviewed** | FR53 |
| 15 | Log in with a wrong password 5 times (any demo account) | Account lockout for 15 minutes | FR11 |
| 16 | As the student from step 2: **Profile**, then **Remove account** | Warning, password, then the account is removed | FR07–FR08 |

Step 15 locks that account. Run `npm run db:reset` and `npm run db:seed` afterwards, or use an account you don't need again.
