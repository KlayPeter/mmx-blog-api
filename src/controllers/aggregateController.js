const Article = require('../models/Article').Article
const Category = require('../models/Category')
const Tag = require('../models/Tag')
const Website = require('../models/Website')
const Comment = require('../models/Comment')
const { Op } = require('sequelize')
const { sequelize } = require('../config/db')

// 缓存对象
let cache = {
  data: null,
  timestamp: null,
}

// 缓存时间（10秒）
const CACHE_DURATION = 10000

/**
 * @route   POST /api/aggregate/getHomeData
 * @desc    获取首页聚合数据
 * @access  Public
 */
exports.getHomeData = async (req, res) => {
  try {
    // 获取网站信息
    const websiteInfo = await Website.findOne()

    // 获取文章总数
    const articleCount = await Article.count()

    // 获取分类总数
    const categoryCount = await Category.count()

    // 获取标签总数
    const tagCount = await Tag.count()

    // 获取评论总数
    const commentCount = await Comment.count()

    // 获取所有文章
    const articles = await Article.findAll({
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name'],
        },
      ],
      order: [['created_at', 'DESC']],
      attributes: ['id', 'title', 'content', 'read_num', 'created_at'],
    })

    // 获取阅读量最高的3篇文章
    const hotArticles = await Article.findAll({
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name'],
        },
      ],
      order: [['read_num', 'DESC']],
      limit: 3,
      attributes: ['id', 'title', 'content', 'read_num', 'created_at'],
    })

    // 获取最新发布的3篇文章
    const latestArticles = await Article.findAll({
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name'],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: 3,
      attributes: ['id', 'title', 'content', 'read_num', 'created_at'],
    })

    // 获取所有分类及其文章数量
    const categories = await Category.findAll({
      attributes: [
        'id',
        'name',
        [sequelize.fn('COUNT', sequelize.col('Articles.id')), 'articleCount'],
      ],
      include: [
        {
          model: Article,
          attributes: [],
        },
      ],
      group: ['Category.id'],
      raw: true,
    })

    // 获取所有标签
    const tags = await Tag.findAll({
      attributes: ['id', 'name'],
    })

    res.json({
      code: 200,
      msg: '获取首页数据成功',
      data: {
        websiteInfo,
        stats: {
          articleCount,
          categoryCount,
          tagCount,
          commentCount,
        },
        articles,
        hotArticles,
        latestArticles,
        categories,
        tags,
      },
    })
  } catch (error) {
    console.error('获取首页数据失败:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message,
    })
  }
}

/**
 * 清除缓存的方法（在数据更新时调用）
 */
exports.clearCache = () => {
  cache.data = null
  cache.timestamp = null
}
