const path = require('path')
const fs = require('fs')
const { Op } = require('sequelize')
const { sequelize } = require('../config/db')
const { Article, ArticleImage, Category, Tag } = require('../models/index')

// @desc    获取所有文章列表
// @route   POST /api/articles/getArticleAllContent
// @access  Public
exports.getArticles = async (req, res) => {
  try {
    // 从POST请求体中获取参数，而不是查询参数
    const { page, pageSize, category, tag, search } = req.body || {}

    // 构建查询条件
    const whereClause = {}
    if (category) {
      whereClause.category_id = category
    }
    if (tag) {
      whereClause.tag_id = { [Op.like]: `%${tag}%` }
    }
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } },
      ]
    }

    // 分页设置
    const limit = pageSize ? parseInt(pageSize) : null
    const offset =
      page && pageSize ? (parseInt(page) - 1) * parseInt(pageSize) : 0

    // 查询文章
    const articlesData = await Article.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color'],
        },
        {
          model: ArticleImage,
          as: 'images',
          attributes: ['image_url'],
        },
      ],
      order: [['date', 'DESC']],
      limit,
      offset,
    })

    // 格式化返回数据
    const formattedArticles = articlesData.rows.map((article) => {
      const imgList = article.images.map((img) => img.image_url)

      return {
        id: article.id,
        title: article.title,
        author: article.author,
        date: article.date,
        categoryId: article.category_id,
        categoryName: article.category ? article.category.name : null,
        categoryColor: article.category ? article.category.color : null,
        tagId: article.tag_id,
        readNum: article.read_num,
        content: article.content,
        htmlContent: article.html_content,
        likes: article.likes,
        isshow: article.isshow,
        imgList,
      }
    })

    res.status(200).json({
      code: 200,
      msg: '获取文章列表成功',
      data: {
        list: formattedArticles,
        total: articlesData.count,
        page: page ? parseInt(page) : 1,
        pageSize: pageSize ? parseInt(pageSize) : formattedArticles.length,
      },
    })
  } catch (error) {
    console.error('获取文章列表错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    添加文章
// @route   POST /api/articles/addArticle
// @access  Private
exports.addArticle = async (req, res) => {
  const transaction = await sequelize.transaction()

  try {
    // 解构请求体中的字段，提供默认值
    const {
      title,
      date,
      categoryId,
      tagId = '',
      isshow = '1',
      author,
      imgList = [],
      content = '',
      htmlContent = null,
    } = req.body

    console.log('添加文章 - 接收到的请求参数:', {
      title,
      categoryId,
      tagId,
      author,
      contentLength: content ? content.length : 0,
      htmlContentLength: htmlContent ? htmlContent.length : 0,
      imgListCount: imgList.length,
    })

    // 验证必填字段
    if (!title || !date || !categoryId || !author || !content) {
      return res.status(400).json({
        code: 400,
        msg: '请提供所有必填字段',
        missing: {
          title: !title,
          date: !date,
          categoryId: !categoryId,
          content: !content,
          author: !author,
        },
      })
    }

    // 处理日期格式
    let dateValue
    try {
      dateValue =
        typeof date === 'string' && date.includes('T')
          ? new Date(date).getTime()
          : parseInt(date) || Date.now()
    } catch (dateError) {
      console.error('日期处理错误:', dateError)
      dateValue = Date.now()
    }

    // 验证分类是否存在
    const category = await Category.findByPk(categoryId)
    if (!category) {
      return res.status(404).json({
        code: 404,
        msg: '分类不存在',
        categoryId,
      })
    }

    // 准备HTML内容
    const finalHtmlContent =
      htmlContent || `<p>${content.substring(0, 200)}...</p>`

    try {
      // 使用直接SQL插入来处理大文本，避免ORM可能的限制
      const [articleId] = await sequelize.query(
        `INSERT INTO articles 
         (title, date, category_id, tag_id, content, html_content, isshow, author, read_num, likes, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, NOW(), NOW())`,
        {
          replacements: [
            title,
            dateValue,
            categoryId,
            tagId,
            content,
            finalHtmlContent,
            isshow,
            author,
          ],
          type: sequelize.QueryTypes.INSERT,
          transaction,
        }
      )

      // 保存文章图片
      if (imgList.length > 0) {
        const imagePromises = imgList.map((imageUrl) =>
          ArticleImage.create(
            {
              article_id: articleId,
              image_url: imageUrl,
            },
            { transaction }
          )
        )
        await Promise.all(imagePromises)
      }

      // 更新分类计数
      category.num += 1
      await category.save({ transaction })

      // 更新标签计数
      if (tagId) {
        const tagIds = tagId
          .split(',')
          .filter((id) => id.trim() !== '')
          .map((id) => parseInt(id))

        if (tagIds.length > 0) {
          const tags = await Tag.findAll({
            where: {
              id: {
                [Op.in]: tagIds,
              },
            },
            transaction,
          })

          const tagUpdatePromises = tags.map((tag) => {
            tag.num += 1
            return tag.save({ transaction })
          })
          await Promise.all(tagUpdatePromises)
        }
      }

      await transaction.commit()

      res.status(201).json({
        code: 200,
        msg: '文章添加成功',
        data: {
          id: articleId,
          title: title,
        },
      })
    } catch (innerError) {
      console.error('文章保存过程错误:', innerError)
      throw innerError
    }
  } catch (error) {
    await transaction.rollback()
    console.error('添加文章错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    })
  }
}

// @desc    删除文章
// @route   POST /api/articles/deleteArticle
// @access  Private
exports.deleteArticle = async (req, res) => {
  const transaction = await sequelize.transaction()

  try {
    const { id, categoryId, tagId } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供文章ID',
      })
    }

    // 查找文章
    const article = await Article.findByPk(id)
    if (!article) {
      return res.status(404).json({
        code: 404,
        msg: '文章不存在',
      })
    }

    // 更新分类计数
    if (categoryId) {
      const category = await Category.findByPk(categoryId)
      if (category) {
        category.num = Math.max(0, category.num - 1)
        await category.save({ transaction })
      }
    }

    // 更新标签计数
    if (tagId) {
      const tagIds = tagId.split(',').map((id) => parseInt(id))
      if (tagIds.length > 0) {
        const tags = await Tag.findAll(
          {
            where: {
              id: {
                [Op.in]: tagIds,
              },
            },
          },
          { transaction }
        )

        const tagUpdatePromises = tags.map((tag) => {
          tag.num = Math.max(0, tag.num - 1)
          return tag.save({ transaction })
        })
        await Promise.all(tagUpdatePromises)
      }
    }

    // 删除文章（相关联的图片会级联删除）
    await article.destroy({ transaction })

    await transaction.commit()

    res.status(200).json({
      code: 200,
      msg: '文章删除成功',
    })
  } catch (error) {
    await transaction.rollback()
    console.error('删除文章错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    编辑文章
// @route   POST /api/articles/editArticle
// @access  Private
exports.editArticle = async (req, res) => {
  const transaction = await sequelize.transaction()

  try {
    const {
      id,
      title,
      date,
      categoryId,
      oldCategoryId = -1,
      tagId,
      addTag = [],
      minusTag = [],
      content,
      htmlContent,
      isshow,
      author,
      imgList,
      readNum,
      likes,
    } = req.body

    console.log('编辑文章 - 请求参数:', {
      id,
      title,
      categoryId,
      tagId,
      oldCategoryId,
      contentLength: content ? content.length : '未提供',
      htmlContentLength: htmlContent ? htmlContent.length : '未提供',
    })

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供文章ID',
      })
    }

    // 检查文章是否存在
    const articleExists = await sequelize.query(
      'SELECT id FROM articles WHERE id = ?',
      {
        replacements: [id],
        type: sequelize.QueryTypes.SELECT,
        transaction,
      }
    )

    if (articleExists.length === 0) {
      return res.status(404).json({
        code: 404,
        msg: '文章不存在',
      })
    }

    // 处理日期格式
    let dateValue = null
    if (date) {
      dateValue =
        typeof date === 'string' && date.includes('T')
          ? new Date(date).getTime()
          : parseInt(date) || null
    }

    // 处理分类变更
    if (oldCategoryId !== -1 && oldCategoryId !== categoryId && categoryId) {
      // 旧分类计数减一
      const oldCategory = await Category.findByPk(oldCategoryId)
      if (oldCategory) {
        oldCategory.num = Math.max(0, oldCategory.num - 1)
        await oldCategory.save({ transaction })
      }

      // 新分类计数加一
      const newCategory = await Category.findByPk(categoryId)
      if (newCategory) {
        newCategory.num += 1
        await newCategory.save({ transaction })
      }
    }

    // 处理标签变更
    if (addTag && addTag.length > 0) {
      const tags = await Tag.findAll({
        where: {
          id: {
            [Op.in]: addTag,
          },
        },
        transaction,
      })

      const tagUpdatePromises = tags.map((tag) => {
        tag.num += 1
        return tag.save({ transaction })
      })
      await Promise.all(tagUpdatePromises)
    }

    if (minusTag && minusTag.length > 0) {
      const tags = await Tag.findAll({
        where: {
          id: {
            [Op.in]: minusTag,
          },
        },
        transaction,
      })

      const tagUpdatePromises = tags.map((tag) => {
        tag.num = Math.max(0, tag.num - 1)
        return tag.save({ transaction })
      })
      await Promise.all(tagUpdatePromises)
    }

    // 1. 首先处理大文本字段 - 单独更新以避免内存问题
    let contentUpdated = false
    let htmlContentUpdated = false

    if (content) {
      try {
        await sequelize.query('UPDATE articles SET content = ? WHERE id = ?', {
          replacements: [content, id],
          type: sequelize.QueryTypes.UPDATE,
          transaction,
        })
        contentUpdated = true
        console.log('文章正文内容已更新')
      } catch (contentError) {
        console.error('更新文章正文失败:', contentError)
        throw contentError
      }
    }

    if (htmlContent) {
      try {
        await sequelize.query(
          'UPDATE articles SET html_content = ? WHERE id = ?',
          {
            replacements: [htmlContent, id],
            type: sequelize.QueryTypes.UPDATE,
            transaction,
          }
        )
        htmlContentUpdated = true
        console.log('HTML内容已更新')
      } catch (htmlError) {
        console.error('更新HTML内容失败:', htmlError)
        throw htmlError
      }
    }

    // 2. 处理其他普通字段
    const updateFields = []
    const updateValues = []

    if (title) {
      updateFields.push('title = ?')
      updateValues.push(title)
    }

    if (dateValue) {
      updateFields.push('date = ?')
      updateValues.push(dateValue)
    }

    if (categoryId) {
      updateFields.push('category_id = ?')
      updateValues.push(categoryId)
    }

    if (tagId) {
      updateFields.push('tag_id = ?')
      updateValues.push(tagId)
    }

    if (isshow) {
      updateFields.push('isshow = ?')
      updateValues.push(isshow)
    }

    if (author) {
      updateFields.push('author = ?')
      updateValues.push(author)
    }

    if (readNum !== undefined) {
      updateFields.push('read_num = ?')
      updateValues.push(parseInt(readNum) || 0)
    }

    if (likes !== undefined) {
      updateFields.push('likes = ?')
      updateValues.push(parseInt(likes) || 0)
    }

    // 添加更新时间
    updateFields.push('updated_at = NOW()')

    // 如果有普通字段需要更新
    if (updateFields.length > 0) {
      try {
        // 追加ID作为WHERE条件
        updateValues.push(id)

        const updateQuery = `UPDATE articles SET ${updateFields.join(
          ', '
        )} WHERE id = ?`

        await sequelize.query(updateQuery, {
          replacements: updateValues,
          type: sequelize.QueryTypes.UPDATE,
          transaction,
        })

        console.log('文章普通字段已更新')
      } catch (updateError) {
        console.error('更新普通字段失败:', updateError)
        throw updateError
      }
    } else if (contentUpdated || htmlContentUpdated) {
      // 如果只更新了内容字段，确保updated_at也被更新
      await sequelize.query(
        'UPDATE articles SET updated_at = NOW() WHERE id = ?',
        {
          replacements: [id],
          type: sequelize.QueryTypes.UPDATE,
          transaction,
        }
      )
    }

    // 3. 更新文章图片
    if (imgList && imgList.length > 0) {
      try {
        // 删除旧图片
        await ArticleImage.destroy({
          where: { article_id: id },
          transaction,
        })

        // 创建新图片记录
        const imagePromises = imgList.map((imageUrl) =>
          ArticleImage.create(
            {
              article_id: id,
              image_url: imageUrl,
            },
            { transaction }
          )
        )
        await Promise.all(imagePromises)
      } catch (imgError) {
        console.error('更新图片失败:', imgError)
        throw imgError
      }
    }

    await transaction.commit()

    // 查询文章基本信息和图片（不包含大内容）
    const [updatedArticleData] = await sequelize.query(
      `SELECT a.id, a.title, a.author, a.date, a.category_id, a.tag_id, 
              a.read_num, a.likes, a.isshow, c.name AS category_name, c.color AS category_color
       FROM articles a
       LEFT JOIN categories c ON a.category_id = c.id
       WHERE a.id = ?`,
      {
        replacements: [id],
        type: sequelize.QueryTypes.SELECT,
      }
    )

    // 查询文章图片
    const images = await ArticleImage.findAll({
      where: { article_id: id },
      attributes: ['image_url'],
    })

    // 格式化返回数据
    const formattedArticle = {
      id: updatedArticleData.id,
      title: updatedArticleData.title,
      author: updatedArticleData.author,
      date: updatedArticleData.date,
      categoryId: updatedArticleData.category_id,
      categoryName: updatedArticleData.category_name,
      categoryColor: updatedArticleData.category_color,
      tagId: updatedArticleData.tag_id,
      readNum: updatedArticleData.read_num,
      likes: updatedArticleData.likes,
      isshow: updatedArticleData.isshow,
      imgList: images.map((img) => img.image_url),
      contentUpdated,
      htmlContentUpdated,
    }

    res.status(200).json({
      code: 200,
      msg: '文章更新成功',
      data: formattedArticle,
    })
  } catch (error) {
    await transaction.rollback()
    console.error('编辑文章错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    })
  }
}

// @desc    上传图片
// @route   POST /api/uploadImg
// @access  Private
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        code: 400,
        msg: '请选择图片上传',
      })
    }

    // 获取文件信息
    const filename = req.file.filename
    const filePath = `/uploads/${filename}`

    res.status(200).json({
      code: 200,
      msg: '图片上传成功',
      data: {
        name: filename,
        imgUrl: filePath,
      },
    })
  } catch (error) {
    console.error('上传图片错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    删除图片
// @route   POST /api/deleteUploadImg
// @access  Private
exports.deleteImage = async (req, res) => {
  try {
    const { imgUrl } = req.body

    if (!imgUrl) {
      return res.status(400).json({
        code: 400,
        msg: '请提供图片URL',
      })
    }

    // 从URL中提取文件名
    const name = imgUrl.split('/').pop()

    if (!name) {
      return res.status(400).json({
        code: 400,
        msg: '无效的图片URL',
      })
    }

    const imagePath = path.join(__dirname, '../../uploads', name)

    // 检查文件是否存在
    if (fs.existsSync(imagePath)) {
      // 删除文件
      fs.unlinkSync(imagePath)
    }

    res.status(200).json({
      code: 200,
      msg: '图片删除成功',
    })
  } catch (error) {
    console.error('删除图片错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    批量删除图片
// @route   POST /api/articles/deleteImgList
// @access  Private
exports.deleteImageList = async (req, res) => {
  try {
    const imgList = req.body

    if (!imgList || !Array.isArray(imgList) || imgList.length === 0) {
      return res.status(400).json({
        code: 400,
        msg: '请提供图片列表',
      })
    }

    const deletePromises = imgList.map((name) => {
      const imagePath = path.join(__dirname, '../../uploads', name)

      // 检查文件是否存在
      if (fs.existsSync(imagePath)) {
        // 删除文件
        return fs.promises.unlink(imagePath)
      }
      return Promise.resolve()
    })

    await Promise.all(deletePromises)

    res.status(200).json({
      code: 200,
      msg: '图片批量删除成功',
    })
  } catch (error) {
    console.error('批量删除图片错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    根据ID获取文章详情
// @route   POST /api/articles/getArticleById
// @access  Public
exports.getArticleById = async (req, res) => {
  try {
    const { id } = req.body

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供文章ID',
      })
    }

    // 查询文章
    const article = await Article.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color'],
        },
        {
          model: ArticleImage,
          as: 'images',
          attributes: ['image_url'],
        },
      ],
    })

    if (!article) {
      return res.status(404).json({
        code: 404,
        msg: '文章不存在',
      })
    }

    // 更新阅读数
    article.read_num += 1
    await article.save()

    // 格式化返回数据
    const formattedArticle = {
      id: article.id,
      title: article.title,
      author: article.author,
      date: article.date,
      categoryId: article.category_id,
      categoryName: article.category ? article.category.name : null,
      categoryColor: article.category ? article.category.color : null,
      tagId: article.tag_id,
      readNum: article.read_num,
      content: article.content,
      htmlContent: article.html_content,
      likes: article.likes,
      isshow: article.isshow,
      imgList: article.images.map((img) => img.image_url),
    }

    res.status(200).json({
      code: 200,
      msg: '获取文章详情成功',
      data: formattedArticle,
    })
  } catch (error) {
    console.error('获取文章详情错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}
