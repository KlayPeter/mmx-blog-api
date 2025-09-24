const User = require('../models/User')
const bcrypt = require('bcryptjs')

// @desc    用户登录
// @route   POST /api/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { name, password } = req.body

    // 验证输入
    if (!name || !password) {
      return res.status(400).json({
        code: 400,
        msg: '请提供用户名和密码',
      })
    }

    // 检查用户是否存在
    const user = await User.findOne({ where: { name } })
    if (!user) {
      return res.status(401).json({
        code: 401,
        msg: '用户名或密码错误',
      })
    }

    // 验证密码
    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({
        code: 401,
        msg: '用户名或密码错误',
      })
    }

    // 生成token
    const token = user.getSignedJwtToken()

    // 返回token和用户信息
    res.status(200).json({
      code: 200,
      msg: '登录成功',
      data: {
        token,
        userInfo: {
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          introduce: user.introduce,
          desc: user.desc,
          github: user.github,
          gitee: user.gitee,
          recode: user.recode,
          websiteAddress: user.website_address,
        },
      },
    })
  } catch (error) {
    console.error('登录错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    修改网站信息
// @route   POST /api/changeWebsiteMes
// @access  Private
exports.changeWebsiteMes = async (req, res) => {
  try {
    const {
      name,
      password,
      avatar,
      introduce,
      desc,
      github,
      gitee,
      recode,
      websiteAddress,
    } = req.body

    // 获取当前用户
    const user = await User.findByPk(req.user.id)

    if (!user) {
      return res.status(404).json({
        code: 404,
        msg: '未找到用户',
      })
    }

    // 更新用户信息
    user.name = name || user.name
    user.avatar = avatar || user.avatar
    user.introduce = introduce || user.introduce
    user.desc = desc || user.desc
    user.github = github || user.github
    user.gitee = gitee || user.gitee
    user.recode = recode || user.recode
    user.website_address = websiteAddress || user.website_address

    // 如果提供了新密码，则更新密码
    if (password) {
      user.password = password
    }

    await user.save()

    // 生成新token（因为用户名可能已更改）
    const token = user.getSignedJwtToken()

    res.status(200).json({
      code: 200,
      msg: '网站信息更新成功',
      data: {
        token,
        userInfo: {
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          introduce: user.introduce,
          desc: user.desc,
          github: user.github,
          gitee: user.gitee,
          recode: user.recode,
          websiteAddress: user.website_address,
        },
      },
    })
  } catch (error) {
    console.error('更新网站信息错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}
