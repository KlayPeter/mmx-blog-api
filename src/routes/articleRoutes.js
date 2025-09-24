const express = require('express')
const {
  getArticles,
  addArticle,
  deleteArticle,
  editArticle,
  uploadImage,
  deleteImage,
  deleteImageList,
  getArticleById,
} = require('../controllers/articleController')
const { protect } = require('../middlewares/auth')
const upload = require('../utils/uploadConfig')

const router = express.Router()

// 获取所有文章
router.post('/getArticleAllContent', getArticles)

// 获取文章详情
router.post('/getArticleById', getArticleById)

// 添加文章
router.post('/addArticle', protect, addArticle)

// 删除文章
router.post('/deleteArticle', protect, deleteArticle)

// 编辑文章
router.post('/editArticle', protect, editArticle)

// 上传图片
router.post('/uploadImg', upload.single('file'), uploadImage)

// 删除图片
router.post('/deleteUploadImg', deleteImage)

// 批量删除图片
router.post('/deleteImgList', protect, deleteImageList)

module.exports = router
