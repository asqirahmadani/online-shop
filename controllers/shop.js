const Product = require('../models/product')
const Order = require('../models/order')
const PDFDocument = require('pdfkit')
const path = require('path')
require('dotenv').config()
const fs = require('fs')

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const ITEMS_PER_PAGE = 2

exports.getProducts = (req, res, next) => {
   const page = +req.query.page || 1
   let totalItems

   Product.find()
      .countDocuments()
      .then(numProducts => {
         totalItems = numProducts
         return Product.find()
            .skip((page - 1) * ITEMS_PER_PAGE)
            .limit(ITEMS_PER_PAGE)
      })
      .then(products => {
         console.log('Get all Products successfully!!')
         res.render('shop/product-list', {
            prods: products,
            pageTitle: 'My Shop',
            path: '/products',
            currentPage: page,
            hasNextPage: ITEMS_PER_PAGE * page < totalItems,
            hasPreviousPage: page > 1,
            nextPage: page + 1,
            previousPage: page - 1,
            lastPage: Math.ceil(totalItems / ITEMS_PER_PAGE)
         })
      }).catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}

exports.getProduct = (req, res, next) => {
   const prodId = req.params.productId
   Product.findById(prodId)
      .then(product => {
         res.render('shop/product-details', {
            product: product,
            pageTitle: product.title,
            path: '/products',
         })
      })
      .catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}

exports.getIndex = (req, res, next) => {
   const page = +req.query.page || 1
   let totalItems

   Product.find()
      .countDocuments()
      .then(numProducts => {
         totalItems = numProducts
         return Product.find()
            .skip((page - 1) * ITEMS_PER_PAGE)
            .limit(ITEMS_PER_PAGE)
      })
      .then(products => {
         console.log('Get all Products successfully!!')
         res.render('shop/index', {
            prods: products,
            pageTitle: 'My Shop',
            path: '/',
            currentPage: page,
            hasNextPage: ITEMS_PER_PAGE * page < totalItems,
            hasPreviousPage: page > 1,
            nextPage: page + 1,
            previousPage: page - 1,
            lastPage: Math.ceil(totalItems / ITEMS_PER_PAGE)
         })
      }).catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}

exports.getCart = (req, res, next) => {
   req.user
      .populate('cart.items.productId')
      .then(user => {
         const products = user.cart.items
         res.render('shop/cart', {
            path: '/cart',
            pageTitle: 'Your Cart',
            products: products,
         })
      })
      .catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}

exports.postCart = (req, res, next) => {
   const prodId = req.body.productId
   Product.findById(prodId)
      .then(product => {
         return req.user.addToCart(product)
      })
      .then(result => {
         res.redirect('/cart')
      })
      .catch(err => {
         console.error(err)
      })
}

exports.postCartDeleteProduct = (req, res, next) => {
   const prodId = req.body.productId

   req.user.removeFromCart(prodId)
      .then(result => {
         res.redirect('/cart')
      })
      .catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}

exports.getOrders = (req, res, next) => {
   Order.find({ 'user.userId': req.user._id })
      .then(orders => {
         res.render('shop/orders', {
            path: '/orders',
            pageTitle: 'Your Orders',
            orders: orders,
         })
      })
      .catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}

exports.postOrders = (req, res, next) => {
   req.user
      .populate('cart.items.productId')
      .then(user => {
         const products = user.cart.items.map(i => {
            return { quantity: i.quantity, productData: { ...i.productId } }
         })
         const order = new Order({
            user: {
               name: req.user.name,
               email: req.user.email,
               userId: req.user._id
            },
            products: products
         })
         return order.save()
      })
      .then(result => {
         return req.user.clearCart()
      })
      .then(result => {
         res.redirect('/orders')
      })
      .catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}

exports.getInvoice = (req, res, next) => {
   const orderId = req.params.orderId

   Order.findById(orderId)
      .then(order => {
         if (!order) {
            return next(new Error('No order found'))
         }
         if (order.user.userId.toString() !== req.user._id.toString()) {
            return next(new Error('Unauthorized'))
         }

         const invoiceName = 'invoice-' + orderId + '.pdf'
         const invoicePath = path.join('data', 'invoices', invoiceName)

         const pdfDoc = new PDFDocument()
         res.setHeader('Content-Type', 'application/pdf')
         res.setHeader('Content-Disposition', 'inline; filename="' + invoiceName + '"')
         pdfDoc.pipe(fs.createWriteStream(invoicePath))
         pdfDoc.pipe(res)

         pdfDoc.fontSize(26).text('Invoice', {
            underline: true,
            align: 'center'
         })
         pdfDoc.text('------------------------')
         let totalPrice = 0
         order.products.forEach(prod => {
            totalPrice += prod.quantity * prod.productData.price
            pdfDoc.fontSize(14).text(prod.productData.title + ' - ' + prod.quantity + ' x ' + '$' + prod.productData.price)
         })
         pdfDoc.text('------------------------')
         pdfDoc.fontSize(18).text('Total Price: $' + totalPrice)

         pdfDoc.end()
         // fs.readFile(invoicePath, (err, data) => {
         //    if (err) {
         //       return next(err)
         //    }
         //    res.setHeader('Content-Type', 'application/pdf')
         //    res.setHeader('Content-Disposition', 'inline; filename="' + invoiceName + '"')
         //    res.send(data)
         // })
      })
      .catch(err => next(err))
}

exports.getCheckout = (req, res, next) => {
   let products;
   let total = 0
   req.user
      .populate('cart.items.productId')
      .then(user => {
         products = user.cart.items
         total = 0
         products.forEach(p => {
            total += p.quantity * p.productId.price
         })

         return stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: products.map(p => {
               return {
                  price_data: {
                     currency: 'usd',
                     product_data: {
                        name: p.productId.title,
                        description: p.productId.description,
                     },
                     unit_amount: Math.round(p.productId.price * 100),
                  },
                  quantity: p.quantity,
               };
            }),
            mode: 'payment',
            success_url: req.protocol + '://' + req.get('host') + '/checkout/success',
            cancel_url: req.protocol + '://' + req.get('host') + '/checkout/cancel',
         })
      })
      .then(session => {
         console.log(session.url)
         res.render('shop/checkout', {
            path: '/checkout',
            pageTitle: 'Checkout',
            products: products,
            totalSum: total,
            checkoutUrl: session.url
         })
      })
      .catch(err => {
         const error = new Error(err)
         error.httpStatusCode = 500
         next()
      })
}