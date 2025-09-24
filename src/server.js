const express = require('express')
const cors = require('cors')
const path = require('path')
const morgan = require('morgan')
const { connectDB } = require('./config/db')
const errorHandler = require('./middlewares/error')

// 引入路由
const authRoutes = require('./routes/authRoutes')
const aboutRoutes = require('./routes/aboutRoutes')
const articleRoutes = require('./routes/articleRoutes')
const categoryRoutes = require('./routes/categoryRoutes')
const tagRoutes = require('./routes/tagRoutes')
const commentRoutes = require('./routes/commentRoutes')
const websiteRoutes = require('./routes/websiteRoutes')
const aggregateRoutes = require('./routes/aggregateRoutes')
const imageRoutes = require('./routes/imageRoutes')
const friendLinkRoutes = require('./routes/friendLinkRoutes')

// 加载环境变量
require('dotenv').config()

// 连接数据库
connectDB()

const app = express()

// 中间件
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))
app.use(cors())

// 日志
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// 静态文件
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// API路由
app.use('/api', authRoutes)
app.use('/api/about', aboutRoutes)
app.use('/api/articles', articleRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/tags', tagRoutes)
app.use('/api/comment', commentRoutes)
app.use('/api/website', websiteRoutes)
app.use('/api/aggregate', aggregateRoutes)
app.use('/api/image', imageRoutes)
app.use('/api/friendLink', friendLinkRoutes)

// 上传图片路由
const { uploadImage, deleteImage } = require('./controllers/articleController')
const upload = require('./utils/uploadConfig')
app.post('/api/uploadImg', upload.single('file'), uploadImage)
app.post('/api/deleteUploadImg', deleteImage)

// 错误处理中间件
app.use(errorHandler)

// 增加请求体大小限制至 50MB
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT} 上，环境：${process.env.NODE_ENV}`)
})
