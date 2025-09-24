-- 如果用户不存在，则创建新用户
INSERT INTO users (name, password, avatar, introduce, `desc`, github, gitee, website_address, created_at, updated_at)
VALUES ('admin', '$2b$10$Phgl5P2V47aLXaEBg8mUSex0vDDOTFlfbQAITChmxeYQ1F9NoMs4.', '', '博客管理员', '个人技术博客', '', '', '', NOW(), NOW())
ON DUPLICATE KEY UPDATE 
  password = '$2b$10$Phgl5P2V47aLXaEBg8mUSex0vDDOTFlfbQAITChmxeYQ1F9NoMs4.',
  avatar = '',
  introduce = '博客管理员',
  `desc` = '个人技术博客',
  github = '',
  gitee = '',
  website_address = '',
  updated_at = NOW();

-- 查询确认用户是否存在
SELECT id, name FROM users WHERE name = 'admin'; 