const { MongoClient, ServerApiVersion } = require('mongodb')
const uri = "mongodb+srv://rahmadaniasqi:NJJ75PbqZlPsQ7th@cluster00.rivxhd6.mongodb.net/?retryWrites=true&w=majority&appName=cluster00"

let _db

const mongoConnect = (callback) => {
   MongoClient.connect(uri, {
      serverApi: {
         version: ServerApiVersion.v1,
         strict: true,
         deprecationErrors: true,
      }
   })
      .then(client => {
         console.log('Connected to MongoDB!')
         _db = client.db('shop')
         callback()
      })
      .catch(err => {
         console.log('MongoDB connection error:', err)
         throw err
      })
}

const getDb = () => {
   if (_db) {
      return _db
   }
   throw 'No database found!'
}

module.exports = {
   mongoConnect,
   getDb
}