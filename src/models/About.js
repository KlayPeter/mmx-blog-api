const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const About = sequelize.define(
  'About',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: '请提供关于页面内容' },
      },
    },
    html_content: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'html_content',
      validate: {
        notEmpty: { msg: '请提供HTML格式的关于页面内容' },
      },
    },
    date: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
  },
  {
    tableName: 'about',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
)

module.exports = About
