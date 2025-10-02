const mongoose = require('mongoose')
const { Schema } = mongoose

const productSchema = new Schema({
   title: {
      type: String,
      required: true
   },
   price: {
      type: Number,
      required: true
   },
   description: {
      type: String,
      required: true
   },
   imageUrl: {
      type: String,
      required: true
   },
   userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
   }
})

module.exports = mongoose.model('Product', productSchema)

// const { getDb } = require('../utils/database')
// const { ObjectId } = require('mongodb')

// class Product {
//    constructor(title, price, description, imageUrl, id, userId) {
//       this.title = title
//       this.price = price
//       this.description = description
//       this.imageUrl = imageUrl
//       if (id) {
//          try {
//             this._id = ObjectId.createFromHexString(id)
//          } catch (error) {
//             throw new Error(`Invalid object id: ${id}`)
//          }
//       }
//       this.userId = userId
//    }

//    save() {
//       const db = getDb()
//       let dbOp
//       if (this._id) {
//          const updateData = {
//             title: this.title,
//             price: this.price,
//             description: this.description,
//             imageUrl: this.imageUrl
//          }
//          dbOp = db.collection('products').updateOne({ _id: this._id }, { $set: updateData })
//       } else {
//          dbOp = db.collection('products').insertOne(this)
//       }
//       return dbOp
//          .then(result => {
//             console.log(result)
//          })
//          .catch(err => {
//             console.log(err)
//          })
//    }

//    static fetchAll() {
//       const db = getDb()
//       return db.collection('products')
//          .find()
//          .toArray()
//          .then(products => {
//             console.log(products)
//             return products
//          })
//          .catch(err => {
//             console.log(err)
//          })
//    }

//    static findById(prodId) {
//       const db = getDb()
//       const objectId = ObjectId.createFromHexString(prodId)
//       return db.collection('products')
//          .findOne({ _id: objectId })
//          .then(product => {
//             console.log(product)
//             return product
//          })
//          .catch(err => {
//             console.log(err)
//          })
//    }

//    static deleteById(prodId) {
//       const db = getDb()
//       const objectId = ObjectId.createFromHexString(prodId)
//       return db.collection('products')
//          .deleteOne({ _id: objectId })
//          .then(product => {
//             console.log(product)
//             return product
//          })
//          .catch(err => {
//             console.log(err)
//          })
//    }
// }

// module.exports = Product