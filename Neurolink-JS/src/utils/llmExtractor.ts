import { mergeGraphData } from '../db/brainDb';
import { GraphNode, GraphEdge } from '../types/schema';

interface LLMResponsePayload {
  nodes: Omit<GraphNode, 'updatedAt'>[];
  edges: GraphEdge[];
}

export async function extractAndStoreGraph(
  chatText: string,
  apiKey: string
): Promise<{ success: boolean; addedNodes: number }> {
  const prompt = `
  You are a Knowledge Graph Extraction Engine. 
  Extract entities, concepts, decisions, goals, and hardware components from the chat snippet below.
  Format your response STRICTLY as valid JSON matching this schema:
  {
    "nodes": [
      { "id": "snake_case_id", "label": "Display Name", "type": "Entity" | "Concept" | "Decision" | "Goal" | "Hardware", "description": "short description" }
    ],
    "edges": [
      { "id": "source_target_rel", "source": "snake_case_id", "target": "snake_case_id", "relationship": "uses" }
    ]
  }

  Chat text:
  """${chatText}"""
  `;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      }),
    });

    const data = await response.json();
    const content: LLMResponsePayload = JSON.parse(data.choices[0].message.content);

    const fullNodes: GraphNode[] = content.nodes.map((n) => ({
      ...n,
      updatedAt: Date.now(),
    }));

    await mergeGraphData(fullNodes, content.edges);

    return { success: true, addedNodes: fullNodes.length };
  } catch (error) {
    console.error('Extraction error:', error);
    return { success: false, addedNodes: 0 };
  }
}