const express = require('express')
const {
  getCategories,
  addCategory,
  editCategory,
  deleteCategory,
} = require('../controllers/categoryController')
const { protect } = require('../middlewares/auth')

const router = express.Router()

// 获取所有分类
router.post('/getCategories', getCategories)

// 添加分类
router.post('/addCategories', protect, addCategory)

// 编辑分类
router.post('/editCategories', protect, editCategory)

// 删除分类
router.post('/deleteCategories', protect, deleteCategory)

module.exports = router
