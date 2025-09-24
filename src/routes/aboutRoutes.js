const express = require('express')
const { getAbout, editAbout } = require('../controllers/aboutController')
const { protect } = require('../middlewares/auth')

const router = express.Router()

// 获取关于页面内容
router.post('/getAbout', getAbout)

// 修改关于页面内容
router.post('/editAbout', protect, editAbout)

module.exports = router
