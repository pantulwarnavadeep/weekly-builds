import React, { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import coseBilkent from 'cytoscape-cose-bilkent';
import { GraphNode, GraphEdge } from '../types/schema';
import { Clock } from 'lucide-react';

cytoscape.use(coseBilkent);

interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeClick?: (node: GraphNode) => void;
}

export const GraphViewer: React.FC<Props> = ({ nodes, edges, onNodeClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  // Timeline Slider State
  const [maxTime, setMaxTime] = useState<number>(Date.now());
  const [filteredTime, setFilteredTime] = useState<number>(Date.now());

  useEffect(() => {
    if (nodes.length > 0) {
      const latest = Math.max(...nodes.map((n) => n.updatedAt || Date.now()));
      setMaxTime(latest);
      setFilteredTime(latest);
    }
  }, [nodes]);

  // Filter nodes based on timeline slider selection
  const visibleNodes = nodes.filter((n) => (n.updatedAt || 0) <= filteredTime);
  const visibleNodeIds = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = edges.filter(
    (e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target)
  );

  useEffect(() => {
    if (!containerRef.current) return;

    const elements = [
      ...visibleNodes.map((n) => ({ data: { id: n.id, label: n.label, type: n.type, raw: n } })),
      ...visibleEdges.map((e) => ({
        data: { id: e.id, source: e.source, target: e.target, label: e.relationship },
      })),
    ];

    cyRef.current = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#3b82f6',
            label: 'data(label)',
            color: '#ffffff',
            'font-size': '12px',
            'text-valign': 'center',
            'text-halign': 'center',
            width: '65px',
            height: '65px',
          },
        },
        {
          selector: 'edge',
          style: {
            width: 2,
            'line-color': '#64748b',
            'target-arrow-color': '#64748b',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            label: 'data(label)',
            'font-size': '10px',
            color: '#94a3b8',
          },
        },
      ],
      layout: { name: 'cose-bilkent', animate: true } as any,
    });

    cyRef.current.on('tap', 'node', (evt) => {
      const nodeData = evt.target.data('raw');
      if (onNodeClick && nodeData) onNodeClick(nodeData);
    });

    return () => cyRef.current?.destroy();
  }, [visibleNodes, visibleEdges]);

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={containerRef}
        className="w-full h-[500px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden"
      />
      {/* Timeline Controls */}
      <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs text-slate-400">
        <Clock size={16} className="text-blue-400" />
        <span>Timeline Filter:</span>
        <input
          type="range"
          min={nodes.length > 0 ? Math.min(...nodes.map((n) => n.updatedAt || Date.now())) : 0}
          max={maxTime}
          value={filteredTime}
          onChange={(e) => setFilteredTime(Number(e.target.value))}
          className="w-full accent-blue-500 cursor-pointer"
        />
        <span className="font-mono text-slate-200">
          {new Date(filteredTime).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};