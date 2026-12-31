# Settings design (draft, for your approval)

Today Settings has: login profiles, watch automation live, run alerts, schedules, defect tickets, AI quality and daily limit.
Missing: choosing what gets tested, safety limits, and per-person preferences.

```
Settings
├─ My preferences        (each person)     NEW
├─ What to test          (team, per product) NEW
├─ Safety                (admin)           NEW
├─ Run behaviour         (team)            partly exists
├─ Logins                (admin)           exists, add Store
└─ Alerts · Schedules · Tickets · AI       exists
```

## 1. What to test
| Setting | Example |
|---|---|
| Screens on/off, per module | Inventory: Purchase on, Consignment off |
| Kinds of check | Sign-in, screen opens, rejections, full flows |
| Priority | P1 only, or all |
| Never run these cases | a list, each with a reason |
| Saved run plans | "Daily smoke", "Before release" |

A skipped case is shown as "Not run (switched off)", never as passed.

## 2. Safety
| Setting | Default |
|---|---|
| May create records | Yes |
| May post, approve, authorise | Only records the test created |
| May delete or cancel | No |
| Mark in remarks | Agent Testing |
| Allowed servers | test server only |

## 3. Run behaviour
Watch live (exists) · speed when watching · sign in once per run · repeat a failed case (off for cases that create records) · time limit per case · screenshots: every step or failures only.

## 4. My preferences
Default product and module · default login profile · show only my runs · which alerts I get · light or dark.

## Build order
1. What to test (it changes what a run does).
2. Safety.
3. My preferences.
4. Run behaviour.
