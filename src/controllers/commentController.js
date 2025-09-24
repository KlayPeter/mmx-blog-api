const Comment = require('../models/Comment')
const Article = require('../models/Article')
const { Op } = require('sequelize')
const { sequelize } = require('../config/db')

// @desc    获取评论列表
// @route   GET /api/comment/list
// @access  Public
exports.getComments = async (req, res) => {
  try {
    const { article_id } = req.query

    // 构建查询条件
    const whereClause = {
      status: 'approved', // 只返回已批准的评论
    }

    // 如果指定了文章ID，则筛选特定文章的评论
    if (article_id) {
      whereClause.article_id = article_id
    }

    const comments = await Comment.findAll({
      where: whereClause,
      attributes: ['id', 'nickname', 'content', 'created_at'],
      order: [['created_at', 'DESC']],
      include: article_id
        ? []
        : [
            {
              model: Article,
              as: 'article',
              attributes: ['id', 'title'],
            },
          ],
    })

    // 格式化评论数据
    const formattedComments = comments.map((comment) => ({
      id: comment.id,
      nickname: comment.nickname,
      content: comment.content,
      createdAt: comment.created_at,
      articleInfo: comment.article
        ? {
            id: comment.article.id,
            title: comment.article.title,
          }
        : null,
    }))

    res.status(200).json({
      code: 200,
      msg: '获取评论列表成功',
      data: formattedComments,
    })
  } catch (error) {
    console.error('获取评论列表失败:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    提交评论
// @route   POST /api/comment/add
// @access  Public
exports.addComment = async (req, res) => {
  try {
    const { nickname, email, content, article_id } = req.body

    // 验证必填字段
    if (!nickname || !email || !content) {
      return res.status(400).json({
        code: 400,
        msg: '请提供昵称、邮箱和评论内容',
      })
    }

    // 如果提供了文章ID，验证文章是否存在
    if (article_id) {
      const article = await Article.findByPk(article_id)
      if (!article) {
        return res.status(404).json({
          code: 404,
          msg: '文章不存在',
        })
      }
    }

    // 创建评论
    const comment = await Comment.create({
      nickname,
      email,
      content,
      article_id,
      status: 'pending', // 默认为待审核状态
    })

    res.status(201).json({
      code: 200,
      msg: '评论提交成功，待管理员审核',
      data: {
        id: comment.id,
      },
    })
  } catch (error) {
    console.error('提交评论失败:', error)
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

// @desc    管理员获取所有评论（包括待审核和已拒绝的）
// @route   GET /api/comment/admin/list
// @access  Private (Admin Only)
exports.adminGetComments = async (req, res) => {
  try {
    const { status, article_id } = req.query

    // 构建查询条件
    const whereClause = {}

    // 根据状态筛选
    if (status) {
      whereClause.status = status
    }

    // 根据文章ID筛选
    if (article_id) {
      whereClause.article_id = article_id
    }

    const comments = await Comment.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      include: [
        {
          model: Article,
          as: 'article',
          attributes: ['id', 'title'],
        },
      ],
    })

    // 格式化评论数据（管理员可以看到所有信息，包括邮箱）
    const formattedComments = comments.map((comment) => ({
      id: comment.id,
      nickname: comment.nickname,
      email: comment.email,
      content: comment.content,
      status: comment.status,
      createdAt: comment.created_at,
      articleInfo: comment.article
        ? {
            id: comment.article.id,
            title: comment.article.title,
          }
        : null,
    }))

    res.status(200).json({
      code: 200,
      msg: '获取评论列表成功',
      data: formattedComments,
    })
  } catch (error) {
    console.error('获取评论列表失败:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    更新评论状态
// @route   PUT /api/comment/admin/update-status/:id
// @access  Private (Admin Only)
exports.updateCommentStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    // 验证状态值是否有效
    if (!status || !['approved', 'pending', 'rejected'].includes(status)) {
      return res.status(400).json({
        code: 400,
        msg: '无效的状态值，有效值为: approved, pending, rejected',
      })
    }

    // 查找评论
    const comment = await Comment.findByPk(id)

    if (!comment) {
      return res.status(404).json({
        code: 404,
        msg: '评论不存在',
      })
    }

    // 更新状态
    await comment.update({ status })

    res.status(200).json({
      code: 200,
      msg: '评论状态更新成功',
      data: {
        id: comment.id,
        status: comment.status,
      },
    })
  } catch (error) {
    console.error('更新评论状态失败:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

// @desc    删除评论
// @route   DELETE /api/comment/deleteComment/:id
// @access  Private
exports.deleteComment = async (req, res) => {
  const transaction = await sequelize.transaction()

  try {
    // 从URL参数中获取ID
    const id = req.params.id

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供评论ID',
      })
    }

    // 查找评论
    const comment = await Comment.findByPk(id)
    if (!comment) {
      return res.status(404).json({
        code: 404,
        msg: '评论不存在',
      })
    }

    // 查找所有以该评论为父评论的子评论
    const childComments = await Comment.findAll({
      where: { parent_id: id },
    })

    // 更新子评论的parentDelete标记
    if (childComments.length > 0) {
      const updatePromises = childComments.map((childComment) => {
        childComment.parent_delete = true
        return childComment.save({ transaction })
      })
      await Promise.all(updatePromises)
    }

    // 删除评论
    await comment.destroy({ transaction })

    await transaction.commit()

    res.status(200).json({
      code: 200,
      msg: '评论删除成功',
    })
  } catch (error) {
    await transaction.rollback()
    console.error('删除评论错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    标记评论为已读
// @route   PUT /api/comment/readComment/:id
// @access  Private
exports.readComment = async (req, res) => {
  try {
    // 从URL参数中获取ID
    const id = req.params.id

    if (!id) {
      return res.status(400).json({
        code: 400,
        msg: '请提供评论ID',
      })
    }

    // 查找评论
    const comment = await Comment.findByPk(id)
    if (!comment) {
      return res.status(404).json({
        code: 404,
        msg: '评论不存在',
      })
    }

    // 更新评论已读状态
    comment.read = true
    await comment.save()

    res.status(200).json({
      code: 200,
      msg: '评论已标记为已读',
    })
  } catch (error) {
    console.error('标记评论已读错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    标记所有评论为已读
// @route   POST /api/comment/readAllComment
// @access  Private
exports.readAllComment = async (req, res) => {
  try {
    const { type } = req.body

    let whereClause = { read: false }

    // 根据类型过滤（文章评论或留言）
    if (type === 'article') {
      whereClause.article_id = { [Op.ne]: null }
    } else if (type === 'message') {
      whereClause.article_id = null
    }

    // 更新所有未读评论
    await Comment.update({ read: true }, { where: whereClause })

    res.status(200).json({
      code: 200,
      msg: '所有评论已标记为已读',
    })
  } catch (error) {
    console.error('标记所有评论已读错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    获取所有评论（管理员接口）
// @route   POST /api/comment/getAllCommentAdmin
// @access  Public
exports.getAllCommentsAdmin = async (req, res) => {
  try {
    console.log('管理员请求体:', req.body)

    // 设置isBackend为true，强制获取所有评论（包括敏感信息）
    const { articleId, type } = req.body || {}
    console.log('管理员过滤参数:', { articleId, type })

    // 构建查询条件
    const whereClause = {}
    if (articleId) {
      whereClause.article_id = articleId
    }

    // 根据类型过滤（文章评论或留言）
    if (type === 'article') {
      whereClause.article_id = { [Op.ne]: null }
    } else if (type === 'message') {
      whereClause.article_id = null
    }

    console.log('管理员查询条件:', whereClause)

    try {
      const comments = await Comment.findAll({
        where: whereClause,
        include: [
          {
            model: Article,
            as: 'article',
            attributes: ['id', 'title'],
          },
        ],
        order: [['date', 'DESC']],
      })

      console.log(`管理员查询到 ${comments.length} 条评论`)

      // 格式化返回数据（管理员接口返回所有字段）
      const formattedComments = comments.map((comment) => {
        return {
          id: comment.id,
          tos: comment.tos,
          froms: comment.froms,
          email: comment.email,
          content: comment.content,
          date: comment.date,
          articleId: comment.article_id,
          articleTitle: comment.article ? comment.article.title : null,
          parentId: comment.parent_id,
          toId: comment.to_id,
          read: comment.read,
          parentDelete: comment.parent_delete,
          isdelArticle: comment.is_del_article,
          avatar: comment.avatar,
        }
      })

      res.status(200).json({
        code: 200,
        msg: '获取管理员评论列表成功',
        data: formattedComments,
      })
    } catch (dbError) {
      console.error('管理员数据库查询错误:', dbError)
      res.status(500).json({
        code: 500,
        msg: '管理员数据库查询错误',
        error: dbError.message,
      })
    }
  } catch (error) {
    console.error('获取管理员评论列表错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    })
  }
}
