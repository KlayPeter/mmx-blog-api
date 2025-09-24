const express = require('express')
const router = express.Router()
const { protect } = require('../middlewares/auth')
const { imageUpload } = require('../utils/imageUploadConfig')
const {
  uploadImage,
  uploadImageBatch,
  getImageList,
  getImageDetail,
  updateImage,
  deleteImage,
  deleteImageBatch,
} = require('../controllers/imageController')
const {
  createFolder,
  getFolderList,
  updateFolder,
  deleteFolder,
  getImageStats,
} = require('../controllers/imageFolderController')

// 图片上传相关路由
router.post('/upload', protect, imageUpload.single('file'), uploadImage)
router.post(
  '/upload/batch',
  protect,
  imageUpload.array('files', 10),
  uploadImageBatch
)

// 图片管理路由
router.post('/list', protect, getImageList)
router.post('/detail', protect, getImageDetail)
router.post('/update', protect, updateImage)
router.post('/delete', protect, deleteImage)
router.post('/delete/batch', protect, deleteImageBatch)

// 文件夹管理路由
router.post('/folder/create', protect, createFolder)
router.post('/folder/list', protect, getFolderList)
router.post('/folder/update', protect, updateFolder)
router.post('/folder/delete', protect, deleteFolder)

// 统计信息
router.post('/stats', protect, getImageStats)

module.exports = router
