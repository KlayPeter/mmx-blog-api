const express = require('express')
const {
  getTags,
  addTag,
  editTag,
  deleteTag,
} = require('../controllers/tagController')
const { protect } = require('../middlewares/auth')

const router = express.Router()

// 获取所有标签
router.post('/getTags', getTags)

// 添加标签
router.post('/addTags', protect, addTag)

// 编辑标签
router.post('/editTags', protect, editTag)

// 删除标签
router.post('/deleteTags', protect, deleteTag)

module.exports = router
