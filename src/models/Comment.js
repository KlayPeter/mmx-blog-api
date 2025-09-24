const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const Comment = sequelize.define(
  'Comment',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nickname: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: '请提供昵称' },
      },
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        isEmail: { msg: '请提供有效的邮箱地址' },
      },
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: '请提供评论内容' },
        len: { args: [1, 500], msg: '评论内容不能超过500个字符' },
      },
    },
    article_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'article_id',
    },
    status: {
      type: DataTypes.ENUM('approved', 'pending', 'rejected'),
      defaultValue: 'pending',
      comment: '评论状态: approved-已通过, pending-待审核, rejected-已拒绝',
    },
  },
  {
    tableName: 'comments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
)

module.exports = Comment
