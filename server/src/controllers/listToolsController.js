import { z } from 'zod';
import { tools } from '../tools/index.js';
import { ok } from '../helpers/response.js';

// GET /tools: what a model reads to decide which tool to call and how.
// The JSON schema is generated from the same zod schema that checks requests,
// so the documentation and the real check can never disagree.
export function listToolsController(req, res) {
  const list = Object.entries(tools).map(([name, tool]) => ({
    name,
    description: tool.description,
    input_schema: z.toJSONSchema(tool.schema, { io: 'input' }),
  }));

  res.json(ok({ tools: list }));
}
