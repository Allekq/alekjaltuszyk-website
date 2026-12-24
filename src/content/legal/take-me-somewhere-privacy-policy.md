This Privacy Policy explains how Take Me Somewhere handles personal information when you use the Take Me Somewhere iPhone app, the Take Me Somewhere pages on `alekjaltuszyk.xyz`, support channels, App Store surfaces, and related services that link to this policy.

Take Me Somewhere is designed as a lightweight local exploration companion for people 13 and older. The privacy direction is simple: use location only when it is needed to create or follow a suggested outing, keep preferences and optional history local-first, avoid accounts and background tracking unless clearly introduced later, and never rely on AI for route geometry, distance, ETA, bearing, or location truth.

This policy is intended to support transparency obligations under applicable privacy laws, including the GDPR in the EEA, the UK GDPR, the Swiss FADP, and applicable U.S. state privacy laws such as the CCPA/CPRA where they apply.

## 1. Who Is Responsible For Take Me Somewhere

Take Me Somewhere is provided by Alek Jałtuszyk, legally Aleksander Jałtuszyk, a sole trader based in Poland, publishing personally.

Contact:

- Email: `alekgameshelp2@gmail.com`
- Support page: [`https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/support/`](https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/support/)
- Privacy Policy: [`https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/privacy-policy/`](https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/privacy-policy/)
- Terms of Service: [`https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/terms-of-service/`](https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/terms-of-service/)
- Legal manifest: [`https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/legal-manifest.json`](https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/legal-manifest.json)

Where applicable data-protection law uses the term "controller," the controller for information controlled by Take Me Somewhere is Aleksander Jałtuszyk.

## 2. Quick Summary

- Take Me Somewhere does not require an account.
- The app is not designed to collect background location.
- The app uses location while you create or follow a suggested route, if you grant permission.
- Suggested route geometry, ETA, distance, map display, compass guidance, and destination search may involve map, routing, and place providers such as Apple MapKit, Apple Maps, and OpenStreetMap-derived services.
- Preferences and optional recent-destination memory are intended to stay on your device.
- From version 1.1, the app asks whether you are 13 or older and stays closed for anyone who is not. Where a law requires it, the app checks this with the age range Apple shares. Section 12 explains.
- Take Me Somewhere does not sell personal information.
- Take Me Somewhere does not currently use third-party ads, cross-context behavioral advertising, or custom analytics inside the app.
- Take Me Somewhere does not currently use managed AI services in the app. If AI is added later, this policy should be updated before new personal information is sent for AI processing.
- Support emails and other messages you choose to send are processed so support can respond.
- Website hosting infrastructure may process ordinary technical logs needed to deliver and secure the site.

## 3. Information We Handle

### App Location And Route Information

If you allow location access, the app may use your current location while you are creating or following a suggested outing. Depending on the feature you use, the app may process:

- current location-derived start coordinate or nearby search region
- destination search text or selected destination
- route request settings such as time budget, travel mode, and selected vibe filters
- suggested route geometry, waypoints, estimated duration, distance, progress, guidance mode, and destination reveal state
- device heading and movement information needed for compass-style guidance, and to move the compass, light, and water shown on the welcome and home screens; the app reads this on your device while those screens are open, including before you accept the legal documents or allow location, and does not store it or send it anywhere
- coarse route status such as whether route creation succeeded, failed, or no suitable places were found

The current app permission model is intended to use iOS "while using" location access, not always-on background location. Take Me Somewhere should not use your location for background tracking, friend sharing, cloud route history, advertising, or analytics unless a future version clearly introduces a new feature and updates this policy before using it.

### Local Preferences And Optional Local Memory

The app may store settings locally on your device, such as default time budget, default travel mode, destination visibility preference, route-picking preference, guidance mode preference, whether your time should cover the way back, whether to leave out places listed as closed, place-memory depth, the result of the age check, and legal-document acceptance state.

Recent-destination memory is on by default. The app keeps at most ten recent destination identifiers locally and uses the selected memory depth to avoid repeats. Apple-derived identifiers include a destination name and coordinates; OpenStreetMap identifiers identify map objects. These identifiers can reveal recent destinations and are not anonymous. Setting destination memory to Off clears the list and stops new saves. The app does not store a full GPS trail.

### Age Check

From version 1.1, the app asks one yes-or-no question before anything else: whether you are 13 or older. It does not ask for your age or date of birth. The question is skipped when Apple has already given the answer, as described next.

Where Apple tells the app that a law requires it, such as in Texas, the app asks Apple for your age range. Apple shows or tells you that it is shared. The app learns only whether the range is under 13, 13 to 17, or 18 and over.

The app stores on your device which of these groups applies, whether the answer came from you or from Apple, whether a range the law asks for was not shared, and whether a large app update still needs a notice or a parent's approval, including whether a parent was already asked. It does not send this information to us or anyone else, and does not use it for advertising, analytics, or profiling. Section 12 explains what it is used for.

### Support And Contact Information

If you email support or otherwise contact us, we may receive your email address, message, screenshots or attachments you choose to include, device and OS details, app version, rough route context, and any other information you voluntarily send.

Please avoid sending highly sensitive personal information in support messages unless it is necessary for your request.

### Website Technical Information

The Take Me Somewhere website pages are informational and support-oriented. Ordinary hosting, browser, and security infrastructure may process technical information such as IP address, browser type, device type, requested URL, referring URL, timestamps, and server logs to deliver the site, prevent abuse, diagnose reliability issues, and maintain security.

### App Store And Platform Information

If you download or update Take Me Somewhere through the App Store, Apple may process App Store account, download, purchase, refund, crash, diagnostics, review, and device information under Apple's own terms and privacy policy. Take Me Somewhere does not receive full payment-card numbers from Apple.

If Take Me Somewhere adds paid features later, the app may receive transaction or entitlement information needed to unlock access, restore purchases, prevent fraud, and provide support.

## 4. Map, Place, And Routing Providers

Take Me Somewhere depends on real map and routing systems for spatial truth. The app may send route-related requests to configured providers so those providers can return real places, suggested route geometry, ETA, map tiles, directions, or external map handoff.

Provider roles may include:

- Apple MapKit, Apple Local Search, Apple Maps, and related Apple services for map display, destination search, place fallback, route geometry, ETA, distance, route steps, Look Around street-level images of a destination you have reached, and external navigation handoff.
- OpenStreetMap-derived services or Overpass endpoints for nearby place discovery. These requests may include a current-location-derived start coordinate or nearby search region, search radius, route filters, destination search text if used with that provider, and ordinary request metadata such as IP address and user agent.

The currently configured discovery endpoint is **`https://overpass.private.coffee/api/interpreter`**, a free Overpass API service using OpenStreetMap data. It is run by Private.coffee – Verein zur Förderung von Privatsphäre und digitaler Souveränität, a non-profit association in Graz, Austria. When you ask the app to choose a place, it receives your location-derived start coordinate, a search radius, and the place categories you picked, together with network metadata such as your IP address and the app's user agent. The app does not send your name, contact details, or an account or device identifier. The operator states that its web server logs keep a shortened IP address, time, method, endpoint, referrer, and user agent for up to 48 hours. See its [privacy policy](https://private.coffee/privacy.html) and [service page](https://overpass.private.coffee/). OpenStreetMap contributors are not, merely by contributing map data, the operator receiving that request.

Earlier app releases may still send the same kind of request to `https://overpass-api.de/api/interpreter`. Information about that service is available at [overpass-api.de](https://overpass-api.de/).

While you follow a route, the app may send your current coordinate to Apple again to work out a new route if you leave the suggested one, or if you ask to be taken back to where you started. When you arrive, it may send the destination's coordinate to Apple to look for a street-level image. Opening hours from OpenStreetMap are checked on your device.

Those providers may process information under their own terms and privacy policies. Take Me Somewhere should send only what is reasonably needed for the selected feature, such as a current-location-derived start coordinate or nearby search region, destination or candidate places, destination query, travel mode, and route request parameters.

The default app direction is OpenStreetMap-derived discovery with Apple fallback for app-selected place discovery when OpenStreetMap search is unavailable or returns no usable places, Apple destination search, Apple routing, Apple map display, and Apple Maps handoff. Provider configuration may change by build, region, feature, or future version. The Privacy Policy explains what data may be processed. The Terms of Service explain that app routes, maps, compass direction, and progress are suggestions only and that you remain responsible for real-world route decisions.

Take Me Somewhere should not invent location facts, distance, ETA, bearing, or route geometry with AI. The app does not currently use managed AI services. If optional AI assistance is introduced later, it should be limited to intent parsing, candidate explanation, or recommendation among already app-scored options, and this policy should be updated before new personal information is sent for AI processing.

## 5. How We Use Information

We may use information for the following purposes:

- provide route creation, destination search, Compass Mode, Route Mode, route progress, and route status features
- request real map, place, routing, and external navigation results from configured providers
- save local preferences and optional local recent-destination memory
- respect legal-document acceptance and version changes, including checking the hosted legal manifest so the app can ask you to accept updated legal documents
- keep the app closed to children under 13, and follow laws on age checks and on parental approval of app updates
- respond to support requests
- maintain, secure, debug, and improve the website and app
- comply with law, platform rules, App Store review requirements, security obligations, and enforceable legal requests
- protect the app, users, support channels, and website from misuse, fraud, abuse, or security incidents

For processing we control under the GDPR: requested route and place features use Article 6(1)(b), where necessary to provide the service you request; general support and security use Article 6(1)(f), limited to the interests in responding and preventing abuse; keeping the app closed to children under 13 uses Article 6(1)(f), limited to the interest in protecting children; duties imposed by law use Article 6(1)(c), or Article 6(1)(f) where that law is not EU or Member State law; and any optional consent-based purpose uses Article 6(1)(a). iOS location permission controls access on your device. It does not supply blanket GDPR consent for other purposes or recipients.

## 6. Sharing And Disclosure

We may disclose or make information available to:

- map, place, routing, and platform providers when needed to provide a feature you choose
- Apple and App Store services for app distribution, updates, crash diagnostics, purchases if any, refunds, reviews, and platform compliance
- Apple, when the app asks for your age range or, where a law requires it, sends a description of a large app update for you to acknowledge or for a parent or guardian to approve
- support email and communication providers when you contact support
- website hosting, security, and infrastructure providers that deliver and protect the site
- professional advisers, authorities, or other parties where reasonably necessary to comply with law, handle disputes, protect rights, or respond to enforceable legal process
- successors if Take Me Somewhere or related assets are transferred, merged, reorganized, or discontinued

We do not sell personal information. We do not currently share personal information for cross-context behavioral advertising, and the app is not currently ad-supported.

## 7. Cookies And Similar Technologies

The current Take Me Somewhere website is a static informational website and does not intentionally set our own non-essential analytics cookies, advertising cookies, browser local storage, or session storage on Take Me Somewhere product, support, or legal pages.

Hosting providers, browsers, operating systems, App Store links, map providers, email providers, and other third-party destinations may use their own cookies, local storage, sessions, pixels, logs, or similar technologies under their own policies when you use those services or click external links.

## 8. Retention

Local app preferences, the age-check result, legal acceptance state, and local recent-destination memory remain on your device until you change settings, clear local data where available, or delete the app.

Local preferences, the age-check result, legal acceptance and recent-destination memory may be included in iOS backups and restored with them. Turning destination memory off clears the current installation's list; it does not erase earlier operating-system backups or provider records. Nearby place results are also cached in app memory for reuse, with a five-minute freshness window checked when the cache is used; platform networking caches may apply. The app does not provide a route-history export or developer-hosted backup service.

Support messages may be kept for as long as reasonably needed to respond, maintain support records, resolve disputes, improve reliability, protect against abuse, and comply with legal obligations.

Website technical logs are kept by hosting and infrastructure providers according to their operational retention settings.

When the app checks the hosted legal manifest, the website host may receive ordinary technical request metadata as described above. The manifest does not require an account and does not include your location or route history.

Map, place, routing, App Store, and platform providers may keep information according to their own policies.

## 9. Security

We use reasonable measures intended to protect information we control, but no method of storage, transmission, or processing is perfectly secure. Location and route information can be sensitive because it may reveal where you are, where you went, or what kind of outing you wanted. You should protect access to your device, think carefully before sending route screenshots or location details to support, and use the app with ordinary awareness of your surroundings.

## 10. Your Choices

You can usually:

- deny or revoke location permission in iOS Settings
- stop using route features that require location
- change local app preferences
- disable optional local recent-destination memory where the app provides that setting
- delete the app to remove local app data from your device, subject to normal iOS behavior and backups
- avoid sending optional support details
- contact us to request access, correction, deletion, or other privacy rights for information we control outside your device

If you revoke location permission, route creation, route following, Compass Mode, and related features may stop working or become limited.

## 11. Privacy Rights

Depending on where you live, you may have rights to request access, correction, deletion, portability, restriction, objection, withdrawal of consent, or information about how personal information is used and disclosed. You may also have the right to lodge a complaint with a data-protection authority.

California residents and residents of other U.S. states with applicable privacy laws may have rights to know, access, delete, correct, opt out of certain selling or sharing, limit certain sensitive personal information uses, and not be discriminated against for exercising privacy rights. Take Me Somewhere does not sell personal information and does not currently use personal information for cross-context behavioral advertising.

To exercise rights for information we control outside your device, contact `alekgameshelp2@gmail.com` or use the support page. We may need to verify your request before acting on it. Privacy rights are not absolute; we may keep limited information where required or permitted for legal compliance, security, fraud prevention, dispute handling, support records, or to complete a transaction or service you requested.

## 12. Children And Age Suitability

Take Me Somewhere is intended for users who are at least 13 years old. It is not directed to children under 13, and children under 13 may not use the app, website, or support surfaces. The app is not intended for the App Store Kids Category unless future App Store metadata separately says otherwise.

From version 1.1, the app enforces this:

- **Everywhere**, the app asks whether you are 13 or older, unless Apple has already given the answer. If you answer no, it stays closed, does not use your location, and does not contact map or place services.
- **Where Apple says a law requires an age range**, the range Apple shares takes priority over your own answer. If it shows you are under 13, or you decline to share it, the app stays closed. If Apple cannot provide a range, for example because of a connection problem, the app uses your own answer and asks Apple again later.
- **Where a law requires it for a large app update**, people aged 18 or over see a notice from Apple. For people aged 13 to 17, the app stays closed until a parent or guardian approves the update through Apple. The app receives only whether they approved.

If Apple has the wrong age range for you, you can correct it in the Settings app on your device. The app checks again the next time it starts, and when you return to it if it was closed to you. A parent or guardian can also withdraw approval through Apple, which then stops the app from opening.

Earlier versions of the app state the minimum age but do not ask about it.

If you are 13 or older but under the age of majority where you live, use Take Me Somewhere only with parent or guardian permission where required. App Store age ratings may vary by country or region. Because Take Me Somewhere has a 13+ minimum age, the App Store listing may use an age-rating override where Apple requires the rating to match a minimum-age term.

If you believe a child provided personal information to us through support or another channel, contact us so we can review and respond appropriately.

## 13. International Processing

Take Me Somewhere is operated from Poland and may use providers in other countries. Support, hosting, platform, map, routing, and App Store providers may process information in countries different from where you live. Where applicable law requires safeguards for international transfers, we rely on appropriate legal mechanisms provided by the relevant provider or available under applicable law.

## 14. Changes To This Policy

We may update this Privacy Policy as Take Me Somewhere changes. The policy version and effective date appear at the top of the page. If changes are material or if an app version needs renewed acceptance, the app may require you to review and accept the current legal documents before continuing.

Updates describe the applicable processing; continued use or acknowledgement does not supply consent for a new optional purpose. Required notices and choices must accompany the affected processing.

## 15. Contact

Questions or requests about this Privacy Policy can be sent to:

- Email: `alekgameshelp2@gmail.com`
- Support page: [`https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/support/`](https://alekjaltuszyk.xyz/apps/TakeMeSomewhere/support/)
