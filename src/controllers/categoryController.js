const Category = require('../models/Category')
const { Article } = require('../models/Article')
const { Op } = require('sequelize')

// @desc    获取所有分类
// @route   POST /api/categories/getCategories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['date', 'DESC']],
    })

    res.status(200).json({
      code: 200,
      msg: '获取分类列表成功',
      data: categories,
    })
  } catch (error) {
    console.error('获取分类列表错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    添加分类
// @route   POST /api/categories/addCategories
// @access  Private
exports.addCategory = async (req, res) => {
  try {
    const { name, date, color } = req.body

    // 验证必填字段
    if (!name || !date || !color) {
      return res.status(400).json({
        code: 400,
        msg: '请提供所有必填字段',
      })
    }

    // 处理日期格式，确保是BIGINT类型
    const dateValue =
      typeof date === 'string' && date.includes('T')
        ? new Date(date).getTime() // 如果是ISO日期字符串，转换为时间戳
        : parseInt(date) || Date.now() // 如果已经是数字或其他格式，尝试转换或使用当前时间

    // 检查分类名称是否存在
    const existingCategory = await Category.findOne({
      where: { name },
    })

    if (existingCategory) {
      return res.status(400).json({
        code: 400,
        msg: '分类名称已存在',
      })
    }

    // 创建分类
    const category = await Category.create({
      name,
      date: dateValue,
      color,
      num: 0,
    })

    res.status(201).json({
      code: 200,
      msg: '分类添加成功',
      data: category,
    })
  } catch (error) {
    console.error('添加分类错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    编辑分类
// @route   POST /api/categories/editCategories
// @access  Private
exports.editCategory = async (req, res) => {
  try {
    const { id, name, date, color } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供分类ID',
      })
    }

    // 查找分类
    const category = await Category.findByPk(id)
    if (!category) {
      return res.status(404).json({
        code: 404,
        msg: '分类不存在',
      })
    }

    // 检查名称是否已被其他分类使用
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({
        where: {
          name,
          id: { [Op.ne]: id },
        },
      })

      if (existingCategory) {
        return res.status(400).json({
          code: 400,
          msg: '分类名称已存在',
        })
      }
    }

    // 处理日期格式
    let dateValue = category.date
    if (date) {
      dateValue =
        typeof date === 'string' && date.includes('T')
          ? new Date(date).getTime() // 如果是ISO日期字符串，转换为时间戳
          : parseInt(date) || Date.now() // 如果已经是数字或其他格式，尝试转换或使用当前时间
    }

    // 更新分类
    category.name = name || category.name
    category.date = dateValue
    category.color = color || category.color

    await category.save()

    res.status(200).json({
      code: 200,
      msg: '分类更新成功',
      data: category,
    })
  } catch (error) {
    console.error('编辑分类错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    删除分类
// @route   POST /api/categories/deleteCategories
// @access  Private
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供分类ID',
      })
    }

    // 查找分类
    const category = await Category.findByPk(id)
    if (!category) {
      return res.status(404).json({
        code: 404,
        msg: '分类不存在',
      })
    }

    // 检查是否有文章使用此分类
    const articleCount = await Article.count({
      where: { category_id: id },
    })

    if (articleCount > 0) {
      return res.status(400).json({
        code: 400,
        msg: '无法删除已被文章使用的分类',
      })
    }

    // 删除分类
    await category.destroy()

    res.status(200).json({
      code: 200,
      msg: '分类删除成功',
    })
  } catch (error) {
    console.error('删除分类错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}
