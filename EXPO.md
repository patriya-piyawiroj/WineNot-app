# Share WineNot, and run it on Android

Landscape tablet layout. Phones work if you turn them sideways. Use Node.js 24 LTS.

## iOS (TestFlight)

Needs an [Expo account](https://expo.dev/signup) and an [Apple Developer](https://developer.apple.com/programs/) membership ($99 USD/year). The first external build waits on Beta App Review. The public link then reaches 10,000 people. Each build expires 90 days after Apple processes it.

```sh
npm install
npx eas-cli@latest login
npx eas-cli@latest init
npm run share:ios
```

`init` links this folder if it is not linked yet. Accept the Apple sign-in and certificate prompts. Do not paste your Apple ID or password into chat. The command prints a build page; Apple emails you when processing finishes, often in 5 to 15 minutes.

In [App Store Connect](https://appstoreconnect.apple.com) → WineNot → TestFlight: create an internal group, then an external one, add the build, submit for Beta App Review, and enable the public link after approval. Recipients install TestFlight, open the link, and tap Install.

Later builds: `npm run share:ios`, then add the build to the same group. Change `version` in `app.json` only for a new version name. That build is reviewed again.

## Android

Install [Android Studio](https://developer.android.com/studio). In Device Manager, create a tablet emulator, or connect a device with USB debugging on.

```sh
npm install
npm run android

export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
npx expo run:android --variant release
```

That generates the native project from `app.json`, installs the app, and starts Metro. Leave it running; saving a file refreshes the app. Accept the install prompt on a physical device. Use landscape.
