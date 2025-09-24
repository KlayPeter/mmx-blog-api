const express = require('express')
const router = express.Router()
const { getHomeData } = require('../controllers/aggregateController')

// @route   POST /api/aggregate/getHomeData
// @desc    获取首页聚合数据
// @access  Public
router.post('/getHomeData', getHomeData)

module.exports = router
