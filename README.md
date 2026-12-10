<p align="center"><img src="assets/icon.png" alt="Okaeri icon" width="128" height="128"></p>

<h1 align="center">Okaeri</h1>

<p align="center">Celebrate every comeback</p>

Okaeri is a gentle habit app for people who tend to drop habits after a few days. Instead of punishing a broken streak, it celebrates the moment you come back.

- One thing for today: the main screen shows just one small habit. Tap "Done!" when you have finished it.
- Welcome-back celebration: when you return after some days away, you are greeted with confetti and a warm message.
- Comeback journal: see how many times you came back, your longest streak, your total days done, and a list of your past comebacks.
- A simple 7-day view shows your recent days at a glance.
- Choose from six tiny habits, such as taking one deep breath, sipping some water, or reading one page.

With a warm cream-and-orange look, Okaeri works in both Japanese and English and lets you switch between them.

If you want to keep up small daily habits but feel bad every time you slip, this app is for you.

## Links

- Website: https://ytakahashicac.github.io/okaeri-habit/
- Privacy policy: https://ytakahashicac.github.io/okaeri-habit/privacy.html
- Android APK (built by GitHub Actions): https://github.com/ytakahashicac/okaeri-habit/releases/latest
- Store checklist (in Japanese): [STORE_CHECKLIST.md](STORE_CHECKLIST.md)

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go (iPhone / Android)
npx expo start --web    # or open it in a browser
```

Built with [Expo](https://expo.dev) SDK 58 (React Native). App ID: `io.github.ytakahashicac.okaerihabit`.

## What is in this repository

| Path | What it is |
| --- | --- |
| `App.js` | The app |
| `app.json`, `locales/` | Name (English / Japanese), app ID, icon, splash |
| `assets/` | Icon (1024×1024), Android adaptive icon, splash image, favicon |
| `store.config.json` | App Store text for [EAS Metadata](https://docs.expo.dev/eas/metadata/) (English / Japanese) |
| `store/screenshots/` | Store screenshots, taken by the *Store screenshots* workflow |
| `docs/` | Website and privacy policy (GitHub Pages) |
| `.github/workflows/android-apk.yml` | Builds an APK (`expo prebuild` → `gradlew assembleRelease`) and publishes it on Releases |
| `.github/workflows/ios-eas.yml` | EAS Build + Submit to App Store Connect. Does nothing until the secrets are set |
| `eas.json`, `store/apple.json` | EAS and App Store Connect settings |

Made by [@ytakahashicac](https://github.com/ytakahashicac) with AI Chat Studio.
