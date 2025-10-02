const path = require('path')
const csurf = require('csurf')
const multer = require('multer')
const express = require('express')
const mongoose = require('mongoose')
const User = require('./models/user')
const flash = require('connect-flash')
const rootDir = require('./utils/path')
const bodyParser = require('body-parser')
const session = require('express-session')
const authRoutes = require('./routes/auth')
const shopRoutes = require('./routes/shop')
const adminRoutes = require('./routes/admin')
const errorControllers = require('./controllers/error')
const MongoDBStore = require('connect-mongodb-session')(session)

const mongodb_url = 'mongodb+srv://rahmadaniasqi:NJJ75PbqZlPsQ7th@cluster00.rivxhd6.mongodb.net/shop?retryWrites=true&w=majority&appName=cluster00'

const store = new MongoDBStore({
   uri: mongodb_url,
   collection: 'sessions'
})

const csrfProtection = csurf()

const fileStorage = multer.diskStorage({
   destination: (req, file, cb) => {
      cb(null, 'images')
   },
   filename: (req, file, cb) => {
      const timestamp = new Date().toISOString().replace(/:/g, '-')
      cb(null, timestamp + '-' + file.originalname)
   }
})

const fileFilter = (req, file, cb) => {
   if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
      cb(null, true)
   } else {
      cb(null, false)
   }
}

const app = express()
   .set('view engine', 'ejs')

   .set('views', 'views')

   .use(bodyParser.urlencoded({ extended: false }))

   .use(multer({ storage: fileStorage, fileFilter: fileFilter }).single('image'))

   .use(express.static(path.join(__dirname, 'public')))

   .use('/images', express.static(path.join(__dirname, 'images')))

   .use(session({ secret: 'very-secret-information', resave: false, saveUninitialized: false, store: store }))

   .use(csrfProtection)

   .use(flash())

   .use((req, res, next) => {
      res.locals.isAuthenticated = req.session.isLoggedIn
      res.locals.csrfToken = req.csrfToken()
      next()
   })

   .use((req, res, next) => {
      if (!req.session.user) {
         return next()
      }

      User.findById(req.session.user._id)
         .then(user => {
            if (!user) {
               return next()
            }
            req.user = user
            next()
         })
         .catch(err => {
            next(new Error(err))
         })
   })

   .use(shopRoutes)

   .use(authRoutes)

   .use('/admin', adminRoutes)

   .get('/500', errorControllers.get500)

   .use(errorControllers.get404)

   .use((error, req, res, next) => {
      res.status(500).render('500', {
         pageTitle: 'Error', path: '/500',
      })
   })

mongoose.connect(mongodb_url)
   .then(result => {
      console.log('Database successfully connected!!')
      app.listen(3000)
   }).catch(err => {
      console.log(err)
   })