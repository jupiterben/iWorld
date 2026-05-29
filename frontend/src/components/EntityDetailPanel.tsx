import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Trash2, Network } from 'lucide-react'
import { getEntity, deleteEntity } from '../api/entities'

interface EntityDetailPanelProps {
  entityId: string
  onClose: () => void
}

export default function EntityDetailPanel({ entityId, onClose }: EntityDetailPanelProps) {
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: ['entity', entityId],
    queryFn: () => getEntity(entityId)
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteEntity(entityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entities'] })
      onClose()
    }
  })

  return (
    <div className="w-80 bg-slate-800/80 backdrop-blur-sm rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">实体详情</h3>
        <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-4 text-slate-400">加载中...</div>
      ) : entity ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <Network className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h4 className="font-medium">{entity.name}</h4>
              <span className="text-xs text-slate-400 capitalize">{entity.type}</span>
            </div>
          </div>

          {entity.description && (
            <div>
              <label className="text-sm text-slate-400">描述</label>
              <p className="text-sm mt-1">{entity.description}</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-700">
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="w-full flex items-center justify-center gap-2 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              {deleteMutation.isPending ? '删除中...' : '删除实体'}
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-4 text-slate-400">实体不存在</div>
      )}
    </div>
  )
}
