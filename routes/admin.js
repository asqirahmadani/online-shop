const adminConttroller = require('../controllers/admin')
const { body, check } = require('express-validator')
const auth = require('../middleware/auth')
const express = require('express')
const path = require('path')

const router = express.Router()

router
   .get('/add-product', auth, adminConttroller.getAddProduct)

   .get('/products', auth, adminConttroller.getProducts)

   .post('/add-product',
      [
         body('title').isString().isLength({ min: 3 }).trim(),
         body('price').isFloat(),
         body('description').isLength({ min: 5, max: 200 }).trim()
      ]
      , auth,
      adminConttroller.postAddProduct)

   .get('/edit-product/:productId', adminConttroller.getEditProduct)

   .post('/edit-product',
      [
         body('title').isString().isLength({ min: 3 }).trim(),
         body('price').isFloat(),
         body('description').isLength({ min: 5, max: 200 }).trim()
      ],
      auth,
      adminConttroller.postEditProduct)

   .delete('/product/:productId', auth, adminConttroller.deleteProduct)

module.exports = router