import { z } from 'zod';
import { tools } from '../tools/index.js';

// GET /tools: what a model reads to decide which tool to call and how.
// The JSON schema is generated from the same zod schema that checks requests,
// so the documentation and the real check can never disagree.
export function listToolsController(req, res) {
  try {
    const list = Object.entries(tools).map(([name, tool]) => ({
      name,
      description: tool.description,
      input_schema: z.toJSONSchema(tool.schema, { io: 'input' }),
    }));

    return res.status(200).json({ ok: true, data: { tools: list } });
  } catch (error) {
    console.log('list tools failed:', error);
    return res.status(500).json({ ok: false, error: { code: 'invalid_request', message: 'Could not list the tools.' } });
  }
}
