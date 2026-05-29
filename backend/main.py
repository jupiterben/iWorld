"""
iWorld 后端 API - 图数据库知识图谱服务
"""
from contextlib import asynccontextmanager
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from neo4j import AsyncGraphDatabase, Driver
from pydantic import BaseModel

load_dotenv()

# ============== 配置 ==============
# 使用已运行的 Memgraph
NEO4J_URI = "bolt://localhost:7687"
NEO4J_USER = "admin"
NEO4J_PASSWORD = "admin123"

# ============== 数据模型 ==============
class Entity(BaseModel):
    id: Optional[str] = None
    name: str
    type: str = "concept"
    description: Optional[str] = None
    properties: dict = {}

class Relationship(BaseModel):
    source: str
    target: str
    type: str
    properties: dict = {}

class EntityResponse(BaseModel):
    id: str
    name: str
    type: str
    description: Optional[str] = None

class GraphData(BaseModel):
    nodes: List[EntityResponse]
    relationships: List[dict]

# ============== 全局变量 ==============
driver: Driver = None

# ============== 生命周期 ==============
@asynccontextmanager
async def lifespan(app: FastAPI):
    global driver
    driver = AsyncGraphDatabase.driver(
        NEO4J_URI,
        auth=(NEO4J_USER, NEO4J_PASSWORD)
    )
    yield
    await driver.close()

# ============== FastAPI 应用 ==============
app = FastAPI(
    title="iWorld API",
    description="图数据库知识图谱后端服务",
    version="1.0.0",
    lifespan=lifespan
)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============== 实体 API ==============
@app.post("/entities", response_model=EntityResponse)
async def create_entity(entity: Entity):
    """创建实体节点"""
    async with driver.session() as session:
        result = await session.run(
            """
            CREATE (e:Entity {
                id: randomUUID(),
                name: $name,
                type: $type,
                description: $description,
                properties: $properties,
                createdAt: datetime()
            })
            RETURN e.id as id, e.name as name, e.type as type, e.description as description
            """,
            name=entity.name,
            type=entity.type,
            description=entity.description,
            properties=entity.properties
        )
        record = await result.single()
        if record:
            return EntityResponse(**dict(record))
        raise HTTPException(status_code=500, message="创建实体失败")

@app.get("/entities", response_model=List[EntityResponse])
async def search_entities(
    q: str = Query("", description="搜索关键词"),
    type: Optional[str] = Query(None, description="实体类型"),
    limit: int = Query(20, ge=1, le=100)
):
    """搜索实体"""
    async with driver.session() as session:
        if q:
            query = """
            MATCH (e:Entity)
            WHERE e.name CONTAINS $q OR e.description CONTAINS $q
            """
            params = {"q": q, "limit": limit}
            if type:
                query += " AND e.type = $type"
                params["type"] = type
            query += " RETURN e.id as id, e.name as name, e.type as type, e.description as description LIMIT $limit"
        else:
            query = "MATCH (e:Entity) RETURN e.id as id, e.name as name, e.type as type, e.description as description LIMIT $limit"
            params = {"limit": limit}
        
        result = await session.run(query, **params)
        records = await result.data()
        return [EntityResponse(**r) for r in records]

@app.get("/entities/{entity_id}", response_model=EntityResponse)
async def get_entity(entity_id: str):
    """获取实体详情"""
    async with driver.session() as session:
        result = await session.run(
            """
            MATCH (e:Entity {id: $id})
            RETURN e.id as id, e.name as name, e.type as type, e.description as description
            """,
            id=entity_id
        )
        record = await result.single()
        if record:
            return EntityResponse(**dict(record))
        raise HTTPException(status_code=404, message="实体不存在")

@app.delete("/entities/{entity_id}")
async def delete_entity(entity_id: str):
    """删除实体"""
    async with driver.session() as session:
        result = await session.run(
            "MATCH (e:Entity {id: $id}) DETACH DELETE e RETURN count(*) as count",
            id=entity_id
        )
        record = await result.single()
        if record and record["count"] > 0:
            return {"message": "删除成功"}
        raise HTTPException(status_code=404, message="实体不存在")

# ============== 关系 API ==============
@app.post("/relationships")
async def create_relationship(rel: Relationship):
    """创建关系"""
    async with driver.session() as session:
        result = await session.run(
            """
            MATCH (s:Entity {id: $source})
            MATCH (t:Entity {id: $target})
            CREATE (s)-[r:RELATES_TO {
                type: $type,
                properties: $properties,
                createdAt: datetime()
            }]->(t)
            RETURN s.id as source, t.id as target, type(r) as type
            """,
            source=rel.source,
            target=rel.target,
            type=rel.type,
            properties=rel.properties
        )
        record = await result.single()
        if record:
            return {"message": "关系创建成功"}
        raise HTTPException(status_code=404, message="源或目标实体不存在")

@app.get("/entities/{entity_id}/graph")
async def get_entity_graph(entity_id: str, depth: int = Query(2, ge=1, le=5)):
    """获取实体关联图谱"""
    async with driver.session() as session:
        result = await session.run(
            f"""
            MATCH path = (e:Entity {{id: $id}})-[r*1..{depth}]-(related)
            UNWIND NODES(path) as node
            UNWIND RELATIONSHIPS(path) as rel
            RETURN collect(DISTINCT {{id: node.id, name: node.name, type: node.type}}) as nodes,
                   collect(DISTINCT {{source: STARTNODE(rel).id, target: ENDNODE(rel).id, type: type(rel)}}) as relationships
            """,
            id=entity_id
        )
        record = await result.single()
        if record:
            return GraphData(
                nodes=[EntityResponse(**n) for n in record["nodes"]],
                relationships=record["relationships"]
            )
        raise HTTPException(status_code=404, message="实体不存在")

# ============== 统计 API ==============
@app.get("/stats")
async def get_stats():
    """获取图谱统计信息"""
    async with driver.session() as session:
        result = await session.run(
            """
            MATCH (e:Entity)
            OPTIONAL MATCH (e)-[r]->()
            RETURN count(DISTINCT e) as entityCount,
                   count(r) as relationshipCount,
                   count(DISTINCT e.type) as typeCount
            """
        )
        record = await result.single()
        return dict(record) if record else {}

# ============== 健康检查 ==============
@app.get("/health")
async def health_check():
    """健康检查"""
    try:
        async with driver.session() as session:
            await session.run("RETURN 1")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
