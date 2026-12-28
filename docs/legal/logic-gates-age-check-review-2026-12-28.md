# Logic Gates age check review — 2026-12-28

Privacy Policy 1.3.0, for app version 1.0.2. The Terms stay at 1.2.0. This is an engineering record, not legal advice or clearance.

| Item | Before → after, evidence, and decision |
| --- | --- |
| Data flow | None → from 1.0.2 on iOS/iPadOS 26.2+, the app asks Apple which age duties apply and, only where required, requests an age range (gates 13, 16, 18). The range is not stored, logged or sent. Local preferences keep the id of a handled change, the app's own age rating and a first-launch flag. Evidence: `iosApp/AgeAssuranceGate.swift`, `AgeAssurance.kt` in the app repo. |
| Lawful processing | Legal obligation (Article 6(1)(c)) covers only EU or member state law (Article 6(3)), so a check required by Texas law relies on legitimate interests to the extent the GDPR applies. No optional purpose. |
| Choice and age | Apple decides whether a check applies and shows its own screen. Not sharing or a failed check does not block the app. A minor is blocked only while a parent's approval of a significant change is required and missing. 1.0.2 declares no significant change; the owner confirmed on 2026-12-28 that neither buses (1.0.1) nor the age check counts as one. |
| Lifecycle | The range is discarded after the check. The local note is removed with the app's data. |
| Security | No new endpoint, SDK or developer-side record. System frameworks only. |
| Public promises | Privacy section 7 (no longer says ages are never verified) and section 6. The Terms' 13+ audience, support page and product page remain accurate. |
| Release | Publish before 1.0.2 is released. Hosted-refresh builds ask every user to review the new Privacy Policy once. The app's bundled copy and `ReleasePolicies.privacyVersion` must match before the archive. App Privacy answers do not change: the app does not send the range off the device. |
| Result | Aligned change. Still to do before submission: a test on a real device with a sandbox account set to a Texas minor. |

Primary sources: [Texas SB 2420](https://capitol.texas.gov/tlodocs/89R/billtext/html/SB02420F.htm), [Apple age assurance](https://developer.apple.com/support/age-assurance/), [GDPR Article 6](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679).
