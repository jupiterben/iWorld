import { useQuery } from '@tanstack/react-query'
import { Search, Network, User, Building, MapPin, Lightbulb } from 'lucide-react'
import { searchEntities } from '../api/entities'

const typeIcons: Record<string, any> = {
  person: User,
  organization: Building,
  place: MapPin,
  concept: Lightbulb,
  default: Network
}

interface EntityListProps {
  searchQuery: string
  onSelectEntity: (id: string) => void
}

export default function EntityList({ searchQuery, onSelectEntity }: EntityListProps) {
  const { data: entities, isLoading } = useQuery({
    queryKey: ['entities', searchQuery],
    queryFn: () => searchEntities(searchQuery)
  })

  return (
    <div className="bg-slate-800/50 rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Network className="w-5 h-5 text-cyan-400" />
        实体列表
      </h2>

      {isLoading ? (
        <div className="text-center py-8 text-slate-400">加载中...</div>
      ) : entities && entities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {entities.map((entity) => {
            const Icon = typeIcons[entity.type] || typeIcons.default
            return (
              <button
                key={entity.id}
                onClick={() => onSelectEntity(entity.id)}
                className="bg-slate-700/50 hover:bg-slate-700 border border-slate-600 hover:border-cyan-500 rounded-xl p-4 text-left transition-all hover:scale-[1.02]"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-cyan-500/20 rounded-lg">
                    <Icon className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{entity.name}</h3>
                    <span className="text-xs text-slate-400 capitalize">{entity.type}</span>
                    {entity.description && (
                      <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                        {entity.description}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-400">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>暂无实体</p>
          <p className="text-sm">点击 + 按钮创建新实体</p>
        </div>
      )}
    </div>
  )
}
