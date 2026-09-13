import Dexie, { Table } from 'dexie';
import { GraphNode, GraphEdge } from '../types/schema';

export class BrainDatabase extends Dexie {
  nodes!: Table<GraphNode, string>;
  edges!: Table<GraphEdge, string>;

  constructor() {
    super('BrainMemoryDB');
    this.version(1).stores({
      nodes: 'id, type, updatedAt',
      edges: 'id, source, target, relationship',
    });
  }
}

export const db = new BrainDatabase();

export async function mergeGraphData(nodes: GraphNode[], edges: GraphEdge[]) {
  await db.transaction('rw', [db.nodes, db.edges], async () => {
    for (const node of nodes) {
      await db.nodes.put(node);
    }
    for (const edge of edges) {
      await db.edges.put(edge);
    }
  });
}

export async function clearBrainData() {
  await db.transaction('rw', [db.nodes, db.edges], async () => {
    await db.nodes.clear();
    await db.edges.clear();
  });
}