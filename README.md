# MMX-Blog API 测试集合

这是一个用于测试和调试 MMX-Blog API 的Bruno集合。

## 如何使用

### 导入到Bruno

1. 下载并安装 [Bruno](https://www.usebruno.com/)
2. 打开Bruno
3. 点击左上角 "Import Collection"
4. 选择 `mmx-blog-bruno-collection.json` 文件进行导入
5. 导入成功后，你将看到所有API分组

### 环境设置

1. 点击Bruno顶部的 "Environments" 按钮
2. 创建一个新环境（如 "Development"）
3. 添加一个名为 `baseUrl` 的变量，值设置为 `http://localhost:4000`
4. 保存环境并选择它

### 认证流程

1. 打开 "认证API" 文件夹，找到 "用户登录" 请求
2. 填写正确的用户名和密码
3. 发送请求
4. 从响应中复制token值
5. 对于需要认证的请求，把这个token粘贴到请求header的token字段中

## API说明

集合中包含以下API分组：

- **认证API**: 登录和修改网站信息
- **文章API**: 文章的增删改查、图片上传等
- **分类API**: 分类的增删改查
- **标签API**: 标签的增删改查
- **评论API**: 评论的提交、获取和管理
- **关于页面API**: 关于页面内容的获取和修改

## 注意事项

- 所有需要认证的请求都必须添加token头部
- 图片上传请求使用formdata格式
- 本地服务器地址为http://localhost:4000 