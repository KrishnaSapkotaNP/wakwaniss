# Shree Wakwani Secondary School

A bilingual React and Vite portal for Shree Wakwani Secondary School in Sunwal–11, Jargaha, Nawalparasi, Nepal.

## Run locally

Use Node.js 22.12+ or a newer LTS release.

```sh
npm ci
npm run dev
```

Run `npm run build` to create `dist/`, then `npm run preview` to preview the production build. A static host should route direct requests for `/admin` and `/faculties` to `index.html` for client-side routing.

The public notice panel reads the existing Supabase `notices` table. Written notices appear in the language used by the author. When the feed is empty or unavailable, the portal shows general notice topics and contact links. The existing admin route checks a hard-coded client-side password. Before deploying publicly, move admin authentication to the server or Supabase Auth, rotate the exposed password, and verify write policies on the notices table.

Update page copy, program information, and photo titles in `src/schoolContent.js`. The principal’s message is a draft. The Facebook and YouTube links open school-name searches until official profiles are verified.

Edit each teacher’s `<FacultyCard>` in `src/FacultyDirectory.jsx`. Use English and Nepali strings for the name and subject, and an approved public phone number for `contact`. Update the sample section heading and description as you replace the placeholders. The principal’s name and role are shared with the homepage and live in `src/schoolContent.js`.

## Connect the photo gallery to Google Drive

1. In Google Drive, create a folder for the gallery photos. Under **General access**, choose **Anyone with the link** and the **Viewer** role. Put the images directly in the folder. [Google Drive sharing help](https://support.google.com/drive/answer/7166529?hl=en)
2. In your Google Cloud project, enable the [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com) and [create an API key](https://developers.google.com/workspace/guides/create-credentials#api-key). The Standard Tier is available at no cost within its published quotas. [Drive API usage limits](https://developers.google.com/workspace/drive/api/guides/quotas)
3. Restrict the browser key to the **Google Drive API** and your site's HTTP referrers. Include `http://localhost:5173/*` for local testing if you use the default Vite URL. The browser can read the key. [Google Cloud key restrictions](https://docs.cloud.google.com/docs/authentication/api-keys#api_key_restrictions)
4. Copy `.env.example` to `.env.local`. Set `VITE_GOOGLE_API_KEY` and `VITE_GOOGLE_FOLDER_ID`. The ID is the part after `/folders/` and before any `?` in the folder link. If the link includes `resourcekey`, put its value in `VITE_GOOGLE_FOLDER_RESOURCE_KEY`. [Drive resource keys](https://developers.google.com/workspace/drive/api/guides/resource-keys)
5. Restart `npm run dev` for local testing, or set the variables on your host and rebuild. When the Drive variables are absent, the homepage gallery uses the bundled school photos.

To use the gallery elsewhere, import the default export from `src/GoogleDrivePhotoGallery.jsx` and render `<GoogleDrivePhotoGallery />`. Use `lang={1}` for Nepali and pass a unique `id` if there are multiple galleries on the page. In Create React App, use the same variable names with `REACT_APP_` in place of `VITE_`.

## One-time website launch

1. Run `supabase/school-launch.sql` in the project's Supabase SQL Editor. It creates the shared launch record and allows the Vercel Function to claim it once.
2. In Vercel Project Settings → Environment Variables, set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a strong random `LAUNCH_CODE` for the relevant deployment environment. Use at least 16 random characters. Keep the server variables out of client-side `VITE_` variables. The overlay appears when `/api/launch` confirms that a launch is pending.
3. Redeploy and open the homepage on the ceremony display. Enter the code on that device. Other devices wait for the same launch time and dismiss their overlay automatically. The countdown plays on the device that claimed the launch, and the database keeps the site unlocked after refreshes or redeploys.

Use a separate Supabase project for a rehearsal so it has its own launch record. The overlay is designed for a ceremony on an existing public site. The site's static files and public data remain accessible during the overlay.

## Image credits

| Local file in `public/assets/images/` | Source |
| --- | --- |
| `wakwaniSS_logo.jpg` | Supplied school logo |
| `wakwaniSCHOOL1.jpg`, `wakwani52annualday.jpg`, and `wakwaniSports1.jpg` | Supplied campus, annual day, and sports photos |
| `wakwanichldclubredcrossmembers.jpg` and `wakwanichildclubredcross.jpg` | Supplied Child Club and Red Cross photos |
| `nepal-flag.svg` | Wikimedia Commons [flag](https://commons.wikimedia.org/wiki/File:Flag_of_Nepal.svg) |

Local font licenses are included in `public/assets/fonts/`.

School programs and facilities were cross-checked against the [Collegenp listing](https://www.collegenp.com/school/wakwani-secondary-school). Emergency numbers follow the [Ministry of Foreign Affairs handbook](https://mofa.gov.np/wp-content/uploads/2024/08/Protocol-and-Consular-Handbook-August-2024.pdf#page=83).
