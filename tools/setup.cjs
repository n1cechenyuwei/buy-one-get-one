'use strict'

const fs = require('node:fs')
const path = require('node:path')

// 微信开发者工具会将开发者所选的 AppID 写回本机工程配置。
const source = path.join(__dirname, 'project.config.example.json')
const target = path.resolve(__dirname, '../wechatgame/project.config.json')

try {
  fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL)
  console.log('已生成 wechatgame/project.config.json，请在微信开发者工具中选择小游戏测试号或自己的 AppID。')
} catch (error) {
  if (error.code !== 'EEXIST') throw error
  console.log('保留已有的微信工程配置。')
}
