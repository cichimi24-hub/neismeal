<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# School Meal Tracker (급식조회 웹앱)

This is a small React + Vite web app that queries the NEIS Open API to display school meal information.

Quick notes:
- The default NEIS API key is already present in `constants.ts` for convenience.
- For production (Netlify) you should set the environment variable `VITE_NEIS_API_KEY` in Netlify site settings.

Local run

```bash
npm ci
npm run dev
```

Build

```bash
npm run build
```

Deploy to Netlify

1. Create a new site on Netlify and connect your Git repository.
2. Set the build command to `npm run build` and the publish directory to `dist` (the included `netlify.toml` already configures this).
3. In Site settings > Build & deploy > Environment, add `VITE_NEIS_API_KEY` with your NEIS API key (or use the default key).
4. Deploy the site.

If you prefer not to set the environment variable, the app will use the fallback key embedded in `constants.ts`.

Desktop (PyQt5)

There is also a simple PyQt5 desktop client in the `desktop/` folder. To run it:

1. Change to the `desktop` folder: `cd desktop`
2. Create a virtualenv and install requirements: `python -m venv .venv && .venv\Scripts\activate && pip install -r requirements.txt`
3. Run `python main.py`

You can override the API key for the desktop app with the `NEIS_API_KEY` environment variable.

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1xQOnfn-CjUWkG4-QA8Upaf2yfb_Y-iJO

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
