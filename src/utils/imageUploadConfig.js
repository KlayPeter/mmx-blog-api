const multer = require('multer')
const path = require('path')
const fs = require('fs')

// 尝试导入sharp模块，如果不存在则使用备用方案
let sharp
try {
  sharp = require('sharp')
} catch (err) {
  console.warn(
    '警告: sharp模块未安装，图片尺寸分析功能将不可用。请运行 npm install sharp 或 yarn add sharp 安装'
  )
  sharp = null
}

// 获取当前日期路径（年/月/日）
const getDatePath = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}/${month}/${day}`
}

// 图片上传目录
const getUploadDir = () => {
  const datePath = getDatePath()
  const uploadDir = path.join(__dirname, '../../uploads/images', datePath)

  // 确保目录存在
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
  }

  return uploadDir
}

// 存储配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = getUploadDir()
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    // 生成随机文件名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, uniqueSuffix + ext)
  },
})

// 文件过滤器
const fileFilter = (req, file, cb) => {
  // 允许上传的图片类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('只允许上传JPG, PNG, GIF和WEBP格式的图片'), false)
  }
}

// 创建multer实例
const imageUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 限制10MB
  },
})

// 获取图片信息
const getImageInfo = async (filePath) => {
  // 如果sharp模块不可用，返回空值
  if (!sharp) {
    return {
      width: null,
      height: null,
    }
  }

  try {
    const metadata = await sharp(filePath).metadata()
    return {
      width: metadata.width,
      height: metadata.height,
    }
  } catch (error) {
    console.error('获取图片信息错误:', error)
    return {
      width: null,
      height: null,
    }
  }
}

// 生成缩略图
const generateThumbnail = async (filePath, filename) => {
  // 如果sharp模块不可用，返回null
  if (!sharp) {
    console.warn('sharp模块未安装，无法生成缩略图')
    return null
  }

  try {
    const thumbnailDir = path.join(path.dirname(filePath), 'thumbnails')

    // 确保缩略图目录存在
    if (!fs.existsSync(thumbnailDir)) {
      fs.mkdirSync(thumbnailDir, { recursive: true })
    }

    const thumbnailPath = path.join(thumbnailDir, filename)

    await sharp(filePath)
      .resize(200, 200, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFile(thumbnailPath)

    return path.join(
      path.dirname(filePath.replace(path.join(__dirname, '../../'), '')),
      'thumbnails',
      filename
    )
  } catch (error) {
    console.error('生成缩略图错误:', error)
    return null
  }
}

module.exports = {
  imageUpload,
  getImageInfo,
  generateThumbnail,
  getDatePath,
}
