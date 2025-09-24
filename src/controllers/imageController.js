const path = require('path')
const fs = require('fs')
const { Op } = require('sequelize')
const { sequelize } = require('../config/db')
const { Image, ImageFolder, User } = require('../models/index')
const {
  getImageInfo,
  generateThumbnail,
  getDatePath,
} = require('../utils/imageUploadConfig')

// @desc    上传单张图片
// @route   POST /api/image/upload
// @access  Private
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        code: 400,
        msg: '请选择图片上传',
      })
    }

    const { folder_id = null, is_public = false } = req.body
    const userId = req.user ? req.user.id : null // 从认证中获取

    // 获取文件信息
    const filename = req.file.filename
    const originalName = req.file.originalname
    const filePath = req.file.path
    const fileSize = req.file.size
    const fileType = req.file.mimetype

    // 检查文件夹是否存在（如果指定了）
    if (folder_id) {
      const folder = await ImageFolder.findByPk(folder_id)
      if (!folder) {
        return res.status(404).json({
          code: 404,
          msg: '指定的文件夹不存在',
        })
      }
    }

    // 获取图片尺寸信息
    const { width, height } = await getImageInfo(filePath)

    // 相对路径（用于URL）
    const datePath = getDatePath()
    const relativePath = `/uploads/images/${datePath}/${filename}`

    // 创建图片记录
    const image = await Image.create({
      filename,
      original_name: originalName,
      path: filePath,
      url: relativePath,
      size: fileSize,
      type: fileType,
      width,
      height,
      user_id: userId,
      is_public: is_public === 'true' || is_public === true,
      folder_id: folder_id || null,
    })

    res.status(200).json({
      code: 200,
      msg: '图片上传成功',
      data: {
        id: image.id,
        filename: image.filename,
        originalName: image.original_name,
        url: image.url,
        size: image.size,
        type: image.type,
        width: image.width,
        height: image.height,
        isPublic: image.is_public,
        createdAt: image.created_at,
      },
    })
  } catch (error) {
    console.error('上传图片错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    批量上传图片
// @route   POST /api/image/upload/batch
// @access  Private
exports.uploadImageBatch = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        code: 400,
        msg: '请选择图片上传',
      })
    }

    const { folder_id = null, is_public = false } = req.body
    const userId = req.user ? req.user.id : null

    // 检查文件夹是否存在（如果指定了）
    if (folder_id) {
      const folder = await ImageFolder.findByPk(folder_id)
      if (!folder) {
        return res.status(404).json({
          code: 404,
          msg: '指定的文件夹不存在',
        })
      }
    }

    const uploadPromises = req.files.map(async (file) => {
      try {
        // 获取文件信息
        const filename = file.filename
        const originalName = file.originalname
        const filePath = file.path
        const fileSize = file.size
        const fileType = file.mimetype

        // 获取图片尺寸信息
        const { width, height } = await getImageInfo(filePath)

        // 相对路径（用于URL）
        const datePath = getDatePath()
        const relativePath = `/uploads/images/${datePath}/${filename}`

        // 创建图片记录
        const image = await Image.create({
          filename,
          original_name: originalName,
          path: filePath,
          url: relativePath,
          size: fileSize,
          type: fileType,
          width,
          height,
          user_id: userId,
          is_public: is_public === 'true' || is_public === true,
          folder_id: folder_id || null,
        })

        return {
          success: true,
          id: image.id,
          filename: image.filename,
          url: image.url,
        }
      } catch (error) {
        console.error('单个图片上传错误:', error)
        return {
          success: false,
          error: error.message,
        }
      }
    })

    const results = await Promise.all(uploadPromises)
    const successResults = results.filter((result) => result.success)
    const failedResults = results.filter((result) => !result.success)

    res.status(200).json({
      code: 200,
      msg: '批量上传完成',
      data: {
        total: results.length,
        success: successResults.length,
        failed: failedResults.length,
        images: successResults,
      },
    })
  } catch (error) {
    console.error('批量上传图片错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    获取图片列表
// @route   POST /api/image/list
// @access  Private
exports.getImageList = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      folder_id,
      search,
      sort,
      is_public,
    } = req.body || {}
    const userId = req.user ? req.user.id : null

    console.log('当前用户ID:', userId)
    console.log('请求参数:', req.body)

    if (!userId) {
      return res.status(401).json({
        code: 401,
        msg: '未授权，请先登录',
      })
    }

    // 构建查询条件
    const whereClause = {}

    // 按文件夹筛选
    if (folder_id) {
      whereClause.folder_id = folder_id
    }

    // 权限控制：用户只能看到自己的图片或公开的图片
    if (is_public === true) {
      // 如果请求只查看公开图片
      whereClause.is_public = true
    } else {
      // 否则只能查看自己的图片
      whereClause[Op.or] = [{ user_id: userId }, { is_public: true }]
    }

    console.log('查询条件:', JSON.stringify(whereClause))

    // 搜索条件
    if (search) {
      // 如果已经有Or条件，需要特殊处理
      if (whereClause[Op.or]) {
        const existingOr = whereClause[Op.or]
        whereClause[Op.and] = [
          { [Op.or]: existingOr },
          {
            [Op.or]: [
              { original_name: { [Op.like]: `%${search}%` } },
              { filename: { [Op.like]: `%${search}%` } },
            ],
          },
        ]
        delete whereClause[Op.or]
      } else {
        whereClause[Op.or] = [
          { original_name: { [Op.like]: `%${search}%` } },
          { filename: { [Op.like]: `%${search}%` } },
        ]
      }
    }

    // 排序配置
    let order = [['created_at', 'DESC']] // 默认按创建时间降序
    if (sort && sort.field && sort.order) {
      const sortField = sort.field === 'createdAt' ? 'created_at' : sort.field
      const sortOrder = sort.order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC'
      order = [[sortField, sortOrder]]
    }

    // 分页设置
    const limit = parseInt(pageSize)
    const offset = (parseInt(page) - 1) * limit

    // 查询图片
    const imagesData = await Image.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: ImageFolder,
          as: 'folder',
          attributes: ['id', 'name'],
        },
      ],
      order,
      limit,
      offset,
    })

    console.log('查询结果数量:', imagesData.count)

    // 格式化返回数据
    const formattedImages = imagesData.rows.map((image) => ({
      id: image.id,
      filename: image.filename,
      originalName: image.original_name,
      url: image.url,
      size: image.size,
      type: image.type,
      width: image.width,
      height: image.height,
      isPublic: image.is_public,
      folderName: image.folder ? image.folder.name : null,
      userId: image.user_id,
      createdAt: image.created_at,
    }))

    res.status(200).json({
      code: 200,
      msg: '获取图片列表成功',
      data: {
        list: formattedImages,
        total: imagesData.count,
        page: parseInt(page),
        pageSize: limit,
      },
    })
  } catch (error) {
    console.error('获取图片列表错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    获取图片详情
// @route   POST /api/image/detail
// @access  Private
exports.getImageDetail = async (req, res) => {
  try {
    const { id } = req.body
    const userId = req.user ? req.user.id : null

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供图片ID',
      })
    }

    if (!userId) {
      return res.status(401).json({
        code: 401,
        msg: '未授权，请先登录',
      })
    }

    // 查询图片
    const image = await Image.findByPk(id, {
      include: [
        {
          model: ImageFolder,
          as: 'folder',
          attributes: ['id', 'name'],
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username'],
        },
      ],
    })

    if (!image) {
      return res.status(404).json({
        code: 404,
        msg: '图片不存在',
      })
    }

    // 权限检查：用户只能查看自己的图片或公开的图片
    if (image.user_id !== userId && !image.is_public) {
      return res.status(403).json({
        code: 403,
        msg: '没有权限查看此图片',
      })
    }

    // 格式化返回数据
    const formattedImage = {
      id: image.id,
      filename: image.filename,
      originalName: image.original_name,
      path: image.path,
      url: image.url,
      size: image.size,
      type: image.type,
      width: image.width,
      height: image.height,
      userId: image.user_id,
      username: image.user ? image.user.username : null,
      isPublic: image.is_public,
      folderId: image.folder_id,
      folderName: image.folder ? image.folder.name : null,
      createdAt: image.created_at,
      updatedAt: image.updated_at,
    }

    res.status(200).json({
      code: 200,
      msg: '获取图片详情成功',
      data: formattedImage,
    })
  } catch (error) {
    console.error('获取图片详情错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    更新图片信息
// @route   POST /api/image/update
// @access  Private
exports.updateImage = async (req, res) => {
  try {
    const { id, original_name, is_public, folder_id } = req.body
    const userId = req.user ? req.user.id : null

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供图片ID',
      })
    }

    if (!userId) {
      return res.status(401).json({
        code: 401,
        msg: '未授权，请先登录',
      })
    }

    // 查找图片
    const image = await Image.findByPk(id)

    if (!image) {
      return res.status(404).json({
        code: 404,
        msg: '图片不存在',
      })
    }

    // 检查权限（只能修改自己的图片）
    if (image.user_id !== userId) {
      return res.status(403).json({
        code: 403,
        msg: '没有权限修改此图片',
      })
    }

    // 如果指定了新文件夹，验证其存在性
    if (folder_id !== undefined) {
      if (folder_id !== null) {
        const folder = await ImageFolder.findByPk(folder_id)
        if (!folder) {
          return res.status(404).json({
            code: 404,
            msg: '指定的文件夹不存在',
          })
        }

        // 确保文件夹属于当前用户
        if (folder.user_id !== userId) {
          return res.status(403).json({
            code: 403,
            msg: '没有权限使用此文件夹',
          })
        }
      }
      // 更新文件夹ID（可以设为null，表示移动到根目录）
      image.folder_id = folder_id
    }

    // 更新图片信息
    if (original_name !== undefined) {
      image.original_name = original_name
    }

    if (is_public !== undefined) {
      image.is_public = is_public === 'true' || is_public === true
    }

    await image.save()

    res.status(200).json({
      code: 200,
      msg: '更新图片信息成功',
      data: {
        id: image.id,
        originalName: image.original_name,
        isPublic: image.is_public,
        folderId: image.folder_id,
      },
    })
  } catch (error) {
    console.error('更新图片信息错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    删除图片
// @route   POST /api/image/delete
// @access  Private
exports.deleteImage = async (req, res) => {
  try {
    const { id } = req.body
    const userId = req.user ? req.user.id : null

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供图片ID',
      })
    }

    if (!userId) {
      return res.status(401).json({
        code: 401,
        msg: '未授权，请先登录',
      })
    }

    // 查找图片
    const image = await Image.findByPk(id)

    if (!image) {
      return res.status(404).json({
        code: 404,
        msg: '图片不存在',
      })
    }

    // 检查权限（只能删除自己的图片）
    if (image.user_id !== userId) {
      return res.status(403).json({
        code: 403,
        msg: '没有权限删除此图片',
      })
    }

    // 删除物理文件
    const imagePath = image.path
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath)
    }

    // 直接删除数据库记录，不使用软删除
    await image.destroy({ force: true })

    res.status(200).json({
      code: 200,
      msg: '删除图片成功',
    })
  } catch (error) {
    console.error('删除图片错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    批量删除图片
// @route   POST /api/image/delete/batch
// @access  Private
exports.deleteImageBatch = async (req, res) => {
  const transaction = await sequelize.transaction()

  try {
    const { ids } = req.body
    const userId = req.user ? req.user.id : null

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        code: 400,
        msg: '请提供要删除的图片ID列表',
      })
    }

    if (!userId) {
      await transaction.rollback()
      return res.status(401).json({
        code: 401,
        msg: '未授权，请先登录',
      })
    }

    // 查找图片
    const images = await Image.findAll({
      where: {
        id: {
          [Op.in]: ids,
        },
      },
      transaction,
    })

    if (images.length === 0) {
      await transaction.rollback()
      return res.status(404).json({
        code: 404,
        msg: '未找到指定的图片',
      })
    }

    // 用户权限检查（只能删除自己的图片）
    const unauthorized = images.some((image) => image.user_id !== userId)
    if (unauthorized) {
      await transaction.rollback()
      return res.status(403).json({
        code: 403,
        msg: '没有权限删除某些图片',
      })
    }

    // 删除物理文件
    for (const image of images) {
      const imagePath = image.path
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath)
      }
    }

    // 直接删除数据库记录，不使用软删除
    await Image.destroy({
      where: {
        id: {
          [Op.in]: ids,
        },
      },
      force: true,
      transaction,
    })

    await transaction.commit()

    res.status(200).json({
      code: 200,
      msg: '批量删除图片成功',
      data: {
        total: ids.length,
        success: images.length,
        failed: ids.length - images.length,
      },
    })
  } catch (error) {
    await transaction.rollback()
    console.error('批量删除图片错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}
