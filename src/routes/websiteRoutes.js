const express = require('express')
const {
  getWebsiteInfo,
  updateWebsiteInfo,
} = require('../controllers/websiteController')
const { protect } = require('../middlewares/auth')

const router = express.Router()

// 获取网站信息
router.post('/getWebsiteInfo', getWebsiteInfo)

// 更新网站信息（需要登录）
router.post('/updateWebsiteInfo', protect, updateWebsiteInfo)

module.exports = router
