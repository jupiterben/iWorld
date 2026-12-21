# iWorld - 知识图谱

> 使用图数据库保存世界上所有名词的知识和相关连接，找出世界运行的规律

## 🚀 快速开始

### 前置要求

- Docker
- Docker Compose

### 启动服务

```bash
cd docker
docker compose up -d
```

服务启动后访问：
- 前端: http://localhost:3000
- 后端 API: http://localhost:8000
- Neo4j Browser: http://localhost:7474 (用户名: neo4j, 密码: iworld123)

## 📁 项目结构

```
iWorld/
├── backend/              # FastAPI 后端
│   ├── main.py          # API 主程序
│   ├── requirements.txt # Python 依赖
│   └── Dockerfile
├── frontend/            # React 前端
│   ├── src/
│   │   ├── components/ # React 组件
│   │   ├── api/        # API 调用
│   │   └── App.tsx     # 主应用
│   ├── nginx.conf      # Nginx 配置
│   └── Dockerfile
├── docker/
│   └── docker-compose.yml  # 编排配置
└── README.md
```

## 🔧 API 文档

启动后访问: http://localhost:8000/docs

### 主要接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /entities | 搜索实体 |
| POST | /entities | 创建实体 |
| GET | /entities/{id} | 获取实体详情 |
| GET | /entities/{id}/graph | 获取关联图谱 |
| DELETE | /entities/{id} | 删除实体 |
| GET | /stats | 获取统计信息 |

## 🛠️ 开发

### 本地开发（不使用 Docker）

```bash
# 1. 启动 Neo4j
docker run -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/iworld123 \
  neo4j:5.15-community

# 2. 启动后端
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

# 3. 启动前端
cd frontend
pnpm install
pnpm dev
```

## 📝 许可证

MITNC-1.0
