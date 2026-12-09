# Submitting HealthyScan to the App Store

Everything here happens on your Mac. Allow about an hour the first time; Apple's review usually takes 1 to 3 days.

## 1. Get the project onto your Mac (10 min)
1. Install **Node.js 24 LTS** from https://nodejs.org (the "LTS" button), if you don't have it.
2. Open **Terminal** and run these one at a time:
   ```bash
   git clone https://github.com/kingdombuildingbibleapp-crypto/healthme.git
   ```
   ```bash
   cd healthme/ios-app
   ```
   ```bash
   npm install
   ```
   ```bash
   npm run sync
   ```
   ```bash
   npm run open
   ```
   The last command opens the project in **Xcode**. (Whenever the website changes, run `npm run sync` again before a new build.)

## 2. Set up signing in Xcode (5 min)
1. In Xcode's left sidebar click **App** (the blue icon), then the **App** target, then **Signing & Capabilities**.
2. Tick **Automatically manage signing** and choose your **Team** (your Apple Developer account).
3. Make sure **Bundle Identifier** is `net.healthyscan.app`.
4. Click **+ Capability** and add **In-App Purchase**.

## 3. Create the app in App Store Connect (15 min)
1. Go to https://appstoreconnect.apple.com → **Apps** → **+** → **New App**.
   - Platform **iOS**, Name **HealthyScan: Product Scanner**, language English (U.S.), Bundle ID **net.healthyscan.app**, SKU **HEALTHYSCAN-IOS-1**, Full Access.
2. **Business → Agreements**: accept the **Paid Applications** agreement and fill in **banking and tax** info. In-App Purchases don't work until this is done.
3. **Features → In-App Purchases**: create the two Non-Consumable items from `LISTING.md` (`net.healthyscan.app.lifetime` at $9.99 and `net.healthyscan.app.trial3` free).
4. Fill in the listing, App Privacy and App Review sections from `LISTING.md`, and upload the 6 screenshots from `screenshots-6.7in/`.

## 4. Test on your own iPhone first (TestFlight, 20 min)
1. In Xcode, choose **Any iOS Device (arm64)** at the top, then **Product → Archive**.
2. When the Organizer window opens, click **Distribute App → App Store Connect → Upload**, keeping the defaults.
3. After about 15 minutes the build appears in App Store Connect under **TestFlight**. Add yourself as an internal tester and install it with the **TestFlight** app on your iPhone.
4. Check: the camera scans a barcode, the free trial starts, and **Unlock for $9.99** shows Apple's purchase sheet. TestFlight purchases are free, so you aren't charged.

## 5. Submit for review
1. In App Store Connect open the **1.0** version, scroll to **Build**, click **+** and pick the build you uploaded.
2. Under **In-App Purchases and Subscriptions**, add both IAPs.
3. Click **Add for Review**, then **Submit to App Review**.

## If Apple asks questions
Send me their message. Common ones for an app like this, and the answer:
- **4.2 Minimum functionality** ("just a website"): HealthyScan scans with the camera, works with saved profiles on the phone, and uses StoreKit; reply with those points, or tell me and I'll add more native features.
- **1.4.1 Health**: point to the "not medical advice" note on every result and in the description.
- **3.1.1 Trials**: the trial is the free "3-Day Trial" non-consumable, as the guideline requires.
