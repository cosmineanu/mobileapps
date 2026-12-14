Santa Run: Christmas Rescue - website
=====================================

Upload the CONTENTS of this folder to the root of your web host (or a subfolder,
all links are relative). No build step, no server code, no external requests.

Pages
  index.html         Game homepage (presentation of the game)
  support.html       Support page / FAQ  -> use as App Store "Support URL"
  privacy.html       Privacy Policy      -> use as App Store "Privacy Policy URL"
                                            and in the game (GDPRButton.cs privacyPolicyUrl)
  presentation.html  9-slide presentation (arrow keys / swipe, F = full screen,
                     print to PDF from the browser for a PDF copy)

Before publishing
  1. The "Download on the App Store" buttons are drawn in CSS. If you prefer Apple's
     official badge, download it from https://developer.apple.com/app-store/marketing/guidelines/
     and swap it in.
  2. Support email used everywhere: tedrasoft@gmail.com.
  3. Live address: https://cosmineanu.github.io/mobileapps/santarun/ (privacy policy: https://cosmineanu.github.io/mobileapps/santarun/privacy.html).

Folders
  css/style.css      Shared styles
  js/main.js         Snowfall effect + footer year (no cookies, no analytics)
  assets/img/        Game art exported from the Unity project (webp/jpg/png)
