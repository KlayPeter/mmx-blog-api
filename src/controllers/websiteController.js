const Website = require('../models/Website')

// @desc    获取网站信息
// @route   POST /api/website/getWebsiteInfo
// @access  Public
exports.getWebsiteInfo = async (req, res) => {
  try {
    // 查找第一条记录，如果不存在则创建默认记录
    let website = await Website.findOne()
    
    if (!website) {
      website = await Website.create({
        title: '个人技术博客',
        description: '分享编程知识和个人经验',
        keywords: '技术博客,编程,开发'
      })
    }

    res.status(200).json({
      code: 200,
      msg: '获取网站信息成功',
      data: {
        id: website.id,
        title: website.title,
        description: website.description,
        keywords: website.keywords,
        logo: website.logo,
        favicon: website.favicon,
        recordNumber: website.recordNumber,
        contactEmail: website.contactEmail,
        contactQQ: website.contactQQ,
        contactWechat: website.contactWechat,
        contactGithub: website.contactGithub,
        about: website.about,
      }
    })
  } catch (error) {
    console.error('获取网站信息错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message
    })
  }
}

// @desc    更新网站信息
// @route   POST /api/website/updateWebsiteInfo
// @access  Private
exports.updateWebsiteInfo = async (req, res) => {
  try {
    const {
      title,
      description,
      keywords,
      logo,
      favicon,
      recordNumber,
      contactEmail,
      contactQQ,
      contactWechat,
      contactGithub,
      about
    } = req.body

    // 查找第一条记录，如果不存在则创建
    let website = await Website.findOne()
    
    if (!website) {
      website = await Website.create({
        title: title || '个人技术博客',
        description,
        keywords,
      })
    } else {
      // 更新字段
      website.title = title || website.title
      website.description = description !== undefined ? description : website.description
      website.keywords = keywords !== undefined ? keywords : website.keywords
      website.logo = logo !== undefined ? logo : website.logo
      website.favicon = favicon !== undefined ? favicon : website.favicon
      website.recordNumber = recordNumber !== undefined ? recordNumber : website.recordNumber
      website.contactEmail = contactEmail !== undefined ? contactEmail : website.contactEmail
      website.contactQQ = contactQQ !== undefined ? contactQQ : website.contactQQ
      website.contactWechat = contactWechat !== undefined ? contactWechat : website.contactWechat
      website.contactGithub = contactGithub !== undefined ? contactGithub : website.contactGithub
      website.about = about !== undefined ? about : website.about
      
      await website.save()
    }

    res.status(200).json({
      code: 200,
      msg: '更新网站信息成功',
      data: {
        id: website.id,
        title: website.title,
        description: website.description,
        keywords: website.keywords,
        logo: website.logo,
        favicon: website.favicon,
        recordNumber: website.recordNumber,
        contactEmail: website.contactEmail,
        contactQQ: website.contactQQ,
        contactWechat: website.contactWechat,
        contactGithub: website.contactGithub,
        about: website.about,
      }
    })
  } catch (error) {
    console.error('更新网站信息错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
      error: error.message
    })
  }
} 