# WanZiyu Engineering Blog

一个面向软件工程、算法和高数学习沉淀的个人博客原型。

## 功能

- Apple-inspired 视觉风格：留白、系统字体、毛玻璃导航、细腻阴影、深色模式。
- 专业内容呈现：目录、代码行号、语言标注、复制按钮、MathJax 数学公式。
- 项目展示：前端读取 `wzy526968` GitHub 公开仓库，并展示 Star、Fork、主语言与语言占比。
- 检索归档：本地文章索引、关键词搜索、多维标签筛选。
- 评论系统：Express + MySQL，支持 `GET /api/comments` 和 `POST /api/comments`。
- RSS：`public/rss.xml`。

## 运行

```bash
npm install
cp .env.example .env
mysql -u root -p < schema.sql
npm run dev
```

打开：

```text
http://localhost:3000
```

## comments 表

```sql
CREATE TABLE IF NOT EXISTS comments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_comments_created_at (created_at DESC)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
```

## API

### 获取评论

```http
GET /api/comments
```

### 提交评论

```http
POST /api/comments
Content-Type: application/json

{
  "username": "WanZiyu",
  "content": "这是一条评论"
}
```

## 部署建议

如果只需要博客展示，可以把 `public/` 作为静态站部署。如果需要评论功能，部署 `server.js` 并连接 MySQL。后续文章增多后，可以把 `POSTS` 数组迁移为 Markdown + SSG，搜索从本地 JSON 平滑升级到 Algolia。
