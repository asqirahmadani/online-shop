const authController = require('../controllers/auth')
const { check, body } = require('express-validator')
const User = require('../models/user')
const express = require('express')
const path = require('path')

const router = express.Router()

router
   .get('/login', authController.getLogin)
   .post('/login',
      [
         check('email').isEmail().withMessage('Please enter a valid email').normalizeEmail().custom(async (value) => {
            const user = await User.findOne({ email: value })

            if (!user) {
               return Promise.reject('Invalid email or password')
            }
         }),
         body('password', 'Please enter a password with at least 6 characters with only numbers and text').isLength({ min: 6 }).isAlphanumeric().trim()
      ],
      authController.postLogin)

   .post('/logout', authController.postLogout)

   .get('/register', authController.getRegister)
   .post('/register',
      [
         check('name').isLength({ min: 5 }).withMessage('Please enter your name at least 5 characters').trim(),
         check('email').isEmail().withMessage('Please enter a valid email').normalizeEmail().custom(async (value, { req }) => {
            const user = await User.findOne({ email: value })
            if (user) {
               return Promise.reject('Email already exist, use another email!')
            }
         }),
         body('password', 'Please enter a password with at least 6 characters with only numbers and text').isLength({ min: 6 }).isAlphanumeric().trim()
      ],
      authController.postRegister)

   .get('/reset', authController.getReset)
   .post('/reset', authController.postReset)

   .get('/reset-password/:token', authController.getResetPassword)
   .post('/reset-password', authController.postResetPassword)

module.exports = router