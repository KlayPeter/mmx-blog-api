const User = require('./User')
const { Article, ArticleImage } = require('./Article')
const Category = require('./Category')
const Tag = require('./Tag')
const Comment = require('./Comment')
const About = require('./About')
const { Image, ImageFolder } = require('./Image')

// 设置Article和Category之间的关联关系
Article.belongsTo(Category, { foreignKey: 'category_id', as: 'category' })
Category.hasMany(Article, { foreignKey: 'category_id' })

// 设置Article和ArticleImage之间的关联关系
Article.hasMany(ArticleImage, { foreignKey: 'article_id', as: 'images' })
ArticleImage.belongsTo(Article, { foreignKey: 'article_id' })

// 文章和评论的关系：一对多
Article.hasMany(Comment, { foreignKey: 'article_id', as: 'comments' })
Comment.belongsTo(Article, { foreignKey: 'article_id', as: 'article' })

// 图片与用户的关系：多对一
Image.belongsTo(User, { foreignKey: 'user_id', as: 'user' })
User.hasMany(Image, { foreignKey: 'user_id', as: 'images' })

// 图片与文件夹的关系：多对一
Image.belongsTo(ImageFolder, { foreignKey: 'folder_id', as: 'folder' })
ImageFolder.hasMany(Image, { foreignKey: 'folder_id', as: 'images' })

// 文件夹与用户的关系：多对一
ImageFolder.belongsTo(User, { foreignKey: 'user_id', as: 'user' })
User.hasMany(ImageFolder, { foreignKey: 'user_id', as: 'folders' })

// 文件夹的自引用关系（父子目录）
ImageFolder.belongsTo(ImageFolder, { foreignKey: 'parent_id', as: 'parent' })
ImageFolder.hasMany(ImageFolder, { foreignKey: 'parent_id', as: 'children' })

// 设置Article和Tag之间的关联关系
Article.belongsTo(Tag, { foreignKey: 'tag_id', as: 'tag' })
Tag.hasMany(Article, { foreignKey: 'tag_id' })

// 导出所有模型
module.exports = {
  User,
  Article,
  ArticleImage,
  Category,
  Tag,
  Comment,
  About,
  Image,
  ImageFolder,
}
