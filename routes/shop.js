const shopConttroller = require('../controllers/shop')
const auth = require('../middleware/auth')
const express = require('express')

const router = express.Router()

router
   .get('/', shopConttroller.getIndex)

   .get('/products', shopConttroller.getProducts)

   .get('/products/:productId', shopConttroller.getProduct)

   .get('/cart', auth, shopConttroller.getCart)

   .post('/cart', auth, shopConttroller.postCart)

   .post('/cart-delete-item', auth, shopConttroller.postCartDeleteProduct)

   .get('/checkout', auth, shopConttroller.getCheckout)

   .get('/checkout/success', shopConttroller.postOrders)

   .get('/checkout/cancel', shopConttroller.getCheckout)

   .post('/create-order', auth, shopConttroller.postOrders)

   .get('/orders', auth, shopConttroller.getOrders)

   .get('/order/:orderId', auth, shopConttroller.getInvoice)



module.exports = router