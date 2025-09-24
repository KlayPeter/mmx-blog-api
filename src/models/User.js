const { DataTypes } = require('sequelize')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { sequelize } = require('../config/db')

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: '请提供管理员名称' },
      },
    },
    password: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: { args: [6, 100], msg: '密码长度至少6个字符' },
      },
    },
    avatar: {
      type: DataTypes.STRING(255),
      defaultValue: '',
    },
    introduce: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    desc: {
      type: DataTypes.TEXT,
      defaultValue: '',
    },
    github: {
      type: DataTypes.STRING(255),
      defaultValue: '',
    },
    gitee: {
      type: DataTypes.STRING(255),
      defaultValue: '',
    },
    recode: {
      type: DataTypes.STRING(100),
      defaultValue: '',
    },
    website_address: {
      type: DataTypes.STRING(255),
      defaultValue: '',
    },
  },
  {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
      // 保存前加密密码
      beforeCreate: async (user) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(10)
          user.password = await bcrypt.hash(user.password, salt)
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(10)
          user.password = await bcrypt.hash(user.password, salt)
        }
      },
    },
  }
)

// 比较密码
User.prototype.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

// 生成JWT
User.prototype.getSignedJwtToken = function () {
  return jwt.sign({ id: this.id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  })
}

module.exports = User
