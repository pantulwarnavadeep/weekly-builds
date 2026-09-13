import { db, mergeGraphData } from '../db/brainDb';
import { GraphPayloadSchema } from '../types/schema';

export async function exportBrainToFile() {
  const nodes = await db.nodes.toArray();
  const edges = await db.edges.toArray();

  const payload = {
    version: 1,
    nodes,
    edges,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `brain_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importBrainFromFile(file: File): Promise<boolean> {
  try {
    const text = await file.text();
    const rawData = JSON.parse(text);
    const validated = GraphPayloadSchema.parse(rawData);
    await mergeGraphData(validated.nodes, validated.edges);
    return true;
  } catch (err) {
    console.error('Invalid Brain JSON file structure:', err);
    return false;
  }
}