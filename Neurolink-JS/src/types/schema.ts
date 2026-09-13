import { z } from 'zod';

export const NodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum(['Entity', 'Concept', 'Decision', 'Goal', 'CodeSnippet', 'Hardware']),
  description: z.string().optional(),
  updatedAt: z.number().default(() => Date.now()),
});

export const EdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  relationship: z.string(),
});

export const GraphPayloadSchema = z.object({
  version: z.literal(1),
  nodes: z.array(NodeSchema),
  edges: z.array(EdgeSchema),
});

export type GraphNode = z.infer<typeof NodeSchema>;
export type GraphEdge = z.infer<typeof EdgeSchema>;
export type GraphPayload = z.infer<typeof GraphPayloadSchema>;