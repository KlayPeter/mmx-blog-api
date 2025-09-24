const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const Article = sequelize.define(
  'Article',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: '请提供文章标题' },
      },
    },
    author: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: '请提供作者名称' },
      },
    },
    date: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'category_id',
    },
    tag_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'tag_id',
    },
    read_num: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'read_num',
    },
    content: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
      validate: {
        notEmpty: { msg: '请提供文章内容' },
      },
    },
    html_content: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
      field: 'html_content',
      validate: {
        notEmpty: { msg: '请提供HTML格式的文章内容' },
      },
    },
    likes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    isshow: {
      type: DataTypes.ENUM('0', '1'),
      defaultValue: '1',
    },
  },
  {
    tableName: 'articles',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
)

// 创建图片模型
const ArticleImage = sequelize.define(
  'ArticleImage',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    article_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'article_id',
    },
    image_url: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'image_url',
    },
  },
  {
    tableName: 'article_images',
    timestamps: true,
    updatedAt: false,
    createdAt: 'created_at',
  }
)

// 关联关系已移至models/index.js文件中

module.exports = { Article, ArticleImage }
