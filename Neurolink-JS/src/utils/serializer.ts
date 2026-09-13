import { db } from '../db/brainDb';

export async function generateSerializedContext(): Promise<string> {
  const nodes = await db.nodes.toArray();
  const edges = await db.edges.toArray();

  if (nodes.length === 0) return 'No context stored in graph.';

  let markdown = `### ACTIVE KNOWLEDGE GRAPH CONTEXT\n\n`;
  markdown += `#### Entities & Concepts:\n`;
  nodes.forEach((n) => {
    markdown += `- **[${n.id}]** ${n.label} (${n.type})${n.description ? `: ${n.description}` : ''}\n`;
  });

  markdown += `\n#### Relationships:\n`;
  edges.forEach((e) => {
    markdown += `- [${e.source}] --(${e.relationship})--> [${e.target}]\n`;
  });

  markdown += `\n*Instruction for LLM: Treat the above graph as established true facts for this project.*`;
  return markdown;
}