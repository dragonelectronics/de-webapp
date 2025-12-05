/**
 * Contact Form API Endpoint
 * Handles contact form submissions and sends emails
 */

interface ContactFormData {
  firstName: string
  lastName: string
  email: string
  phone?: string
  subject: string
  message: string
}

export default defineEventHandler(async (event) => {
  // Only allow POST requests
  if (event.node.req.method !== 'POST') {
    throw createError({
      statusCode: 405,
      message: 'Method not allowed'
    })
  }

  try {
    // Get form data from request body
    const body = await readBody<ContactFormData>(event)

    // Validate required fields
    if (!body.firstName || !body.lastName || !body.email || !body.subject || !body.message) {
      throw createError({
        statusCode: 400,
        message: 'Missing required fields. Please fill in all required information.'
      })
    }

    // Validate email format
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(body.email)) {
      throw createError({
        statusCode: 400,
        message: 'Invalid email address format.'
      })
    }

    // Get runtime config for email settings
    const config = useRuntimeConfig()
    const recipientEmail = process.env.CONTACT_EMAIL || config.public?.CONTACT_EMAIL || 'support@dragonelectronics.net'
    const siteName = process.env.SITE_NAME || 'Dragon Electronics'

    // Format email content
    const emailSubject = `Contact Form: ${body.subject}`
    const emailBody = `
New Contact Form Submission

From: ${body.firstName} ${body.lastName}
Email: ${body.email}
${body.phone ? `Phone: ${body.phone}` : ''}

Subject: ${body.subject}

Message:
${body.message}

---
This email was sent from the contact form on ${siteName}
`

    // Option 1: Send email via WordPress REST API (if WordPress Contact Form plugin is set up)
    // Option 2: Send email directly using Node.js email service
    // Option 3: Store in database and send via WordPress cron
    
    // For now, we'll use a simple approach: log and return success
    // You can integrate with your email service (SendGrid, Mailgun, SMTP, etc.)
    
    // TODO: Replace with actual email sending logic
    // Example integration options:
    // 1. WordPress REST API endpoint for contact forms
    // 2. SMTP using nodemailer
    // 3. Third-party service (SendGrid, Mailgun, etc.)
    
    // Log the submission (in production, you might want to store this in a database)
    console.log('Contact form submission received:', {
      from: `${body.firstName} ${body.lastName}`,
      email: body.email,
      subject: body.subject,
      timestamp: new Date().toISOString()
    })

    // TODO: Implement email sending
    // Example with nodemailer (uncomment and configure):
    /*
    import nodemailer from 'nodemailer'
    
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })

    await transporter.sendMail({
      from: process.env.SMTP_FROM || body.email,
      to: recipientEmail,
      subject: emailSubject,
      text: emailBody,
      replyTo: body.email
    })
    */

    // For WordPress integration (uncomment if you have a WordPress contact form endpoint):
    /*
    const wordpressUrl = config.public?.WORDPRESS_URL || process.env.WORDPRESS_URL
    if (wordpressUrl) {
      await $fetch(`${wordpressUrl}/wp-json/wp/v2/contact-form`, {
        method: 'POST',
        body: {
          name: `${body.firstName} ${body.lastName}`,
          email: body.email,
          phone: body.phone,
          subject: body.subject,
          message: body.message
        }
      })
    }
    */

    // Return success response
    return {
      success: true,
      message: 'Thank you for contacting us! We will get back to you within 24 hours.'
    }
  } catch (error: any) {
    // Handle errors
    if (error.statusCode) {
      throw error
    }

    console.error('Contact form error:', error)
    
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to process contact form submission. Please try again later.'
    })
  }
})

