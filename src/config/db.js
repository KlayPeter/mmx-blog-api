const { Sequelize } = require('sequelize')
require('dotenv').config()

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true, // 自动添加 createdAt 和 updatedAt
      underscored: true, // 使用下划线命名法而非驼峰命名法
    },
  }
)

const connectDB = async () => {
  try {
    await sequelize.authenticate()
    console.log('MySQL数据库连接成功')

    // 暂时注释掉自动同步，避免"Too many keys"错误
    // 如果在开发环境，可以同步数据库模型（注意：生产环境应该使用迁移）
    // if (process.env.NODE_ENV === 'development') {
    //   console.log('同步数据库模型...')
    //   await sequelize.sync({ alter: true })
    //   console.log('数据库模型同步完成')
    // }
  } catch (error) {
    console.error('数据库连接失败:', error)
    process.exit(1)
  }
}

module.exports = { sequelize, connectDB }
