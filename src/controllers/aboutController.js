const About = require('../models/About')

// @desc    获取关于页内容
// @route   POST /api/about/getAbout
// @access  Public
exports.getAbout = async (req, res) => {
  try {
    // 获取关于页内容（通常只有一条记录）
    const about = await About.findOne()

    if (!about) {
      return res.status(404).json({
        code: 404,
        msg: '未找到关于页内容',
      })
    }

    res.status(200).json({
      code: 200,
      msg: '获取关于页内容成功',
      data: {
        id: about.id,
        content: about.content,
        htmlContent: about.html_content,
        date: about.date,
      },
    })
  } catch (error) {
    console.error('获取关于页内容错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}

// @desc    编辑关于页内容
// @route   POST /api/about/editAbout
// @access  Private
exports.editAbout = async (req, res) => {
  try {
    const { content, htmlContent } = req.body

    if (!content || !htmlContent) {
      return res.status(400).json({
        code: 400,
        msg: '请提供内容和HTML内容',
      })
    }

    // 查找关于页内容
    let about = await About.findOne()

    if (about) {
      // 更新现有记录
      about.content = content
      about.html_content = htmlContent
      about.date = Date.now()
      await about.save()
    } else {
      // 创建新记录
      about = await About.create({
        content,
        html_content: htmlContent,
        date: Date.now(),
      })
    }

    res.status(200).json({
      code: 200,
      msg: '关于页内容更新成功',
      data: {
        id: about.id,
        content: about.content,
        htmlContent: about.html_content,
        date: about.date,
      },
    })
  } catch (error) {
    console.error('编辑关于页内容错误:', error)
    res.status(500).json({
      code: 500,
      msg: '服务器错误',
    })
  }
}
