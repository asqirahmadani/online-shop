const { publishToQueue } = require('../utils/rabbitmq')

const sendEmailViaQueue = async (emailData) => {
   try {
      await publishToQueue('email_queue', {
         type: 'send_email',
         data: emailData,
         timestamp: new Date().toISOString(),
         id: Math.random().toString(36).substr(2, 9)
      })

      console.log('📧 Email queued successfully for:', emailData.to)
      return true
   } catch (error) {
      console.error('Failed to queue email:', error)
      throw error
   }
}

// Email templates
const emailTemplates = {
   welcome: (name, email) => ({
      to: email,
      from: 'noreply@yourapp.com',
      subject: 'Welcome to Our App!',
      html: `
         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #333; text-align: center;">Welcome ${name}! 🎉</h1>
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
               <p style="font-size: 16px; line-height: 1.5;">Thank you for signing up to our application!</p>
               <p style="font-size: 14px;">Your account details:</p>
               <ul style="background: white; padding: 15px; border-left: 4px solid #007bff;">
                  <li><strong>Name:</strong> ${name}</li>
                  <li><strong>Email:</strong> ${email}</li>
                  <li><strong>Registration Date:</strong> ${new Date().toLocaleDateString()}</li>
               </ul>
            </div>
            <div style="text-align: center; margin: 30px 0;">
               <p style="color: #28a745; font-weight: bold;">✅ Your account is now active!</p>
               <p>You can now login and start using our services.</p>
            </div>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #666; font-size: 12px; text-align: center;">
               This is an automated message sent via RabbitMQ. Please do not reply to this email.
            </p>
         </div>
      `,
      text: `Welcome ${name}! Thank you for signing up to our application. Your account is now active and you can login with email: ${email}. Registration date: ${new Date().toLocaleDateString()}`
   }),

   passwordReset: (name, email, resetToken) => ({
      to: email,
      from: 'noreply@yourapp.com',
      subject: 'Password Reset Request',
      html: `
         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #dc3545;">🔐 Password Reset Request</h1>
            <p>Hi ${name},</p>
            <p>You requested a password reset for your account.</p>
            <div style="text-align: center; margin: 30px 0;">
               <a href="http://localhost:3000/reset-password/${resetToken}" 
                  style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                  Reset Your Password
               </a>
            </div>
            <p style="color: #856404; background: #fff3cd; padding: 10px; border-radius: 5px;">
               <strong>⚠️ Important:</strong> This link will expire in 1 hour for security reasons.
            </p>
            <p style="font-size: 14px; color: #666;">
               If you didn't request this reset, please ignore this email. Your password will remain unchanged.
            </p>
         </div>
      `
   })
}

module.exports = {
   sendEmailViaQueue,
   emailTemplates
}