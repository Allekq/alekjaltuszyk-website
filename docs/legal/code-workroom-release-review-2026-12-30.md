# Code Workroom IDE: release wording review

30 December 2026. Published on the owner's instruction, just before the owner
releases the approved version in App Store Connect.

| Item | Before → after, evidence, and decision |
| --- | --- |
| Availability | "Not released yet" → available on the App Store for iPad and iPhone, not on Android. The owner reports that Apple approved version 1.0. |
| Data flow | None changed. The new Get page only links or redirects to Apple's App Store, like the other Apple-only apps. |
| Page wording | Pre-release lines removed. The closing block now says the editor, coding tools and two learning books are free, which matches Terms 1.4.0, section 5. |
| Price and purchases | Unchanged: free app, two free books, one optional one-time purchase for the rest. Matches Terms 1.4.0, section 5. |
| Screenshots | Three images replaced with the current store versions. The old iPhone image showed Algorithmic Thinking as a free book; it is part of the purchase. |
| Legal documents | No change: Terms 1.4.0, Privacy 1.5.0, bundle revision 7. |
| Result | Aligned change. Until the owner releases the app, the App Store link does not resolve. |

Checks: `npm run check`, `npm run build`, `npm run check:legal`, policy bundle
tests and a check of the built pages on desktop and phone.
