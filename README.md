# Say & It Becomes

## Deploying to Vercel (no coding required)

### 1. Get this code onto GitHub
- Go to github.com, sign in (or create a free account)
- Click the **+** in the top right → **New repository**
- Name it `say-and-it-becomes`, keep it Private or Public, click **Create repository**
- On the next page click **uploading an existing file**
- Drag in every file and folder from this project (keep the folder structure —
  `api/generate.js` and `src/App.jsx` need to stay in their subfolders)
- Click **Commit changes**

### 2. Import it into Vercel
- Go to vercel.com, sign in with your GitHub account
- Click **Add New → Project**
- Select the `say-and-it-becomes` repo → **Import**
- Vercel will detect it's a Vite project automatically — leave the defaults

### 3. Add your Anthropic API key
- Before clicking Deploy, open **Environment Variables**
- Add one:
  - Name: `ANTHROPIC_API_KEY`
  - Value: your key from console.anthropic.com
- Click **Deploy**

### 4. Test it
- Vercel gives you a live URL (like `say-and-it-becomes.vercel.app`)
- Open it, sign up with a real email, confirm the affirmation generates,
  save one to the Gallery, and check your Supabase dashboard
  (Authentication → Users, and the `profiles`/`affirmations` tables) to
  confirm the data actually landed there
- Once confirmed, that URL is what you send to friends

## What's already wired in
- Supabase project URL and public key are already in `src/App.jsx` — safe to
  keep there, that's how Supabase is designed to be used client-side
- Your Anthropic key stays server-side only, in the `api/generate.js`
  function, read from the `ANTHROPIC_API_KEY` environment variable — never
  exposed to the browser
- Voice playback uses the browser's built-in text-to-speech. Swapping in
  ElevenLabs later means adding a second serverless function
  (`api/speak.js`) the same way `api/generate.js` was added, with an
  `ELEVENLABS_API_KEY` environment variable alongside the Anthropic one
