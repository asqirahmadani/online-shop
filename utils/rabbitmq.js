const amqp = require('amqplib')

let connection = null
let channel = null

const connectRabbitMQ = async () => {
   try {
      if (!connection) {
         connection = await amqp.connect('amqps://oiwzphsq:7-l0rHIUEt6K1WYWuDIbCylzWM8E8A6x@kebnekaise.lmq.cloudamqp.com/oiwzphsq')
         channel = await connection.createChannel()

         await channel.assertQueue('email_queue', { durable: true })
         console.log('✅ Connected to RabbitMQ')
      }

      return { connection, channel }
   } catch (error) {
      console.error('❌ RabbitMQ connection error:', error)
      throw error
   }
}

const publishToQueue = async (queueName, message) => {
   try {
      if (!channel) {
         await connectRabbitMQ()
      }

      const messageBuffer = Buffer.from(JSON.stringify(message))
      channel.sendToQueue(queueName, messageBuffer, { persistent: true })

      return true
   } catch (error) {
      console.error('❌ Failed to publish message:', error)
      throw error
   }
}

const closeConnection = async () => {
   try {
      if (channel) await channel.close()
      if (connection) await connection.close()
      console.log('🔌 RabbitMQ connection closed')
   } catch (error) {
      console.error('Error closing RabbitMQ:', error)
   }
}

module.exports = {
   connectRabbitMQ,
   publishToQueue,
   closeConnection
}