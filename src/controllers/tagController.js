const Tag = require('../models/Tag')
const { Article } = require('../models/index')
const { Op } = require('sequelize')

// @desc    获取所有标签
// @route   POST /api/tags/getTags
// @access  Public
exports.getTags = async (req, res) => {
  try {
    const tags = await Tag.findAll({
      order: [['date', 'DESC']],
    })

    res.status(200).json({
      code: 200,
      msg: '获取标签列表成功',
      data: tags,
    })
  } catch (error) {
    console.error('获取标签列表错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    添加标签
// @route   POST /api/tags/addTags
// @access  Private
exports.addTag = async (req, res) => {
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

    // 检查标签名称是否存在
    const existingTag = await Tag.findOne({
      where: { name },
    })

    if (existingTag) {
      return res.status(400).json({
        code: 400,
        msg: '标签名称已存在',
      })
    }

    // 创建标签
    const tag = await Tag.create({
      name,
      date: dateValue,
      color,
      num: 0,
    })

    res.status(201).json({
      code: 200,
      msg: '标签添加成功',
      data: tag,
    })
  } catch (error) {
    console.error('添加标签错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    编辑标签
// @route   POST /api/tags/editTags
// @access  Private
exports.editTag = async (req, res) => {
  try {
    const { id, name, date, color } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供标签ID',
      })
    }

    // 查找标签
    const tag = await Tag.findByPk(id)
    if (!tag) {
      return res.status(404).json({
        code: 404,
        msg: '标签不存在',
      })
    }

    // 检查名称是否已被其他标签使用
    if (name && name !== tag.name) {
      const existingTag = await Tag.findOne({
        where: {
          name,
          id: { [Op.ne]: id },
        },
      })

      if (existingTag) {
        return res.status(400).json({
          code: 400,
          msg: '标签名称已存在',
        })
      }
    }

    // 处理日期格式
    let dateValue = tag.date
    if (date) {
      dateValue =
        typeof date === 'string' && date.includes('T')
          ? new Date(date).getTime() // 如果是ISO日期字符串，转换为时间戳
          : parseInt(date) || Date.now() // 如果已经是数字或其他格式，尝试转换或使用当前时间
    }

    // 更新标签
    tag.name = name || tag.name
    tag.date = dateValue
    tag.color = color || tag.color

    await tag.save()

    res.status(200).json({
      code: 200,
      msg: '标签更新成功',
      data: tag,
    })
  } catch (error) {
    console.error('编辑标签错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    删除标签
// @route   POST /api/tags/deleteTags
// @access  Private
exports.deleteTag = async (req, res) => {
  try {
    const { id } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供标签ID',
      })
    }

    // 查找标签
    const tag = await Tag.findByPk(id)
    if (!tag) {
      return res.status(404).json({
        code: 404,
        msg: '标签不存在',
      })
    }

    // 检查是否有文章使用此标签
    const articles = await Article.findAll({
      where: {
        tag_id: {
          [Op.like]: `%${id}%`,
        },
      },
    })

    // 使用事务更新所有引用该标签的文章
    if (articles.length > 0) {
      const { sequelize } = require('../config/db')
      const transaction = await sequelize.transaction()

      try {
        for (const article of articles) {
          // 分割tagId字符串并移除要删除的标签ID
          const tagIds = article.tag_id
            .split(',')
            .filter((tagId) => tagId !== id.toString() && tagId !== '')

          // 更新文章的标签ID字段
          article.tag_id = tagIds.join(',')
          await article.save({ transaction })
        }

        // 删除标签
        await tag.destroy({ transaction })

        await transaction.commit()
      } catch (error) {
        await transaction.rollback()
        throw error
      }
    } else {
      // 如果没有文章使用该标签，直接删除
      await tag.destroy()
    }

    res.status(200).json({
      code: 200,
      msg: '标签删除成功',
    })
  } catch (error) {
    console.error('删除标签错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}
