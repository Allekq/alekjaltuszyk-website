# Code Workroom IDE: age-check disclosure review

28 December 2026. Local change only; publication needs the owner's approval.

| Item | Before → after, evidence, and decision |
| --- | --- |
| Data flow | None → where Apple reports that the law requires an age check, the app receives an age range from Apple's Declared Age Range service. Source: Apple. Purpose: decide whether Ask Apple Intelligence is available (13 or older). No transmission to the developer and no logging. |
| Lawful processing | Legal obligation where the law requires the check; section 7 of the notice now says so. No sensitive data and no date of birth. |
| Choice and age | Not requested where no check is required. If no range is shared, or the range is under 13, Ask stays off there and the rest of the app works. The user can check again in Settings. |
| Lifecycle | Kept in memory until the app closes. Not saved, exported or backed up. |
| Security | Apple's system framework only; no new endpoint, SDK or developer server. |
| Public promises | Privacy Policy sections on Ask Apple Intelligence and legal grounds changed. Terms unchanged at 1.4.0. |
| Release | App commit c9f8a30, version 1.0 build 4, not yet released. Privacy 1.4.0 → 1.5.0 and bundle revision 6 → 7. The bundled app copy, release copy and this site hold the same bytes. Installed test builds that fetch revision 7 will ask for acknowledgement again. |
| Result | Aligned change. Open: Apple's real age prompt has not been tested on a device with a sandbox account. The owner decides when to publish, which must happen before the app is released. |

Checks: app unit tests for the age rules on iOS 18.6 and 27.2, exact-byte policy
sync, `npm run check`, `npm run build`, `npm run check:legal` and the policy
bundle tests.
