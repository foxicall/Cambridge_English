# SpeakUp for Android

The Play version opens the offline learner app at an app-owned HTTPS origin. Local data belongs to this Android installation. A browser or home-screen installation on GitHub Pages has separate storage. To move progress, export a backup in the original app and use the Android file picker to import it. Recordings stay in the open session.

## Build and verify

Use Node 24, JDK 21, Gradle 8.14.3, Android SDK Platform 36, Build Tools 35.0.0, Platform Tools and Python 3. Set `ANDROID_HOME` to the SDK. From the repository root run

```sh
npm ci
npm run build:play
gradle -p android :app:testReleaseUnitTest :app:lintRelease :app:bundleRelease
python3 android/verify_bundle.py
```

The output is `android/app/build/outputs/bundle/release/app-release.aab`. The default build is unsigned and has checkout disabled. The [Android workflow](../.github/workflows/android.yml) also builds this configuration. It has no publishing or signing permission.

- The base module contains the user interface, exercises and local recognition model. The `voicepack` module delivers the original audio clips at install time. Use a bundle through Play or [bundletool](https://developer.android.com/tools/bundletool) to install all splits together. The base APK alone lacks those clips.
- The verifier script compares the web files with their packaged copies, checks for the privacy page, excludes the educator page and checks compressed base size. Also check the actual download size and the device catalogue in Play Console.
- The proposed application ID is `io.github.foxicall.speakup`. Settle ownership before the first upload. Match it in Play Console, the Android project and the [server verifier](../src/lib/server/playBilling.ts). Increment `versionCode` in `app/build.gradle` for every upload.
- Review the merged manifest, microphone permission, Play Billing SDK data disclosures, Data safety and Families requirements with each release. Keep the public privacy policy and private support address current. Check [Play target API requirements](https://developer.android.com/google/play/requirements/target-sdk) before uploading.

## Test subscriptions

1. Enable Play App Signing and upload a signed free-only bundle to an internal test track. To sign, use Android Studio’s **Generate Signed Bundle or APK** wizard with an upload keystore stored and backed up outside the project. Never put a key, password or service-account file into Git or a public build variable.
2. In Play Console create and activate these simple auto-renewing subscriptions. Each product has one recurring base plan. Set regional prices and availability. The app displays the authorised store price. It ignores promotional, prepaid and instalment offers.

   | Product ID | Base plan ID | Period |
   | --- | --- | --- |
   | `speakup_monthly` | `monthly` | One month (P1M) |
   | `speakup_yearly` | `yearly` | One year (P1Y) |

3. Deploy the [verification API](../README.md) on a private operator-controlled HTTPS host. Keep Publisher credentials on the server. Configure `PLAY_BILLING_MODE=test` and confirm that `HEAD /api/billing/play` returns 204 with `X-Play-Mode: test` and `X-Play-Package: io.github.foxicall.speakup`. This is a configuration check. Test a real licence-tester purchase before relying on the credentials.
4. Build a fresh AAB using the two public Gradle properties below. Replace the host before building. For the signing wizard, set the same properties in the operator’s local Gradle configuration. Check the selected build settings, sign the updated bundle and restrict distribution to the internal testers.

   ```sh
   gradle -p android :app:bundleRelease -PplayMode=test \
     -PplayVerificationUrl=https://billing.example.org/api/billing/play
   ```

5. Add testers to both the internal track and [licence testing](https://developer.android.com/google/play/billing/test). Install from the Play opt-in link. Verify that Google Play shows a **test payment method** before confirming. A test API deployment does not prevent real charges to a non-tester. Cancel if a real card appears.
6. Verify monthly and annual prices, cancellation before payment, declines, pending approval, interrupted connections, restoration, expiry, refund and revocation. Check that a second plan cannot start while the first remains active. Test microphone denial, recording, print, backups, rotation, back navigation, enlarged text and offline practice on physical devices.
7. For release, configure a production verification server in `live` mode and rebuild with `-PplayMode=live` and the production URL. Match the server and build modes, repeat entitlement checks and use a staged rollout after review. Keep a rollback plan. Review the [Play subscriptions lifecycle](https://developer.android.com/google/play/billing/lifecycle/subscriptions) and configure server notifications before scaling.

The native bridge accepts commands only from the local learner page in the top frame. Google Play controls the payment sheet and purchase approvals. A purchase token travels directly from native code to the configured verification endpoint. The app grants access after a positive server response with a future expiry. The server handles acknowledgement. The app retains a retry flag for interrupted purchases. No token or local premium toggle is saved. If checks fail, retry restoration or manage the purchase in Google Play under **Payments and subscriptions**.
