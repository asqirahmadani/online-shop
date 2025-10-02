const mongoose = require('mongoose')
const { Schema } = require('mongoose')

const userSchema = new Schema({
   name: {
      type: String,
      required: true
   },
   email: {
      type: String,
      required: true
   },
   password: {
      type: String,
      required: true
   },
   resetToken: String,
   resetTokenExp: Date,
   cart: {
      items: [
         {
            productId: { type: Schema.Types.ObjectId, required: true, ref: 'Product' },
            quantity: { type: Number, required: true }
         }
      ]
   }
})

userSchema.methods.addToCart = function (product) {
   const cartProductIndex = this.cart.items.findIndex(cp => {
      return cp.productId.toString() === product._id.toString()
   })

   let newQuantity = 1
   const updatedCartItems = [...this.cart.items]

   if (cartProductIndex >= 0) {
      newQuantity = this.cart.items[cartProductIndex].quantity + 1
      updatedCartItems[cartProductIndex].quantity = newQuantity
   } else {
      updatedCartItems.push({ productId: product._id, quantity: newQuantity })
   }

   const updatedCart = { items: updatedCartItems }
   this.cart = updatedCart
   return this.save()
}

userSchema.methods.removeFromCart = function (prodId) {
   const updatedCartItems = this.cart.items.filter(item => {
      return item.productId.toString() !== prodId.toString()
   })
   this.cart.items = updatedCartItems
   return this.save()
}

userSchema.methods.clearCart = function () {
   this.cart = { items: [] }
   return this.save()
}

module.exports = mongoose.model('User', userSchema)

// const { getDb } = require('../utils/database')
// const { ObjectId } = require('mongodb')

// class User {
//    constructor(username, email, cart, id) {
//       this.username = username
//       this.email = email
//       this.cart = cart
//       this._id = id
//    }

//    save() {
//       const db = getDb()
//       return db.collection('users')
//          .insertOne(this)
//          .then(user => {
//             console.log(user)
//             return user
//          })
//          .catch(err => {
//             console.error(err)
//             throw new Error('Failed to create user')
//          })
//    }

//    addToCart(product) {
//       const cartProductIndex = this.cart.items.findIndex(cp => {
//          return cp.productId.toString() === product._id.toString()
//       })

//       const updatedCartItems = [...this.cart.items]
//       let newQuantity = 1

//       if (cartProductIndex >= 0) {
//          newQuantity = this.cart.items[cartProductIndex].quantity + 1
//          updatedCartItems[cartProductIndex].quantity = newQuantity
//       } else {
//          updatedCartItems.push({ productId: product._id, quantity: newQuantity })
//       }

//       const updatedCart = { items: updatedCartItems }
//       const db = getDb()
//       return db.collection('users').updateOne(
//          { _id: this._id },
//          { $set: { cart: updatedCart } }
//       )
//    }

//    getCart() {
//       const db = getDb()
//       const productIds = this.cart.items.map(prod => {
//          return prod.productId
//       })
//       return db.collection('products')
//          .find({ _id: { $in: productIds } }).toArray()
//          .then(products => {
//             return products.map(prod => {
//                return {
//                   ...prod,
//                   quantity: this.cart.items.find(i => {
//                      return i.productId.toString() === prod._id.toString()
//                   }).quantity
//                }
//             })
//          })
//          .catch(err => {
//             console.error(err)
//          })
//    }

//    deleteItemFromCart(prodId) {
//       const updatedCartItems = this.cart.items.filter(item => {
//          return item.productId.toString() !== prodId.toString()
//       })
//       const db = getDb()
//       return db.collection('users').updateOne(
//          { _id: this._id },
//          { $set: { cart: { items: updatedCartItems } } }
//       )
//    }

//    getOrders() {
//       const db = getDb()
//       return db.collection('orders').find({ 'user._id': this._id }).toArray()
//    }

//    addOrder() {
//       const db = getDb()
//       return this.getCart()
//          .then(products => {
//             const order = {
//                items: products,
//                user: {
//                   _id: this._id,
//                   name: this.username,
//                   email: this.email
//                }
//             }
//             return db.collection('orders')
//                .insertOne(order)
//                .then(result => {
//                   this.cart = { items: [] }
//                   return db.collection('users').updateOne(
//                      { _id: this._id },
//                      { $set: { cart: { items: [] } } }
//                   )
//                })
//                .catch(err => {
//                   console.log(err)
//                })
//          })
//    }

//    static findById(userId) {
//       const db = getDb()
//       const objectId = ObjectId.createFromHexString(userId)
//       return db.collection('users')
//          .findOne({ _id: objectId })
//          .then(user => {
//             console.log(user)
//             return user
//          })
//          .catch(err => {
//             console.error(err)
//             throw new Error('Failed to find user')
//          })
//    }
// }

// module.exports = User