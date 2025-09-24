const FriendLink = require('../models/FriendLink')
const { Op } = require('sequelize')

// @desc    获取所有友链
// @route   POST /api/friendlink/list
// @access  Public
exports.getFriendLinks = async (req, res) => {
  try {
    const { status } = req.body

    // 构建查询条件
    const whereClause = {}

    // 如果指定了状态，则按状态筛选
    if (status) {
      whereClause.status = status
    }

    const friendLinks = await FriendLink.findAll({
      where: whereClause,
      order: [
        ['order', 'ASC'],
        ['created_at', 'DESC'],
      ],
    })

    res.status(200).json({
      code: 200,
      msg: '获取友链列表成功',
      data: friendLinks,
    })
  } catch (error) {
    console.error('获取友链列表错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    获取单个友链详情
// @route   POST /api/friendlink/detail
// @access  Public
exports.getFriendLinkById = async (req, res) => {
  try {
    const { id } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供友链ID',
      })
    }

    const friendLink = await FriendLink.findByPk(id)

    if (!friendLink) {
      return res.status(404).json({
        code: 404,
        msg: '友链不存在',
      })
    }

    res.status(200).json({
      code: 200,
      msg: '获取友链详情成功',
      data: friendLink,
    })
  } catch (error) {
    console.error('获取友链详情错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    添加友链
// @route   POST /api/friendlink
// @access  Private
exports.addFriendLink = async (req, res) => {
  try {
    const { name, link, picUrl, description, order, status } = req.body

    // 验证必填字段
    if (!name || !link) {
      return res.status(400).json({
        code: 400,
        msg: '请提供友链名称和链接地址',
      })
    }

    // 检查链接是否已存在
    const existingLink = await FriendLink.findOne({
      where: { link },
    })

    if (existingLink) {
      return res.status(400).json({
        code: 400,
        msg: '该链接地址已存在',
      })
    }

    // 创建友链
    const friendLink = await FriendLink.create({
      name,
      link,
      picUrl,
      description,
      order: order || 0,
      status: status || 'active',
    })

    res.status(201).json({
      code: 200,
      msg: '添加友链成功',
      data: friendLink,
    })
  } catch (error) {
    console.error('添加友链错误:', error)

    // 处理验证错误
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        code: 400,
        msg: error.errors[0].message,
      })
    }

    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    更新友链
// @route   POST /api/friendlink/update
// @access  Private
exports.updateFriendLink = async (req, res) => {
  try {
    const { id, name, link, picUrl, description, order, status } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供友链ID',
      })
    }

    // 查找要更新的友链
    const friendLink = await FriendLink.findByPk(id)

    if (!friendLink) {
      return res.status(404).json({
        code: 404,
        msg: '友链不存在',
      })
    }

    // 检查链接是否已被其他记录使用
    if (link && link !== friendLink.link) {
      const existingLink = await FriendLink.findOne({
        where: {
          link,
          id: { [Op.ne]: id },
        },
      })

      if (existingLink) {
        return res.status(400).json({
          code: 400,
          msg: '该链接地址已被其他友链使用',
        })
      }
    }

    // 更新友链
    await friendLink.update({
      name: name || friendLink.name,
      link: link || friendLink.link,
      picUrl: picUrl !== undefined ? picUrl : friendLink.picUrl,
      description:
        description !== undefined ? description : friendLink.description,
      order: order !== undefined ? order : friendLink.order,
      status: status || friendLink.status,
    })

    res.status(200).json({
      code: 200,
      msg: '更新友链成功',
      data: friendLink,
    })
  } catch (error) {
    console.error('更新友链错误:', error)

    // 处理验证错误
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        code: 400,
        msg: error.errors[0].message,
      })
    }

    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    删除友链
// @route   POST /api/friendlink/delete
// @access  Private
exports.deleteFriendLink = async (req, res) => {
  try {
    const { id } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供友链ID',
      })
    }

    // 查找要删除的友链
    const friendLink = await FriendLink.findByPk(id)

    if (!friendLink) {
      return res.status(404).json({
        code: 404,
        msg: '友链不存在',
      })
    }

    // 删除友链
    await friendLink.destroy()

    res.status(200).json({
      code: 200,
      msg: '删除友链成功',
    })
  } catch (error) {
    console.error('删除友链错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}
