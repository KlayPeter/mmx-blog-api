const jwt = require('jsonwebtoken')
const User = require('../models/User')

// 保护路由
exports.protect = async (req, res, next) => {
  let token

  // 检查请求头中是否存在token
  if (req.headers.token) {
    token = req.headers.token
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // 从 Authorization: Bearer xxxx 格式中提取token
    token = req.headers.authorization.split(' ')[1]
  }

  // 确认token存在
  if (!token) {
    return res.status(401).json({
      code: 401,
      msg: '未授权，请先登录',
    })
  }

  try {
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // 在请求对象中添加用户信息
    const user = await User.findByPk(decoded.id)

    if (!user) {
      return res.status(401).json({
        code: 401,
        msg: '该用户不存在，请重新登录',
      })
    }

    req.user = user
    next()
  } catch (err) {
    return res.status(401).json({
      code: 401,
      msg: 'Token无效或已过期',
    })
  }
}

// 管理员权限保护
exports.adminProtect = async (req, res, next) => {
  let token

  // 检查请求头中是否存在token
  if (req.headers.token) {
    token = req.headers.token
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // 从 Authorization: Bearer xxxx 格式中提取token
    token = req.headers.authorization.split(' ')[1]
  }

  // 确认token存在
  if (!token) {
    return res.status(401).json({
      code: 401,
      msg: '未授权，请先登录',
    })
  }

  try {
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // 在请求对象中添加用户信息
    const user = await User.findByPk(decoded.id)

    if (!user) {
      return res.status(401).json({
        code: 401,
        msg: '该用户不存在，请重新登录',
      })
    }

    // 验证用户是否为管理员
    if (user.role !== 'admin') {
      return res.status(403).json({
        code: 403,
        msg: '权限不足，需要管理员权限',
      })
    }

    req.user = user
    next()
  } catch (err) {
    return res.status(401).json({
      code: 401,
      msg: 'Token无效或已过期',
    })
  }
}

// 仅限管理员访问
exports.authorize = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      code: 401,
      msg: '未授权，请先登录',
    })
  }

  next()
}
