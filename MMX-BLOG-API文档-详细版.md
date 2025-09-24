# MMX博客系统API文档（详细版）

## 基础信息

- **基础URL**: `http://localhost:4000/api`
- **认证方式**: 通过请求头中的`token`字段携带JWT令牌
- **请求格式**: 所有接口均使用POST方法，参数通过JSON格式的请求体传递
- **响应格式**: 统一返回JSON格式数据，包含`code`、`msg`和`data`字段

## 常见错误处理

- **空对象问题**: 对于不需要参数的接口，请至少传递一个空对象 `{}`，否则可能导致500错误
- **日期格式问题**: 所有日期参数应使用ISO格式字符串，例如：`"2023-10-15T00:00:00.000Z"`或`"2023-10-15"`
- **认证问题**: 需要认证的接口必须在请求头中添加有效的token

## 1. 认证接口

### 1.1 用户登录

- **URL**: `/login`
- **方法**: POST
- **认证**: 不需要
- **请求示例**:

  ```json
  {
    "name": "admin",
    "password": "123456"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "登录成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "userInfo": {
        "id": 1,
        "name": "admin",
        "avatar": "/uploads/avatar.jpg",
        "introduce": "个人简介",
        "desc": "个人描述",
        "github": "https://github.com/xxx",
        "gitee": "https://gitee.com/xxx",
        "recode": "备案号123456",
        "websiteAddress": "https://www.example.com"
      }
    }
  }
  ```

- **可能导致500错误的原因**:
  - 数据库连接问题
  - 用户表结构问题

### 1.2 修改网站信息

- **URL**: `/changeWebsiteMes`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "name": "admin",
    "avatar": "/uploads/new-avatar.jpg",
    "introduce": "更新后的简介",
    "desc": "更新后的描述",
    "github": "https://github.com/new-link",
    "gitee": "https://gitee.com/new-link",
    "recode": "新备案号",
    "websiteAddress": "https://www.new-example.com"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "网站信息更新成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "userInfo": {
        "id": 1,
        "name": "admin",
        "avatar": "/uploads/new-avatar.jpg",
        "introduce": "更新后的简介",
        "desc": "更新后的描述",
        "github": "https://github.com/new-link",
        "gitee": "https://gitee.com/new-link",
        "recode": "新备案号",
        "websiteAddress": "https://www.new-example.com"
      }
    }
  }
  ```

- **可能导致500错误的原因**:
  - token无效或过期
  - 用户不存在

## 2. 网站配置接口

### 2.1 获取网站信息

获取网站的基本配置信息。

- **URL**: `/website/getWebsiteInfo`
- **方法**: POST
- **认证**: 不需要
- **请求示例**:

  ```json
  {}
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "获取网站信息成功",
    "data": {
      "id": 1,
      "title": "我的技术博客",
      "description": "分享我的编程经验和技术见解",
      "keywords": "编程,技术,博客,开发",
      "logo": "/uploads/logo.png",
      "favicon": "/uploads/favicon.ico",
      "recordNumber": "ICP备12345678号",
      "contactEmail": "admin@example.com",
      "contactQQ": "123456789",
      "contactWechat": "myWechat",
      "contactGithub": "https://github.com/username",
      "about": "我是一名热爱编程的开发者，专注于Web开发和人工智能领域。"
    }
  }
  ```

### 2.2 更新网站信息

更新网站的基本配置信息。

- **URL**: `/website/updateWebsiteInfo`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "title": "我的技术博客",
    "description": "分享我的编程经验和技术见解",
    "keywords": "编程,技术,博客,开发",
    "logo": "/uploads/logo.png",
    "favicon": "/uploads/favicon.ico",
    "recordNumber": "ICP备12345678号",
    "contactEmail": "admin@example.com",
    "contactQQ": "123456789",
    "contactWechat": "myWechat",
    "contactGithub": "https://github.com/username",
    "about": "我是一名热爱编程的开发者，专注于Web开发和人工智能领域。"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "更新网站信息成功",
    "data": {
      "id": 1,
      "title": "我的技术博客",
      "description": "分享我的编程经验和技术见解",
      "keywords": "编程,技术,博客,开发",
      "logo": "/uploads/logo.png",
      "favicon": "/uploads/favicon.ico",
      "recordNumber": "ICP备12345678号",
      "contactEmail": "admin@example.com",
      "contactQQ": "123456789",
      "contactWechat": "myWechat",
      "contactGithub": "https://github.com/username",
      "about": "我是一名热爱编程的开发者，专注于Web开发和人工智能领域。"
    }
  }
  ```

- **可能导致500错误的原因**:
  - token无效或过期
  - 字段值格式错误

## 3. 文章接口

### 3.1 获取所有文章

- **URL**: `/articles/getArticleAllContent`
- **方法**: POST
- **认证**: 不需要
- **请求示例** (无过滤):

  ```json
  {
    "page": 1,
    "pageSize": 10
  }
  ```

- **请求示例** (有过滤):

  ```json
  {
    "page": 1,
    "pageSize": 10,
    "category": 1,
    "tag": 2,
    "search": "技术"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "获取文章列表成功",
    "data": {
      "list": [
        {
          "id": 1,
          "title": "JavaScript基础教程",
          "author": "admin",
          "": "2023-10-15T00:00:00.000Z",
          "categoryId": 1,
          "categoryName": "前端开发",
          "categoryColor": "#42b983",
          "tagId": "1,2",
          "readNum": 100,
          "content": "JavaScript是一种编程语言...",
          "htmlContent": "<p>JavaScript是一种编程语言...</p>",
          "likes": 10,
          "isshow": "1",
          "imgList": ["/uploads/js-logo.png", "/uploads/code.jpg"]
        }
      ],
      "total": 25,
      "page": 1,
      "pageSize": 10
    }
  }
  ```

- **可能导致500错误的原因**:
  - 没有传递请求体或传递了空字符串（解决方法：即使不需要参数，也传递空对象`{}`）
  - 查询参数格式错误（例如将数字类型作为字符串传递）

### 3.2 添加文章

- **URL**: `/articles/addArticle`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "title": "React组件开发实践",
    "content": "本文将介绍React组件开发的最佳实践...",
    "htmlContent": "<h1>React组件开发实践</h1><p>本文将介绍React组件开发的最佳实践...</p>",
    "date": "2023-10-16",
    "categoryId": 1,
    "tagId": "1,3,5",
    "author": "admin",
    "isshow": "1",
    "imgList": ["/uploads/react-logo.png", "/uploads/component.jpg"]
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "文章添加成功",
    "data": {
      "id": 2,
      "title": "React组件开发实践"
    }
  }
  ```

- **可能导致500错误的原因**:
  - 缺少必填字段（title, content, htmlContent, date, categoryId, author）
  - categoryId不存在
  - 日期格式错误（应使用ISO格式或YYYY-MM-DD格式）

### 3.3 编辑文章

- **URL**: `/articles/editArticle`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 2,
    "title": "React组件开发实践（更新版）",
    "content": "本文将介绍React组件开发的最佳实践和新技巧...",
    "htmlContent": "<h1>React组件开发实践（更新版）</h1><p>本文将介绍React组件开发的最佳实践和新技巧...</p>",
    "categoryId": 1,
    "tagId": "1,3,5,7",
    "isshow": "1",
    "imgList": ["/uploads/react-logo.png", "/uploads/component.jpg", "/uploads/new-image.jpg"]
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "文章更新成功",
    "data": {
      "id": 2,
      "title": "React组件开发实践（更新版）"
    }
  }
  ```

- **可能导致500错误的原因**:
  - 文章ID不存在
  - categoryId不存在
  - 图片URL格式错误

### 3.4 删除文章

- **URL**: `/articles/deleteArticle`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 2
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "文章删除成功"
  }
  ```

- **可能导致500错误的原因**:
  - 未提供id参数
  - 文章ID不存在

### 3.5 上传图片

- **URL**: `/uploadImg`
- **方法**: POST
- **认证**: 不需要
- **请求格式**: FormData格式，不是JSON
- **请求示例** (在JavaScript中):

  ```javascript
  const formData = new FormData();
  formData.append('file', 文件对象);
  
  fetch('http://localhost:4000/api/uploadImg', {
    method: 'POST',
    body: formData
  });
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "图片上传成功",
    "data": {
      "name": "1697458762345-image.jpg",
      "imgUrl": "/uploads/1697458762345-image.jpg"
    }
  }
  ```

- **可能导致500错误的原因**:
  - 没有发送文件
  - 文件格式不支持
  - 服务器存储路径权限问题

### 3.6 删除图片

- **URL**: `/deleteUploadImg`
- **方法**: POST
- **认证**: 不需要
- **请求示例**:

  ```json
  {
    "imgUrl": "/uploads/1697458762345-image.jpg"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "图片删除成功"
  }
  ```

- **可能导致500错误的原因**:
  - imgUrl参数格式错误或不存在
  - 图片文件路径不存在

### 3.7 批量删除图片

- **URL**: `/articles/deleteImgList`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "imgList": ["/uploads/1697458762345-image.jpg", "/uploads/1697458762346-image.jpg"]
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "图片批量删除成功"
  }
  ```

- **可能导致500错误的原因**:
  - imgList不是数组
  - 图片文件路径不存在

## 4. 分类接口

### 4.1 获取所有分类

- **URL**: `/categories/getCategories`
- **方法**: POST
- **认证**: 不需要
- **请求示例**:

  ```json
  {}
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "获取分类列表成功",
    "data": [
      {
        "id": 1,
        "name": "前端开发",
        "date": "2023-10-15T00:00:00.000Z",
        "color": "#42b983",
        "num": 5
      },
      {
        "id": 2,
        "name": "后端开发",
        "date": "2023-10-15T00:00:00.000Z",
        "color": "#3498db",
        "num": 3
      }
    ]
  }
  ```

- **可能导致500错误的原因**:
  - 没有传递请求体（解决方法：传递空对象`{}`）

### 4.2 添加分类

- **URL**: `/categories/addCategories`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "name": "DevOps",
    "date": "2023-10-16",
    "color": "#e74c3c"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "分类添加成功",
    "data": {
      "id": 3,
      "name": "DevOps",
      "date": "2023-10-16T00:00:00.000Z",
      "color": "#e74c3c",
      "num": 0
    }
  }
  ```

- **可能导致500错误的原因**:
  - 缺少必填字段（name, date, color）
  - 分类名已存在

### 4.3 编辑分类

- **URL**: `/categories/editCategories`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 3,
    "name": "DevOps工程",
    "color": "#27ae60"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "分类更新成功",
    "data": {
      "id": 3,
      "name": "DevOps工程",
      "date": "2023-10-16T00:00:00.000Z",
      "color": "#27ae60",
      "num": 0
    }
  }
  ```

- **可能导致500错误的原因**:
  - 分类ID不存在
  - 分类名已被其他分类使用

### 4.4 删除分类

- **URL**: `/categories/deleteCategories`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 3
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "分类删除成功"
  }
  ```

- **可能导致500错误的原因**:
  - 分类ID不存在
  - 分类已被文章使用

## 5. 标签接口

### 5.1 获取所有标签

- **URL**: `/tags/getTags`
- **方法**: POST
- **认证**: 不需要
- **请求示例**:

  ```json
  {}
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "获取标签列表成功",
    "data": [
      {
        "id": 1,
        "name": "JavaScript",
        "date": "2023-10-15T00:00:00.000Z",
        "color": "#f1c40f",
        "num": 3
      },
      {
        "id": 2,
        "name": "React",
        "date": "2023-10-15T00:00:00.000Z",
        "color": "#61dafb",
        "num": 2
      }
    ]
  }
  ```

- **可能导致500错误的原因**:
  - 没有传递请求体（解决方法：传递空对象`{}`）

### 5.2 添加标签

- **URL**: `/tags/addTags`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "name": "Vue",
    "date": "2023-10-16",
    "color": "#42b983"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "标签添加成功",
    "data": {
      "id": 3,
      "name": "Vue",
      "date": "2023-10-16T00:00:00.000Z",
      "color": "#42b983",
      "num": 0
    }
  }
  ```

- **可能导致500错误的原因**:
  - 缺少必填字段（name, date, color）
  - 标签名已存在

### 5.3 编辑标签

- **URL**: `/tags/editTags`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 3,
    "name": "Vue.js",
    "color": "#34495e"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "标签更新成功",
    "data": {
      "id": 3,
      "name": "Vue.js",
      "date": "2023-10-16T00:00:00.000Z",
      "color": "#34495e",
      "num": 0
    }
  }
  ```

- **可能导致500错误的原因**:
  - 标签ID不存在
  - 标签名已被其他标签使用

### 5.4 删除标签

- **URL**: `/tags/deleteTags`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 3
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "标签删除成功"
  }
  ```

- **可能导致500错误的原因**:
  - 标签ID不存在

## 6. 评论接口

### 6.1 获取所有评论

- **URL**: `/comment/getAllComment`
- **方法**: POST
- **认证**: 需要
- **请求示例** (获取全部评论):

  ```json
  {}
  ```

- **请求示例** (获取特定文章评论):

  ```json
  {
    "articleId": 1,
    "type": "article"
  }
  ```

- **请求示例** (获取留言):

  ```json
  {
    "type": "message"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "获取评论列表成功",
    "data": [
      {
        "id": 1,
        "tos": "admin",
        "froms": "张三",
        "email": "zhangsan@example.com",
        "content": "这篇文章写得很好！",
        "date": "2023-10-15T08:30:00.000Z",
        "articleId": 1,
        "articleTitle": "JavaScript基础教程",
        "parentId": null,
        "toId": null,
        "read": true,
        "parentDelete": false,
        "isdelArticle": false,
        "avatar": "/uploads/default-avatar.png"
      },
      {
        "id": 2,
        "tos": "张三",
        "froms": "李四",
        "email": "lisi@example.com",
        "content": "我同意你的观点",
        "date": "2023-10-15T09:15:00.000Z",
        "articleId": 1,
        "articleTitle": "JavaScript基础教程",
        "parentId": 1,
        "toId": 1,
        "read": false,
        "parentDelete": false,
        "isdelArticle": false,
        "avatar": "/uploads/avatar-lisi.png"
      }
    ]
  }
  ```

- **可能导致500错误的原因**:
  - 没有传递请求体（解决方法：传递空对象`{}`）
  - 参数格式错误

### 6.2 提交评论

- **URL**: `/comment/submitComment`
- **方法**: POST
- **认证**: 不需要
- **请求示例** (文章评论):

  ```json
  {
    "froms": "王五",
    "email": "wangwu@example.com",
    "content": "非常实用的文章",
    "date": "2023-10-16T10:20:00.000Z",
    "articleId": 1,
    "avatar": "/uploads/default-avatar.png"
  }
  ```

- **请求示例** (回复评论):

  ```json
  {
    "tos": "李四",
    "froms": "王五",
    "email": "wangwu@example.com",
    "content": "谢谢你的见解",
    "date": "2023-10-16T10:25:00.000Z",
    "articleId": 1,
    "parentId": 2,
    "toId": 2,
    "avatar": "/uploads/default-avatar.png"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "评论提交成功",
    "data": {
      "id": 3,
      "date": "2023-10-16T10:20:00.000Z"
    }
  }
  ```

- **可能导致500错误的原因**:
  - 缺少必填字段（froms, content, date）
  - 文章ID不存在
  - 父评论ID不存在

### 6.3 删除评论

- **URL**: `/comment/deleteComment`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 3
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "评论删除成功"
  }
  ```

- **可能导致500错误的原因**:
  - 评论ID不存在

### 6.4 标记评论为已读

- **URL**: `/comment/readComment`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "id": 2
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "评论已标记为已读"
  }
  ```

- **可能导致500错误的原因**:
  - 评论ID不存在

### 6.5 标记所有评论为已读

- **URL**: `/comment/readAllComment`
- **方法**: POST
- **认证**: 需要
- **请求示例** (标记所有评论):

  ```json
  {}
  ```

- **请求示例** (标记所有文章评论):

  ```json
  {
    "type": "article"
  }
  ```

- **请求示例** (标记所有留言):

  ```json
  {
    "type": "message"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "所有评论已标记为已读"
  }
  ```

- **可能导致500错误的原因**:
  - type参数值不正确（只能是"article"或"message"）

## 7. 关于页面接口

### 7.1 获取关于页面内容

- **URL**: `/about/getAbout`
- **方法**: POST
- **认证**: 不需要
- **请求示例**:

  ```json
  {}
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "获取关于页面内容成功",
    "data": {
      "id": 1,
      "content": "# 关于我\n\n我是一名全栈开发者，擅长JavaScript和Node.js...",
      "htmlContent": "<h1>关于我</h1><p>我是一名全栈开发者，擅长JavaScript和Node.js...</p>",
      "date": "2023-10-15T00:00:00.000Z"
    }
  }
  ```

- **可能导致500错误的原因**:
  - 没有传递请求体（解决方法：传递空对象`{}`）

### 7.2 修改关于页面内容

- **URL**: `/about/editAbout`
- **方法**: POST
- **认证**: 需要
- **请求示例**:

  ```json
  {
    "content": "# 关于我\n\n我是一名全栈开发者，擅长JavaScript、React和Node.js...",
    "htmlContent": "<h1>关于我</h1><p>我是一名全栈开发者，擅长JavaScript、React和Node.js...</p>"
  }
  ```

- **响应示例**:

  ```json
  {
    "code": 200,
    "msg": "关于页面内容更新成功",
    "data": {
      "id": 1,
      "content": "# 关于我\n\n我是一名全栈开发者，擅长JavaScript、React和Node.js...",
      "htmlContent": "<h1>关于我</h1><p>我是一名全栈开发者，擅长JavaScript、React和Node.js...</p>",
      "date": "2023-10-16T05:30:00.000Z"
    }
  }
  ```

- **可能导致500错误的原因**:
  - 缺少必填字段（content, htmlContent）

## 

所有接口在出错时都会返回统一格式的错误信息：

```json
{
  "code": 错误代码,
  "msg": "错误描述"
}
```

常见错误代码：

- 400: 请求参数错误，通常是缺少必要参数或参数格式不正确
- 401: 认证失败，通常是token无效或已过期
- 403: 没有权限，通常是用户权限不足
- 404: 资源不存在，通常是请求的数据不存在
- 500: 服务器内部错误，通常是代码执行异常

## 重要提示

1. **防止500错误的常见做法**:
   - 对于不需要参数的GET请求，修改为使用POST请求并发送空对象`{}`
   - 确保所有需要的参数都已提供并且格式正确
   - 检查认证token是否有效
   - 验证日期格式是否正确
   - 确保引用的ID（如文章ID、分类ID等）在数据库中存在

2. **处理文件上传**:
   - 上传图片时使用FormData格式，而不是JSON格式
   - 确保有适当的文件大小限制
   - 使用正确的Content-Type

3. **数据验证**:
   - 前端应该对数据进行基本验证，确保必填字段已填写
   - 处理日期格式和数值类型 