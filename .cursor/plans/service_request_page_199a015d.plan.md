---
name: Service Request Page
overview: Create a user-friendly service request page for customers to submit appliance repair requests with file attachments, appointment scheduling, and proper form validation. Update navigation menu and footer to link to the new page.
todos:
  - id: create-page
    content: Create service-request.vue page with hero section and comprehensive form
    status: completed
  - id: create-api
    content: Create service-request.post.ts API endpoint with email functionality
    status: completed
  - id: update-header
    content: Update AppHeader.vue to link Care Support menu item to /service-request
    status: completed
  - id: update-footer
    content: Add Service Request link to footer Customer Service section
    status: completed
isProject: false
---

# Service Request Page Implementation

## Architecture Overview

The implementation follows existing patterns from the contact and careers pages:

- Page: `[woonuxt_base/app/pages/service-request.vue](woonuxt_base/app/pages/service-request.vue)` (new)
- API: `[woonuxt_base/server/api/service-request.post.ts](woonuxt_base/server/api/service-request.post.ts)` (new)
- Route: `/service-request` (Nuxt auto-routing)

```mermaid
flowchart TD
    User[User] -->|Fills Form| ServicePage[service-request.vue]
    ServicePage -->|Validates| Validation{Valid?}
    Validation -->|No| ErrorMsg[Show Error]
    Validation -->|Yes| Submit[Submit Form]
    Submit -->|POST /api/service-request| API[service-request.post.ts]
    API -->|Validates| APIValidation{Valid?}
    APIValidation -->|No| APIError[Return 400 Error]
    APIValidation -->|Yes| SendEmail[Send via SMTP]
    SendEmail --> Success[Return Success]
    Success --> ServicePage
    APIError --> ServicePage
```



## Page Structure

### Hero/Introduction Section

- **Headline**: "Appliance Service Request"
- **Description**: Welcome message explaining the service process
- **Service hours info**: Mon-Fri 08:00-17:00 (from existing contact page pattern)
- **Notice**: Service team confirmation message about appointment availability

### Form Layout (Two-Column on Desktop)

**Personal Information Section:**

- Auto-fill from logged-in user if available (using `useAuth()` composable)
- Fields: First Name, Last Name, Email (from customer data)
- Address (textarea), Phone Number, Alternative Phone Number

**Product Details Section:**

- Product Type (dropdown with 22 options as specified)
- Model Number (text input)
- Serial Number (text input)
- Date of Purchase (date picker)
- Warranty Status (radio buttons: Yes/No/Not sure)
- Previous Repair (radio buttons: Yes/No)

**Issue Description Section:**

- Fault Description (textarea, required)

**File Attachments:**

- Label Picture upload (required)
- Video/Photo upload (optional, multiple files)
- Max file size: 10MB per file
- Allowed types: JPEG, PNG, PDF, MP4 (for videos)
- Drag-and-drop + click to upload
- File preview with remove button

**Appointment Scheduling:**

- Preferred Date (date picker, future dates only, exclude past dates)
- Preferred Time Slot (select dropdown)
  - 9:00 - 11:00
  - 11:00 - 13:00
  - 13:00 - 15:00
  - 15:00 - 16:30
- Disclaimer note about confirmation

## Key Features

### Form Validation

- Real-time validation using computed `isFormValid`
- Email regex validation
- Required field checks
- File size/type validation
- Phone number format validation (Mauritius format: +230 or 8 digits)

### File Upload Handling

Pattern from `[careers.vue](woonuxt_base/app/pages/careers.vue)`:

- Convert files to base64 for API transmission
- Display file preview with filename and size
- Remove button for each file
- Visual upload area with drag-and-drop

### Styling

Mobile-first approach using Tailwind CSS classes consistent with `[contact.vue](woonuxt_base/app/pages/contact.vue)`:

- Grid layout: `grid grid-cols-1 md:grid-cols-2 gap-4`
- Input styling: `w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white`
- Card container: `bg-white rounded-lg border shadow-sm`
- Error/success transitions using Vue `<Transition>` component

### Product Type Options

Complete dropdown list:

```typescript
const productTypes = [
  'AIR CONDITIONER',
  'BUILT-IN DISHWASHER',
  'BUILT-IN HOB',
  'BUILT-IN MICROWAVE OVEN',
  'BUILT-IN OVEN',
  'BUILT-IN WINE CELLAR',
  'COMMERCIAL AC',
  'COMMERCIAL TV',
  'DIGITAL SIGNAGE',
  'DISHWASHER',
  'DRYER',
  'FREEZER',
  'KITCHEN HOOD',
  'LCD|LED TV',
  'MULTI SPLIT AIR CON',
  'MULTI V',
  'OTHER ITEM',
  'REFRIGERATOR',
  'WASHER DRYER',
  'WASHING MACHINE',
  'ELECTRIC/GAS COOKER',
  'TV SIGNAGE'
]
```

## API Implementation

Create `[woonuxt_base/server/api/service-request.post.ts](woonuxt_base/server/api/service-request.post.ts)` following the pattern from `[careers.post.ts](woonuxt_base/server/api/careers.post.ts)`:

**Request Body Interface:**

```typescript
interface ServiceRequestData {
  firstName: string
  lastName: string
  email: string
  address: string
  phoneNumber: string
  alternativePhone: string
  productType: string
  model: string
  serialNumber: string
  dateOfPurchase: string
  faultDescription: string
  warrantyStatus: string
  previousRepair: string
  preferredDate: string
  preferredTime: string
  attachments: Array<{
    filename: string
    content: string // base64
    contentType: string
    type: 'label' | 'media' // to distinguish between label picture and video/photo
  }>
}
```

**Email Template:**

- HTML formatted email with service request details
- Attachments included (label picture + optional media files)
- Send to: `process.env.SERVICE_EMAIL || process.env.CONTACT_EMAIL`
- Reply-to: customer email

**Validation:**

- Required fields check
- Email format validation
- Date validation (no past dates)
- File size limits (10MB per file)
- At least one label picture attachment required

## Navigation Updates

### Header Menu (AppHeader.vue)

Update `[woonuxt_base/app/components/generalElements/AppHeader.vue](woonuxt_base/app/components/generalElements/AppHeader.vue)` line 395:

```vue
<NuxtLink
  to="/service-request"
  class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
  @click="closeCareDropdown"
>
```

### Footer Links (AppFooter.vue)

Update `[woonuxt_base/app/components/generalElements/AppFooter.vue](woonuxt_base/app/components/generalElements/AppFooter.vue)` in Customer Service section (after line 43):

```vue
<NuxtLink to="/service-request" class="py-1.5 block hover:text-white transition-colors">Service Request</NuxtLink>
```

## SEO & Meta Tags

```typescript
useHead({
  title: 'Service Request | Dragon Electronics',
  meta: [
    {
      name: 'description',
      content: 'Request service for your LG appliance. Submit a service request with our expert technicians for repairs and maintenance.'
    }
  ]
})
```

## Success/Error Handling

- Loading state during submission with `LoadingIcon` component
- Success message: "Thank you! Your service request has been submitted. Our service team will contact you within 24-48 hours to confirm your appointment."
- Error message display with red background
- Form reset on successful submission
- Auto-clear messages after 5 seconds

## Dependencies

No new dependencies required:

- Uses existing `nodemailer` (already in careers.post.ts)
- Uses existing Nuxt/Vue composables
- Uses existing Tailwind CSS classes
- Uses existing `LoadingIcon` component

## Mobile Responsiveness

Grid breakpoints:

- Mobile: Single column, full width
- Tablet (md): Two columns for name fields, single for others
- Desktop (lg): Optimized spacing with max-width container

Form sections stacked vertically on mobile with proper spacing using `space-y-6`.