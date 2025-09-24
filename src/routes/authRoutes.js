const express = require('express')
const { login, changeWebsiteMes } = require('../controllers/authController')
const { protect } = require('../middlewares/auth')

const router = express.Router()

// 登录
router.post('/login', login)

// 修改网站信息
router.post('/changeWebsiteMes', protect, changeWebsiteMes)

module.exports = router
