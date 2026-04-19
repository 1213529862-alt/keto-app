# 生酮断食追踪 - 部署指南

## 第一步：准备代码
项目文件已在 `/root/keto-fasting-app/` 目录下

## 第二步：注册账号（5分钟）
1. 打开 github.com，注册账号
2. 打开 vercel.com，用 GitHub 账号登录

## 第三步：上传代码到 GitHub
```bash
cd /root/keto-fasting-app
git init
git add .
git commit -m "first commit"
# 然后在GitHub创建仓库，按提示推送
```

## 第四步：Vercel部署
1. 登录 vercel.com
2. 点击 "Add New Project"
3. 导入你的 GitHub 仓库
4. 点击 Deploy，等待1分钟
5. 获得网址，手机访问即可

## 钉钉提醒配置（可选）
如需每日称重提醒，可配置钉钉机器人 webhook

## 手机安装
访问网址后：
- iPhone: 分享按钮 → 添加到主屏幕
- Android: 菜单 → 添加到主屏幕
- 之后就像原生App一样使用