import { useCallback, useEffect, useState } from 'react'
import ReactFlow, { 
  Node, 
  Edge, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState,
  NodeTypes
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useQuery } from '@tanstack/react-query'
import { searchEntities, getEntityGraph, getStats } from '../api/entities'
import { Network } from 'lucide-react'
import EntityDetailPanel from './EntityDetailPanel'

const nodeTypeColors: Record<string, string> = {
  person: '#ef4444',
  organization: '#3b82f6',
  concept: '#8b5cf6',
  place: '#10b981',
  event: '#f59e0b',
  default: '#6b7280'
}

function AppNode({ data }: { data: { label: string; type: string } }) {
  const color = nodeTypeColors[data.type] || nodeTypeColors.default
  
  return (
    <div 
      className="px-4 py-2 rounded-full border-2 shadow-lg"
      style={{ 
        backgroundColor: `${color}20`,
        borderColor: color,
        color: color
      }}
    >
      <div className="font-medium">{data.label}</div>
      <div className="text-xs opacity-70">{data.type}</div>
    </div>
  )
}

const nodeTypes: NodeTypes = {
  app: AppNode
}

interface GraphViewProps {
  selectedEntity: string | null
  onSelectEntity: (id: string | null) => void
  searchQuery: string
}

export default function GraphView({ selectedEntity, onSelectEntity, searchQuery }: GraphViewProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  // 获取统计数据
  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: getStats
  })

  // 获取图谱数据
  const { data: graphData, isLoading } = useQuery({
    queryKey: ['graph', selectedEntity],
    queryFn: () => selectedEntity ? getEntityGraph(selectedEntity) : null,
    enabled: !!selectedEntity
  })

  // 转换数据为 ReactFlow 格式
  useEffect(() => {
    if (!graphData) return

    const newNodes: Node[] = graphData.nodes.map((node, index) => ({
      id: node.id,
      type: 'app',
      position: { x: Math.cos(index * 2 * Math.PI / graphData.nodes.length) * 300, y: Math.sin(index * 2 * Math.PI / graphData.nodes.length) * 300 },
      data: { label: node.name, type: node.type }
    }))

    const newEdges: Edge[] = graphData.relationships.map((rel, index) => ({
      id: `e${index}`,
      source: rel.source,
      target: rel.target,
      label: rel.type,
      animated: true,
      style: { stroke: '#94a3b8' }
    }))

    setNodes(newNodes)
    setEdges(newEdges)
  }, [graphData, setNodes, setEdges])

  const onNodeClick = useCallback((_: any, node: Node) => {
    onSelectEntity(node.id)
  }, [onSelectEntity])

  return (
    <div className="flex gap-4 h-[calc(100vh-200px)]">
      {/* Stats Sidebar */}
      <div className="w-64 bg-slate-800/50 rounded-xl p-4">
        <h3 className="text-lg font-semibold mb-4">统计信息</h3>
        <div className="space-y-3">
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-cyan-400">{stats?.entityCount || 0}</div>
            <div className="text-sm text-slate-400">实体数量</div>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-purple-400">{stats?.relationshipCount || 0}</div>
            <div className="text-sm text-slate-400">关系数量</div>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-green-400">{stats?.typeCount || 0}</div>
            <div className="text-sm text-slate-400">类型数量</div>
          </div>
        </div>

        {/* Type Legend */}
        <div className="mt-6">
          <h4 className="text-sm font-medium text-slate-400 mb-2">类型图例</h4>
          <div className="space-y-1">
            {Object.entries(nodeTypeColors).filter(([k]) => k !== 'default').map(([type, color]) => (
              <div key={type} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-sm capitalize">{type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Graph */}
      <div className="flex-1 bg-slate-800/30 rounded-xl overflow-hidden">
        {selectedEntity ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls />
            <Background color="#475569" gap={20} />
          </ReactFlow>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400">
            <div className="text-center">
              <Network className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>选择一个实体查看关联图谱</p>
              <p className="text-sm mt-2">或从列表选择实体</p>
            </div>
          </div>
        )}
      </div>

      {/* Detail Panel */}
      {selectedEntity && (
        <EntityDetailPanel 
          entityId={selectedEntity} 
          onClose={() => onSelectEntity(null)} 
        />
      )}
    </div>
  )
}
