# Сармоя: Тоҷикистон 0.3

## Бозӣ
`Sarmoya_Tajikistan.html`-ро дар браузер кушоед.

## Санҷиш ва сервери онлайн (Node 22)
    npm test
    npm run build
    npm run server        # http://localhost:8080
Барои бозӣ аз тариқи интернет серверро дар хостинги дорои HTTPS ҷойгир кунед ва суроғаашро дар менюи «Онлайн» нависед.
Ҳуҷраҳо дар хотираи сервер мебошанд: пас аз бозоғозии сервер нест мешаванд.

## APK ва AAB бе компютери пурқувват (GitHub Actions)
1. Репозиторийи GitHub созед ва ҳамаи файлҳоро (бо папкаи `.github`) бор кунед.
2. Actions → Android build → интизор шавед → `sarmoya-android`-ро боргирӣ кунед.
APK-и debug барои санҷиш аст. AAB бе имзо аст: пеш аз Google Play онро бо калиди худ имзо кунед
(`jarsigner -keystore my.jks app-release.aab alias`). Калидро гум накунед.

## iOS (IPA)
Mac, Xcode ва Apple Developer Program лозим аст:
    npm run build
    npm install @capacitor/core@7 @capacitor/cli@7 @capacitor/ios@7
    npx cap add ios && npx cap open ios
Дар Xcode: Signing → Team, баъд Product → Archive → Distribute.

## Навсозии версия
Версияро дар `package.json`, `versionCode`/`versionName` (android/app/build.gradle) ва Xcode зиёд кунед,
`npm run build && npx cap sync`-ро иҷро кунед.
