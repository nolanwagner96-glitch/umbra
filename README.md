# Umbra

The website for Umbra, a Windows app that makes turning your PC on and off look good.

Everything is in `public`. No build step. Open `public/index.html` to look at it, or push to `main` and Cloudflare puts it live.

To ship a new version of the app, replace `public/Umbra.zip` and change the version number in `public/download.html`. Keep the zip under 25 MB or Cloudflare won't take it.
