const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const FriendLink = sequelize.define(
  'FriendLink',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: '友链名称不能为空' },
        len: { args: [1, 50], msg: '友链名称长度必须在1-50个字符之间' },
      },
    },
    link: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: '友链地址不能为空' },
        isUrl: { msg: '必须是有效的URL地址' },
      },
    },
    picUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    description: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序，数字越小越靠前',
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
      comment: '状态：active-启用，inactive-禁用',
    },
  },
  {
    tableName: 'friend_links',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
)

module.exports = FriendLink
