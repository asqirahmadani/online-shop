const { sendEmailViaQueue, emailTemplates } = require('../middleware/emailService')
const User = require('../models/user')
const bcrypt = require('bcryptjs')
const { validationResult } = require('express-validator')
const crypto = require('crypto')

exports.getLogin = (req, res, next) => {
   res.render('auth/login', {
      path: '/login',
      pageTitle: 'Login',
      isAuthenticated: false,
      oldInput: { email: '', password: '' },
      errorMessage: req.flash('error'),
      validationErrors: []
   })
}

exports.postLogin = (req, res, next) => {
   const { email, password } = req.body
   const errors = validationResult(req)

   if (!errors.isEmpty()) {
      return res.status(422).render('auth/login', {
         path: '/login',
         pageTitle: 'Login',
         isAuthenticated: false,
         oldInput: { email: email, password: password },
         errorMessage: errors.array()[0].msg,
         validationErrors: errors.array()
      })
   }

   User.findOne({ email: email })
      .then(async user => {
         const validPass = await bcrypt.compare(password, user.password)

         if (!validPass) {
            req.flash('error', 'Invalid email or password')
            return res.status(422).render('auth/login', {
               path: '/login',
               pageTitle: 'Login',
               isAuthenticated: false,
               oldInput: { email: email, password: password },
               errorMessage: req.flash('error'),
               validationErrors: []
            })
         }

         req.session.user = user
         req.session.isLoggedIn = true
         req.session.save(err => {
            console.log(err)
            res.redirect('/')
         })
      })
      .catch(err => {
         console.log(err)
         req.flash('error', 'Internal server error')
         return res.redirect('/login')
      })
}

exports.getRegister = (req, res, next) => {
   res.render('auth/register', {
      path: '/register',
      pageTitle: 'Register',
      isAuthenticated: false,
      errorMessage: req.flash('error'),
      oldInput: { name: '', email: '', password: '', confirmPassword: '' },
      validationErrors: []
   })
}

exports.postRegister = async (req, res, next) => {
   const { name, email, password } = req.body
   const errors = validationResult(req)
   console.log(errors.array().find(e => e.path === 'email') ? true : false)

   if (!errors.isEmpty()) {
      return res.status(422).render('auth/register', {
         path: '/register',
         pageTitle: 'Register',
         isAuthenticated: false,
         errorMessage: errors.array()[0].msg,
         oldInput: { name: name, email: email, password: password, confirmPassword: req.body.confirmPassword },
         validationErrors: errors.array()
      })
   }

   const hashedPass = await bcrypt.hash(password, 12)
   const newUser = new User({
      name: name,
      email: email,
      password: hashedPass,
      cart: { items: [] }
   })

   return newUser.save()
      .then(async result => {
         const welcomeEmail = emailTemplates.welcome(name, email)
         await sendEmailViaQueue(welcomeEmail)
         res.redirect('/login')
      })
      .catch(err => {
         console.log(err)
         req.flash('error', 'Internal server error')
         return res.redirect('/register')
      })
}

exports.getReset = (req, res, next) => {
   res.render('auth/reset', {
      path: '/reset',
      pageTitle: 'Reset Password',
      errorMessage: req.flash('error'),
   })
}

exports.postReset = (req, res, next) => {
   crypto.randomBytes(32, (err, buffer) => {
      if (err) {
         req.flash('error', 'Failed to create random bytes!')
         return res.redirect('/reset')
      }

      const token = buffer.toString('hex')
      User.findOne({ email: req.body.email })
         .then(user => {
            if (!user) {
               req.flash('error', 'User not found with that email!!')
               return res.redirect('/reset')
            }

            const name = user.name
            const email = user.email

            user.resetToken = token
            user.resetTokenExp = Date.now() + 3600000
            return user.save()
               .then(async result => {
                  const resetPassword = emailTemplates.passwordReset(name, email, token)
                  await sendEmailViaQueue(resetPassword)
                  res.redirect('/login')
               })
         })
         .catch(err => {
            console.log(err)
            req.flash('error', 'Internal server error')
            return res.redirect('/reset')
         })
   })
}

exports.getResetPassword = (req, res, next) => {
   const token = req.params.token
   User.findOne({ resetToken: token, resetTokenExp: { $gt: Date.now() } })
      .then(user => {
         res.render('auth/reset-password', {
            path: '/reset-password',
            pageTitle: 'Reset Password',
            errorMessage: req.flash('error'),
            userId: user._id.toString(),
            passwordToken: token
         })
      })
      .catch(err => {
         console.log(err)
         req.flash('error', 'Internal server error')
         return res.redirect('/reset')
      })
}

exports.postResetPassword = (req, res, next) => {
   const newPassword = req.body.password
   const userId = req.body.userId
   const passwordToken = req.body.passwordToken

   User.findOne({ resetToken: passwordToken, resetTokenExp: { $gt: Date.now() }, _id: userId })
      .then(async user => {
         const newPass = await bcrypt.hash(newPassword, 12)
         user.password = newPass
         user.resetToken = undefined
         user.resetTokenExp = undefined
         await user.save()
         return res.redirect('/login')
      })
      .catch(err => {
         console.log(err)
         req.flash('error', 'Internal server error')
         return res.redirect('/reset')
      })
}

exports.postLogout = (req, res, next) => {
   req.session.destroy((err) => {
      console.log(err)
      res.redirect('/login')
   })
}