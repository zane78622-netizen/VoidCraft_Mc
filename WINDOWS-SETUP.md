# VOID CRAFT on Windows

## Start on your PC

1. Install **Node.js 24 LTS** from https://nodejs.org. Keep the default installation options, including npm.
2. Right-click the VOID CRAFT ZIP and choose **Extract All**. Do not run files from inside the ZIP.
3. Open the extracted `VOID-CRAFT` folder and double-click **start-local.cmd**.
4. On the first launch, dependencies download automatically. Your browser then opens **http://127.0.0.1:8080**.
5. Keep the command window open while using the website. Press **Ctrl+C** to stop it. Double-click **start-local.cmd** to start it again.

If the browser does not open, enter http://127.0.0.1:8080 manually after the command window says the website is ready.

## What runs locally

The website runs on your PC and is accessible only from that PC. Accounts, tickets, profiles, announcements, and other saved community data still use the existing **Lovable Cloud** connection. **Internet is required**; this is not an offline or local-database edition.

The included `.env.local` contains only the public connection settings needed by this website. Do not replace them with private administrator credentials. The PC copy and the Lovable preview share the same saved community data, so changes made locally affect that community too.

New member accounts do not require email confirmation. Founder access is not automatically granted and still requires separate trusted ownership verification. Existing staff permissions remain in force.

Password-reset links may require adding `http://127.0.0.1:8080/reset-password` to the allowed redirect addresses in Lovable's **More → Users → Auth settings → Advanced**. No social sign-in is included in this copy.

## Later: put it on hosting

Keep this folder: it contains the editable website source. You can publish from Lovable, or deploy this source to a compatible host following https://docs.lovable.dev/tips-tricks/deployment-hosting-ownership.

This is a full website with server-side management actions, not just HTML files. A static-only host or uploading the source to a basic web folder will not run those actions. Hosting must support TanStack Start and the selected server runtime; this project currently targets Cloudflare Workers. Configure the public browser connection settings and matching server connection settings on the host, and add the hosted password-reset address to the allowed redirects.

The Windows launcher is for local use only; do not expose the development server to the internet. No hosting deployment or database migration is performed by this download.

## Troubleshooting

- **Node is not found:** install Node.js, then reopen the launcher.
- **Dependency installation fails:** check your internet connection and try again; save the last error message if it still fails.
- **Port 8080 is in use:** stop the other program using that port, then reopen the launcher.
- **The page closes when the command window closes:** leave that window open while using the site.

The export was checked by launching it and opening it in a browser in the development environment. The Windows batch launcher itself has not been executed on a Windows computer.