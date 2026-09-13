import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, clearBrainData, mergeGraphData } from './db/brainDb';
import { GraphViewer } from './components/GraphViewer';
import { exportBrainToFile, importBrainFromFile } from './utils/fileHandler';
import { generateSerializedContext } from './utils/serializer';
import { extractAndStoreGraph } from './utils/llmExtractor';
import { GraphNode } from './types/schema';
import { Download, Upload, Trash2, Copy, Sparkles } from 'lucide-react';

export default function App() {
  const nodes = useLiveQuery(() => db.nodes.toArray()) || [];
  const edges = useLiveQuery(() => db.edges.toArray()) || [];
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [contextText, setContextText] = useState<string>('');
  const [showContext, setShowContext] = useState(false);

  // Auto LLM Parser State
  const [rawText, setRawText] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  // Chrome Extension / Web Bridge Event Listener
  useEffect(() => {
    const handleBridgeEvent = async (event: MessageEvent) => {
      if (event.data?.type === 'SYNAPSE_ADD_NODES') {
        const { nodes: incomingNodes, edges: incomingEdges } = event.data.payload;
        await mergeGraphData(incomingNodes, incomingEdges);
      }
    };
    window.addEventListener('message', handleBridgeEvent);
    return () => window.removeEventListener('message', handleBridgeEvent);
  }, []);

  const handleAutoExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText || !apiKey) return alert('Enter both API key and chat text');
    setIsParsing(true);
    const result = await extractAndStoreGraph(rawText, apiKey);
    setIsParsing(false);
    if (result.success) {
      setRawText('');
      alert(`Successfully extracted ${result.addedNodes} nodes!`);
    } else {
      alert('Extraction failed. Check API key.');
    }
  };

  const handleGenerateContext = async () => {
    const markdown = await generateSerializedContext();
    setContextText(markdown);
    setShowContext(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <header className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-400">Synapse Brain Engine</h1>
          <p className="text-sm text-slate-400">Local-first contextual knowledge graph memory</p>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg cursor-pointer text-sm">
            <Upload size={16} /> Import
            <input type="file" accept=".json" onChange={(e) => e.target.files?.[0] && importBrainFromFile(e.target.files[0])} className="hidden" />
          </label>
          <button onClick={exportBrainToFile} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg text-sm">
            <Download size={16} /> Export
          </button>
          <button onClick={handleGenerateContext} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium text-sm">
            Get Context Prompt
          </button>
          <button onClick={() => clearBrainData()} className="flex items-center gap-2 bg-red-900/40 hover:bg-red-900/60 text-red-300 px-3 py-2 rounded-lg text-sm">
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 flex flex-col gap-4">
          <GraphViewer nodes={nodes} edges={edges} onNodeClick={setSelectedNode} />

          {showContext && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold text-slate-300">Serialized Markdown Memory</h3>
                <button onClick={() => navigator.clipboard.writeText(contextText)} className="flex items-center gap-1 text-xs bg-slate-800 text-blue-400 px-2.5 py-1 rounded">
                  <Copy size={14} /> Copy Context
                </button>
              </div>
              <textarea value={contextText} readOnly className="w-full h-32 bg-slate-950 text-slate-300 font-mono text-xs p-3 rounded-lg border border-slate-800 focus:outline-none" />
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <form onSubmit={handleAutoExtract} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-blue-400 flex items-center gap-2">
              <Sparkles size={16} /> Auto AI Extractor
            </h3>
            <input
              type="password"
              placeholder="OpenAI API Key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-100"
            />
            <textarea
              placeholder="Paste raw conversation text here..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-100 h-28 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isParsing}
              className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded text-xs font-medium transition"
            >
              {isParsing ? 'Parsing Context...' : 'Extract & Store Memory'}
            </button>
          </form>

          {selectedNode && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-blue-400 mb-2">Node Inspector</h3>
              <p className="text-xs text-slate-400">ID: <span className="text-slate-200">{selectedNode.id}</span></p>
              <p className="text-xs text-slate-400">Label: <span className="text-slate-200">{selectedNode.label}</span></p>
              <p className="text-xs text-slate-400">Type: <span className="text-slate-200">{selectedNode.type}</span></p>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}