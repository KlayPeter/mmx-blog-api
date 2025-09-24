const { DataTypes } = require('sequelize')
const { sequelize } = require('../config/db')

const Website = sequelize.define(
  'Website',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: '个人博客',
      validate: {
        notEmpty: { msg: '请提供网站标题' },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    keywords: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    logo: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    favicon: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    recordNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'record_number',
    },
    contactEmail: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'contact_email',
    },
    contactQQ: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'contact_qq',
    },
    contactWechat: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'contact_wechat',
    },
    contactGithub: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'contact_github',
    },
    about: {
      type: DataTypes.TEXT('medium'),
      allowNull: true,
    },
  },
  {
    tableName: 'website',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
)

module.exports = Website 