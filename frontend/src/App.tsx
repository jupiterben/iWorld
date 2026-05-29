import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Search, Network, Plus, Trash2 } from 'lucide-react'
import GraphView from './components/GraphView'
import EntityList from './components/EntityList'

const queryClient = new QueryClient()

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null)
  const [view, setView] = useState<'graph' | 'list'>('graph')

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        {/* Header */}
        <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Network className="w-8 h-8 text-cyan-400" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                iWorld
              </h1>
            </div>
            
            {/* Search */}
            <div className="flex-1 max-w-xl mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜索实体..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView('graph')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  view === 'graph' ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                图谱
              </button>
              <button
                onClick={() => setView('list')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  view === 'list' ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                列表
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto p-4">
          {view === 'graph' ? (
            <GraphView 
              selectedEntity={selectedEntity} 
              onSelectEntity={setSelectedEntity}
              searchQuery={searchQuery}
            />
          ) : (
            <EntityList 
              searchQuery={searchQuery}
              onSelectEntity={setSelectedEntity}
            />
          )}
        </main>

        {/* Floating Action Button */}
        <button className="fixed bottom-6 right-6 bg-cyan-500 hover:bg-cyan-600 text-white p-4 rounded-full shadow-lg shadow-cyan-500/25 transition-all hover:scale-110">
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </QueryClientProvider>
  )
}

export default App
