const express = require('express')
const router = express.Router()
const {
  getFriendLinks,
  getFriendLinkById,
  addFriendLink,
  updateFriendLink,
  deleteFriendLink,
} = require('../controllers/friendLinkController')
const { adminProtect, protect } = require('../middlewares/auth')

// 公开接口 - 获取所有友链列表和单个友链详情
router.post('/list', getFriendLinks)
router.post('/detail', getFriendLinkById)

// 管理接口 - 添加、更新和删除友链（需要用户登录）
router.post('/add', protect, addFriendLink)
router.post('/update', protect, updateFriendLink)
router.post('/delete', protect, deleteFriendLink)

module.exports = router
