// 错误处理中间件
const errorHandler = (err, req, res, next) => {
  let error = { ...err }
  error.message = err.message

  // 记录错误到控制台
  console.error(err)

  // Sequelize 验证错误
  if (err.name === 'SequelizeValidationError') {
    const message = Object.values(err.errors).map((val) => val.message)
    return res.status(400).json({
      code: 400,
      msg: message.join(', '),
    })
  }

  // Sequelize 唯一约束错误
  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = Object.values(err.errors).map((val) => val.message)
    return res.status(400).json({
      code: 400,
      msg: message.join(', '),
    })
  }

  // Multer 文件上传错误
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      code: 400,
      msg: '文件大小不能超过5MB',
    })
  }

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      code: 401,
      msg: 'Token无效',
    })
  }

  // JWT 过期错误
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      code: 401,
      msg: 'Token已过期',
    })
  }

  res.status(error.statusCode || 500).json({
    code: error.statusCode || 500,
    msg: error.message || '服务器错误',
  })
}

module.exports = errorHandler
