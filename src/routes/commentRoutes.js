const express = require('express')
const router = express.Router()
const {
  getComments,
  addComment,
  adminGetComments,
  updateCommentStatus,
} = require('../controllers/commentController')
const { protect, adminProtect } = require('../middlewares/auth')

// 测试接口
router.get('/test', (req, res) => {
  res.status(200).json({
    code: 200,
    msg: '评论接口可以正常访问',
    data: { test: true },
  })
})

// 前台用户接口 - 无需认证
// 获取评论列表
router.get('/list', getComments)

// 提交评论
router.post('/add', addComment)

// 后台管理接口 - 需要认证
// 管理员获取所有评论
router.get('/admin/list', protect, adminGetComments)

// 更新评论状态
router.put('/admin/update-status/:id', protect, updateCommentStatus)

module.exports = router
