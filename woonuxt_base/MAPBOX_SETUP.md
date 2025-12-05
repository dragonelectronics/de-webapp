# Mapbox Token Setup

## Quick Setup

The Mapbox token will automatically load from your `.env` file. Just add it once and the map will work automatically!

## Steps to Add Token

### 1. Get Your Mapbox Token

1. Go to https://account.mapbox.com/
2. Sign up or log in
3. Navigate to your **Access Tokens** page
4. Copy your **Default Public Token** (starts with `pk.`)

### 2. Add to `.env` File

Create or edit the `.env` file in the `woonuxt_base` directory:

```env
MAPBOX_TOKEN=pk.your_token_here
```

**Example:**
```env
MAPBOX_TOKEN=pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjazE4eXJtZW4wMDBvM2xsaXZ2cmtrNGF6In0.abc123def456
```

### 3. Restart Your Dev Server

After adding the token to `.env`, restart your Nuxt dev server:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

## How It Works

✅ **If token is in `.env`**: Map loads automatically - no manual input needed!  
🔧 **If token is NOT in `.env`**: Users will see an input form to enter token manually

## File Locations

- **Component**: `woonuxt_base/app/components/MapboxMap.vue`
- **Config**: `woonuxt_base/nuxt.config.ts` (already configured)
- **Environment**: `woonuxt_base/.env` (you need to create/add this)

## Security Note

- Mapbox public tokens (`pk.*`) are safe to expose client-side
- They're already public in your browser when the map loads
- Just make sure you set **URL restrictions** in Mapbox dashboard for production:
  - Go to Mapbox dashboard → Access Tokens
  - Click on your token
  - Add URL restrictions (e.g., `https://dragonelectronics.net/*`)

## Troubleshooting

**Map not loading?**
1. Check that `.env` file is in the `woonuxt_base` directory
2. Verify the token starts with `pk.`
3. Make sure you restarted the dev server after adding token
4. Check browser console for errors

**Still seeing token input form?**
- Token might not be loading from `.env`
- Check that `MAPBOX_TOKEN` is spelled correctly (all caps)
- Make sure there are no spaces around the `=` sign

## Production Deployment

For production, add the environment variable to your hosting platform:

- **Vercel/Netlify**: Add in Environment Variables settings
- **Docker**: Add to `docker.env` or docker-compose environment
- **Server**: Add to system environment variables or `.env` file


