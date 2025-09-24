const { sequelize } = require('../config/db')
const { Op } = require('sequelize')
const { ImageFolder, Image } = require('../models/index')

// @desc    创建文件夹
// @route   POST /api/image/folder/create
// @access  Private
exports.createFolder = async (req, res) => {
  try {
    const { name, description, parent_id } = req.body
    const userId = req.user ? req.user.id : null

    // 验证必填字段
    if (!name) {
      return res.status(400).json({
        code: 400,
        msg: '请提供文件夹名称',
      })
    }

    // 验证父文件夹（如果指定）
    if (parent_id) {
      const parentFolder = await ImageFolder.findByPk(parent_id)
      if (!parentFolder) {
        return res.status(404).json({
          code: 404,
          msg: '指定的父文件夹不存在',
        })
      }
    }

    // 创建文件夹
    const folder = await ImageFolder.create({
      name,
      description: description || null,
      parent_id: parent_id || null,
      user_id: userId,
    })

    res.status(201).json({
      code: 200,
      msg: '创建文件夹成功',
      data: {
        id: folder.id,
        name: folder.name,
        description: folder.description,
        parentId: folder.parent_id,
        userId: folder.user_id,
        createdAt: folder.created_at,
      },
    })
  } catch (error) {
    console.error('创建文件夹错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    获取文件夹列表
// @route   POST /api/image/folder/list
// @access  Private
exports.getFolderList = async (req, res) => {
  try {
    const { parent_id } = req.body
    const userId = req.user ? req.user.id : null

    console.log('文件夹列表 - 当前用户ID:', userId)
    console.log('文件夹列表 - 请求参数:', req.body)

    if (!userId) {
      return res.status(401).json({
        code: 401,
        msg: '未授权，请先登录',
      })
    }

    // 构建查询条件
    const whereClause = {}

    // 按父文件夹筛选
    if (parent_id !== undefined) {
      whereClause.parent_id = parent_id
    }

    // 用户只能查看自己的文件夹
    whereClause.user_id = userId

    console.log('文件夹查询条件:', JSON.stringify(whereClause))

    // 查询文件夹
    const folders = await ImageFolder.findAll({
      where: whereClause,
      order: [['name', 'ASC']],
    })

    console.log('找到的文件夹数量:', folders.length)

    // 查询每个文件夹包含的图片数量
    const folderIds = folders.map((folder) => folder.id)
    const imageCounts = await Image.findAll({
      attributes: [
        'folder_id',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      where: {
        folder_id: {
          [Op.in]: folderIds,
        },
        // 只统计用户自己的图片
        user_id: userId
      },
      group: ['folder_id'],
      raw: true,
    })

    console.log('文件夹图片计数:', JSON.stringify(imageCounts))

    // 创建图片计数哈希表
    const imageCountMap = {}
    imageCounts.forEach((count) => {
      imageCountMap[count.folder_id] = parseInt(count.count)
    })

    // 格式化返回数据
    const formattedFolders = folders.map((folder) => ({
      id: folder.id,
      name: folder.name,
      description: folder.description,
      parentId: folder.parent_id,
      imageCount: imageCountMap[folder.id] || 0,
      createdAt: folder.created_at,
    }))

    res.status(200).json({
      code: 200,
      msg: '获取文件夹列表成功',
      data: {
        list: formattedFolders,
      },
    })
  } catch (error) {
    console.error('获取文件夹列表错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    更新文件夹
// @route   POST /api/image/folder/update
// @access  Private
exports.updateFolder = async (req, res) => {
  try {
    const { id, name, description } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供文件夹ID',
      })
    }

    // 查找文件夹
    const folder = await ImageFolder.findByPk(id)

    if (!folder) {
      return res.status(404).json({
        code: 404,
        msg: '文件夹不存在',
      })
    }

    // 检查权限
    if (req.user && folder.user_id !== req.user.id) {
      return res.status(403).json({
        code: 403,
        msg: '没有权限修改此文件夹',
      })
    }

    // 更新文件夹信息
    if (name !== undefined) {
      folder.name = name
    }

    if (description !== undefined) {
      folder.description = description
    }

    await folder.save()

    res.status(200).json({
      code: 200,
      msg: '更新文件夹成功',
      data: {
        id: folder.id,
        name: folder.name,
        description: folder.description,
      },
    })
  } catch (error) {
    console.error('更新文件夹错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    删除文件夹
// @route   POST /api/image/folder/delete
// @access  Private
exports.deleteFolder = async (req, res) => {
  const transaction = await sequelize.transaction()

  try {
    const { id, move_images_to } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供文件夹ID',
      })
    }

    // 查找文件夹
    const folder = await ImageFolder.findByPk(id, { transaction })

    if (!folder) {
      await transaction.rollback()
      return res.status(404).json({
        code: 404,
        msg: '文件夹不存在',
      })
    }

    // 检查权限
    if (req.user && folder.user_id !== req.user.id) {
      await transaction.rollback()
      return res.status(403).json({
        code: 403,
        msg: '没有权限删除此文件夹',
      })
    }

    // 查找子文件夹
    const subfolders = await ImageFolder.findAll({
      where: {
        parent_id: id,
      },
      transaction,
    })

    if (subfolders.length > 0) {
      await transaction.rollback()
      return res.status(400).json({
        code: 400,
        msg: '文件夹包含子文件夹，请先删除子文件夹',
      })
    }

    // 查找文件夹中的图片
    const images = await Image.findAll({
      where: {
        folder_id: id,
      },
      transaction,
    })

    // 如果文件夹包含图片
    let movedImages = 0
    if (images.length > 0) {
      if (move_images_to) {
        // 如果指定了目标文件夹，先确认其存在
        if (move_images_to !== null) {
          const targetFolder = await ImageFolder.findByPk(move_images_to, {
            transaction,
          })
          if (!targetFolder) {
            await transaction.rollback()
            return res.status(404).json({
              code: 404,
              msg: '目标文件夹不存在',
            })
          }
        }

        // 移动图片到指定文件夹
        await Image.update(
          { folder_id: move_images_to },
          {
            where: { folder_id: id },
            transaction,
          }
        )

        movedImages = images.length
      } else {
        // 如果没有指定目标文件夹且文件夹不为空，则拒绝删除
        await transaction.rollback()
        return res.status(400).json({
          code: 400,
          msg: '文件夹包含图片，请提供目标文件夹ID或先删除图片',
        })
      }
    }

    // 删除文件夹
    await folder.destroy({ transaction })

    await transaction.commit()

    res.status(200).json({
      code: 200,
      msg: '删除文件夹成功',
      data: {
        movedImages,
      },
    })
  } catch (error) {
    await transaction.rollback()
    console.error('删除文件夹错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    获取图床统计信息
// @route   POST /api/image/stats
// @access  Private
exports.getImageStats = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null

    // 构建查询条件（可按用户筛选）
    const whereClause = userId ? { user_id: userId } : {}
    const folderWhereClause = userId ? { user_id: userId } : {}

    // 获取总图片数
    const totalImages = await Image.count({
      where: whereClause,
    })

    // 获取总文件夹数
    const totalFolders = await ImageFolder.count({
      where: folderWhereClause,
    })

    // 获取总文件大小
    const sizeResult = await Image.findOne({
      attributes: [[sequelize.fn('SUM', sequelize.col('size')), 'totalSize']],
      where: whereClause,
      raw: true,
    })
    const totalSize = parseInt(sizeResult.totalSize) || 0

    // 获取图片类型统计
    const typeStats = await Image.findAll({
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      where: whereClause,
      group: ['type'],
      raw: true,
    })

    // 格式化图片类型统计
    const imageTypes = {}
    typeStats.forEach((stat) => {
      const extension = stat.type.split('/')[1] // 从 'image/jpeg' 提取 'jpeg'
      imageTypes[extension] = parseInt(stat.count)
    })

    // 获取最近7天的上传趋势
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    sevenDaysAgo.setHours(0, 0, 0, 0)

    const uploadTrend = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo)
      date.setDate(date.getDate() + i)

      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)

      const count = await Image.count({
        where: {
          ...whereClause,
          created_at: {
            [Op.gte]: date,
            [Op.lt]: nextDate,
          },
        },
      })

      uploadTrend.push({
        date: date.toISOString().split('T')[0], // 格式化为 'YYYY-MM-DD'
        count,
      })
    }

    res.status(200).json({
      code: 200,
      msg: '获取统计信息成功',
      data: {
        totalImages,
        totalSize,
        totalFolders,
        imageTypes,
        uploadTrend,
      },
    })
  } catch (error) {
    console.error('获取统计信息错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}
