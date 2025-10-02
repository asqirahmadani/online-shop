const { connectRabbitMQ } = require('../utils/rabbitmq')
const nodemailer = require('nodemailer')

class EmailWorker {
   constructor() {
      this.connection = null
      this.channel = null
      this.transporter = null
      this.isProcessing = false
   }

   createEmailTransporter = () => {
      return nodemailer.createTransport({
         service: 'gmail',
         auth: {
            user: 'rahmadaniasqi@gmail.com',
            pass: 'vbzl jitm kaom neew'
         }
      })
   }

   async initialize() {
      try {
         console.log('🚀 Initializing Email Worker...')

         // Connect to RabbitMQ
         const { connection, channel } = await connectRabbitMQ()
         this.connection = connection
         this.channel = channel

         // Setup email transporter
         this.transporter = this.createEmailTransporter()

         // Verify email connection
         await this.verifyEmailConnection()

         console.log('✅ Email Worker initialized successfully')
         return true

      } catch (error) {
         console.error('❌ Failed to initialize Email Worker:', error)
         throw error
      }
   }

   async verifyEmailConnection() {
      try {
         await this.transporter.verify()
         console.log('✅ Email transporter verified')
      } catch (error) {
         console.error('❌ Email transporter verification failed:', error)
         throw error
      }
   }

   async startProcessing() {
      if (this.isProcessing) {
         console.log('⚠️  Worker already processing')
         return
      }

      this.isProcessing = true
      console.log('🔄 Email Worker started - listening for messages...')
      console.log('📬 Queue: email_queue')
      console.log('💡 Press CTRL+C to stop\n')

      try {
         // Set prefetch to 1 (process one message at a time)
         await this.channel.prefetch(1)

         // Start consuming messages CONTINUOUSLY
         await this.channel.consume('email_queue', async (message) => {
            if (message) {
               await this.processMessage(message)
            }
         }, {
            noAck: false // Manual acknowledgment
         })

      } catch (error) {
         console.error('❌ Error starting message processing:', error)
         this.isProcessing = false
         throw error
      }
   }

   async processMessage(message) {
      const startTime = Date.now()
      let messageData, emailData

      try {
         // Parse message
         messageData = JSON.parse(message.content.toString())
         emailData = messageData.data

         console.log(`📨 [${new Date().toLocaleTimeString()}] Processing email:`)
         console.log(`   ID: ${messageData.id}`)
         console.log(`   To: ${emailData.to}`)
         console.log(`   Subject: ${emailData.subject}`)

         // Send email
         const result = await this.transporter.sendMail(emailData)

         const duration = Date.now() - startTime
         console.log(`✅ [${new Date().toLocaleTimeString()}] Email sent successfully! (${duration}ms)`)
         console.log(`   Message ID: ${result.messageId}`)
         console.log(`   Response: ${result.response}`)
         console.log('   ---')

         // Acknowledge message (remove from queue)
         this.channel.ack(message)

      } catch (error) {
         const duration = Date.now() - startTime
         console.error(`❌ [${new Date().toLocaleTimeString()}] Failed to send email (${duration}ms):`)
         console.error(`   To: ${emailData?.to || 'unknown'}`)
         console.error(`   Error: ${error.message}`)
         console.error('   ---')

         // Reject message and requeue for retry
         this.channel.nack(message, false, true)
      }
   }

   async shutdown() {
      console.log('\n⏹️  Shutting down Email Worker...')

      this.isProcessing = false

      try {
         if (this.channel) {
            await this.channel.close()
            console.log('📪 Channel closed')
         }

         if (this.connection) {
            await this.connection.close()
            console.log('🔌 RabbitMQ connection closed')
         }

         console.log('👋 Email Worker shutdown complete')

      } catch (error) {
         console.error('Error during shutdown:', error)
      }
   }
}

const emailWorker = new EmailWorker()

process.on('SIGINT', async () => {
   await emailWorker.shutdown()
   process.exit(0)
})

process.on('SIGTERM', async () => {
   await emailWorker.shutdown()
   process.exit(0)
})

process.on('uncaughtException', (error) => {
   console.error('Uncaught Exception:', error)
   emailWorker.shutdown().then(() => process.exit(1))
})

process.on('unhandledRejection', (reason, promise) => {
   console.error('Unhandled Rejection at:', promise, 'reason:', reason)
   emailWorker.shutdown().then(() => process.exit(1))
})

async function startWorker() {
   try {
      console.log('🌟 Starting Email Worker Service...')
      console.log('🕐 Timestamp:', new Date().toISOString())
      console.log('📍 Working directory:', process.cwd())
      console.log('')

      await emailWorker.initialize()
      await emailWorker.startProcessing()

   } catch (error) {
      console.error('❌ Failed to start Email Worker:', error)
      process.exit(1)
   }
}

// Auto-start if run directly
if (require.main === module) {
   startWorker()
}

module.exports = { EmailWorker, startWorker }