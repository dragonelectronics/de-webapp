# Contact Page Setup - Complete

## ✅ What's Been Implemented

### 1. **MapboxMap Component** (`woonuxt_base/app/components/MapboxMap.vue`)
   - Interactive map showing 9 store locations across Mauritius
   - Token-based initialization (users enter Mapbox token)
   - Custom LG-branded markers
   - Store popups with details
   - Click markers to see store info card
   - Fully responsive and mobile-friendly

### 2. **Contact Page** (`woonuxt_base/app/pages/contact.vue`)
   - Modern, mobile-first layout
   - Sticky title bar
   - Hero section
   - Interactive map section
   - Contact information cards
   - Service centers section
   - Contact form with validation
   - Success/error messaging
   - Extended hours notice

### 3. **API Route** (`woonuxt_base/server/api/contact.post.ts`)
   - Validates form data
   - Email format validation
   - Ready for email integration
   - Error handling
   - Logging for debugging

### 4. **Dependencies**
   - ✅ `mapbox-gl` installed (v3.17.0)
   - ✅ Uses existing `@nuxt/icon` for icons
   - ✅ Uses existing `LoadingIcon` component

## 🎨 Design Features

- **Mobile-First**: Responsive design that works on all devices
- **Brand Colors**: Uses your `primary` color scheme
- **Icons**: Iconify icons (`ion:location`, `ion:call`, `ion:mail`, `ion:time`)
- **Form Validation**: Real-time validation with visual feedback
- **Loading States**: Loading indicators during form submission
- **Error Handling**: User-friendly error messages

## 📋 Next Steps (Optional Enhancements)

### 1. **Email Integration**
The API route is set up but needs actual email sending. Choose one:

#### Option A: SMTP (Recommended for Production)
```bash
npm install nodemailer
npm install --save-dev @types/nodemailer
```

Then uncomment and configure the nodemailer section in `server/api/contact.post.ts`:
- Add SMTP credentials to `.env`:
  ```
  SMTP_HOST=smtp.example.com
  SMTP_PORT=587
  SMTP_SECURE=false
  SMTP_USER=your-email@example.com
  SMTP_PASS=your-password
  SMTP_FROM=noreply@dragonelectronics.net
  CONTACT_EMAIL=support@dragonelectronics.net
  ```

#### Option B: WordPress Integration
If you want to use WordPress to handle emails:
- Create a WordPress REST API endpoint
- Update the API route to forward requests to WordPress

#### Option C: Third-Party Services
- SendGrid
- Mailgun
- AWS SES

### 2. **Mapbox Token**
Users need to enter a Mapbox token manually. For production, consider:
- Storing token in environment variable
- Auto-loading from config
- Using a different map provider (Google Maps, OpenStreetMap)

To get a Mapbox token:
1. Sign up at https://mapbox.com
2. Get your public token from the dashboard
3. Add to `.env` (optional for auto-loading):
   ```
   MAPBOX_TOKEN=pk.your_token_here
   ```

### 3. **Environment Variables**
Add to your `.env` file:
```
CONTACT_EMAIL=support@dragonelectronics.net
SITE_NAME=Dragon Electronics
# Optional: For auto-loading Mapbox token
MAPBOX_TOKEN=pk.your_token_here
```

### 4. **Store Locations**
Current store locations are hardcoded in `MapboxMap.vue`. To make them dynamic:
- Move to a JSON file
- Fetch from WordPress/API
- Add to database

## 🔧 Configuration

The contact email is configured in:
- `nuxt.config.ts` - Runtime config
- `.env` - Environment variable (create if doesn't exist)

## 📝 Form Fields

The contact form includes:
- First Name (required)
- Last Name (required)
- Email (required, validated)
- Phone (optional)
- Subject (required)
- Message (required)

## 🎯 Features

- ✅ Mobile-responsive design
- ✅ Form validation
- ✅ Loading states
- ✅ Error handling
- ✅ Success messages
- ✅ Interactive map
- ✅ Store locations
- ✅ Contact information display
- ✅ Service center details

## 🚀 Testing

1. Start your dev server:
   ```bash
   npm run dev
   ```

2. Visit `/contact` page

3. Test the form:
   - Fill out all fields
   - Submit and check console for logs
   - Verify form resets on success

4. Test the map:
   - Enter a Mapbox token
   - Click markers to see store info
   - Test on mobile devices

## 📱 Mobile Optimization

- Sticky header adapts to mobile
- Map is touch-friendly
- Form fields are properly sized
- Icons scale appropriately
- Cards stack vertically on mobile

## 🎨 Customization

To customize:
- **Colors**: Uses your `primary` color from Tailwind config
- **Store Data**: Edit the `stores` array in `MapboxMap.vue`
- **Contact Info**: Update in `contact.vue`
- **Form Fields**: Modify the `form` reactive object

## 📞 Support

If you need help with:
- Email integration setup
- Mapbox token configuration
- Form customization
- Store location updates

All files are ready to use! Just configure email sending when ready.

