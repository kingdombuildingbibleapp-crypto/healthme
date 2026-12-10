# HealthyScan: App Store Connect listing (copy and paste)

## App information
| Field | Value |
|---|---|
| Name (30 max) | `HealthyScan: Product Scanner` |
| Subtitle (30 max) | `Rated for your health` |
| Bundle ID | `net.healthyscan.app` |
| SKU | `HEALTHYSCAN-IOS-1` |
| Primary category | **Health & Fitness** |
| Secondary category | **Food & Drink** |
| Content rights | Does not contain, show or access third-party content it doesn't have rights to (product data comes from open, licensed databases) |
| Age rating | Answer **None** to every question, then **4+**. Under "Medical/Treatment Information" choose **Infrequent/Mild** (the app shows general health guidance) |

## Pricing and availability
- Price: **Free** (the app is free to download; the unlock is an In-App Purchase)
- Availability: **United States** to start (product data and guidance are US-focused)

## Version 1.0
**Promotional text (170 max)**
```
Scan any barcode and see if it's right for YOUR health: food, skincare and cleaners, rated for your conditions, allergies and medications. Try it free for 3 days.
```

**Description**
```
Ever read a label and still not know if it's good for you? HealthyScan rates products for YOUR health, not the average person's.

Add your health conditions, allergies and medications once. Then scan any barcode: food, drinks, supplements, skincare, shampoo, household cleaners and more. In seconds you'll see a clear green, yellow or red rating with a score made just for you.

WHAT YOU GET
• Personal ratings for 300+ conditions, allergies and medications
• Plain-English explanations: tap any condition to see exactly what in the product matters and why
• Healthier swaps with product photos when something isn't a good fit
• "Recommendations based on my condition": products that are a good fit, picked for you
• Whole-family profiles, including kids, with automatic kid-safe rules
• Scan with the camera, from a photo, or search by name
• Import a medical record (PDF or photo) to set up your profile faster
• Not found? Type the label in once and it's saved for everyone

PRIVATE BY DESIGN
Your health information stays on your iPhone. If you create an optional account, your profiles are encrypted on your phone before they're saved, so not even HealthyScan can read them.

SIMPLE PRICING
Try every feature free for 3 days. Then unlock HealthyScan for life with one small purchase, including every future feature. No subscription.

HealthyScan provides general wellness information, not medical advice. Always check labels and talk with your doctor or dietitian about your diet and products.

Product data from Open Food Facts, Open Beauty Facts (ODbL), USDA FoodData Central, openFDA and the NIH Dietary Supplement Label Database.
```

**Keywords (100 max)**
```
barcode,scanner,food,allergy,diabetes,ingredients,label,nutrition,gluten,eczema,healthy,grocery,kids
```

| Field | Value |
|---|---|
| Support URL | `https://healthyscan.net/` |
| Marketing URL | `https://healthyscan.net/` |
| Privacy Policy URL | `https://healthyscan.net/privacy/` |
| Copyright | `2026 HealthyScan` |
| Screenshots (6.7"/6.9" iPhone) | the 6 files in `app-store/screenshots-6.7in/` (1290 × 2796) |

## In-App Purchases (Features → In-App Purchases → +)
Create **both**, type **Non-Consumable**:

| Reference name | Product ID | Price | Display name | Description |
|---|---|---|---|---|
| HealthyScan Lifetime | `net.healthyscan.app.lifetime` | **$9.99** | `HealthyScan Lifetime` | `Unlock every feature for life, including future features. One-time purchase.` |
| 3-Day Trial | `net.healthyscan.app.trial3` | **Free** ($0.00) | `3-Day Trial` | `Try every HealthyScan feature free for 3 days.` |

The free "3-Day Trial" item is how Apple requires time-limited trials to work in apps sold with a one-time purchase (App Review Guideline 3.1.1). Each IAP also needs a **review screenshot**: use `app-store/screenshots-6.7in/01-home.png` or a photo of the unlock screen.

Add both IAPs to the version under **In-App Purchases and Subscriptions** before you submit, or Apple reviews the app without them.

## App Privacy (App Privacy → Get Started)
Answer **Yes, we collect data**, then select only:

| Data type | Linked to the user? | Used for tracking? | Purpose |
|---|---|---|---|
| **Purchases → Purchase History** | No | No | App Functionality |
| **Contact Info → Email Address** (only if they create the optional account; it's stored as a one-way hash) | No | No | App Functionality |

Everything else **Not collected**, including Health & Fitness, because health information stays on the device, and the optional account copy is end-to-end encrypted so HealthyScan can't read it. Barcode numbers sent to product databases aren't linked to a person.

## App Review Information
| Field | Value |
|---|---|
| Sign-in required | **No** (the account is optional) |
| Contact | Arron, `support@healthyscan.net`, your phone number |
| Notes | paste the block below |

```
HealthyScan rates consumer products (food, personal care, household) against the health conditions, allergies and medications a person adds to their profile. No account is required.

HOW TO TEST
1. Open the app and tap Scan (or Search). The paywall appears: tap "Start my free 3-day trial". This is the free non-consumable "3-Day Trial" IAP (net.healthyscan.app.trial3), set up per Guideline 3.1.1.
2. Tap the person icon > Edit, then "Add conditions" and pick e.g. Type 2 Diabetes.
3. Tap Search and enter 049000000443 (Coca-Cola): it shows a red rating. Tap any condition row for the explanation; scroll for healthier swaps.
4. Search 049000031652 (Dasani water): green rating.
5. To test the unlock, open the paywall from the yellow "Free trial" pill and tap "Unlock for $9.99" (net.healthyscan.app.lifetime). "Restore purchases" is on the same screen.

NOTES
- Camera access is used only to read barcodes. Photos are read on the device.
- Product data comes from public databases (Open Food Facts, USDA FoodData Central, openFDA, NIH DSLD).
- The app gives general wellness information, not medical advice, and says so on every result.
- Account deletion: person icon > Account > Delete my account.
```

## App Compliance (export compliance)
- "Does your app use encryption?" **Yes** → "standard encryption only, exempt" (HTTPS and Apple's built-in crypto). `ITSAppUsesNonExemptEncryption = false` is already in Info.plist, so builds skip this question.
- No French encryption declaration or documents needed.

## App Accessibility
Optional. Leave it unanswered for 1.0 (it can be filled in later and doesn't block review). Only claim a feature after testing it on a phone with that setting on.

## What's New
Not shown for version 1.0.
