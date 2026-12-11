LANTERNFALL — GitHub Pages package

Files (upload all of them, side by side, no folders):
  index.html              the game
  manifest.webmanifest    app name, colours and icons (makes it installable)
  sw.js                   offline cache (the game works without a connection once opened)
  icon-192.png, icon-512.png, icon-maskable-512.png   app icons
  apple-touch-icon.png    iPhone / iPad home screen icon
  favicon-32.png          browser tab icon

PUTTING IT ONLINE
1. Sign in to github.com (a free account is fine).
2. Click New repository. Name it lanternfall, set it to Public, and create it.
3. On the new repository page, click "uploading an existing file".
   Drag in every file from this folder, then click Commit changes.
4. Open Settings > Pages. Under Build and deployment, set Source to
   "Deploy from a branch", Branch to "main" and folder "/ (root)". Save.
5. After a minute or two the game is live at:
   https://YOUR-USERNAME.github.io/lanternfall/
   (Settings > Pages shows the exact address.)

INSTALLING
- Chrome / Edge / Android: Options > Install Game (or the install icon in the address bar).
- iPhone / iPad: open the address in Safari, then Options > Install Game shows the
  Share > Add to Home Screen steps.

UPDATING THE GAME
1. In the repository, upload the new index.html (it replaces the old one). Commit.
2. Open sw.js in the repository, click the pencil, change the VERSION line
   (e.g. lanternfall-3.35-1 to lanternfall-3.35-2), and commit.
Players get the new version the next time they open the game after it has loaded once.

NOTE: saves are stored per site. Progress from the Claude version does not carry over,
and on iPhone the installed app keeps its progress separately from Safari.
