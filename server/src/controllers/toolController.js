import { tools } from '../tools/index.js';
import { envelopeSchema, describeZodError } from '../schemas/envelope.js';
import { authenticate } from '../auth/authenticate.js';
import { ToolError, ok } from '../helpers/response.js';

// POST /tools/:name  ->  runs one tool.
// Steps: find the tool, check the request shape, check the caller, check the args, run it.
export function runTool(req, res) {
  const toolName = req.params.name;

  // 1. Does this tool exist? (hasOwn stops names like "constructor" from slipping through)
  if (!Object.hasOwn(tools, toolName)) {
    throw new ToolError('not_found', `There is no tool called "${toolName}". Use GET /tools to see the list.`);
  }
  const tool = tools[toolName];

  // 2. Is the request body shaped correctly?
  const envelope = envelopeSchema.safeParse(req.body ?? {});
  if (!envelope.success) {
    throw new ToolError('invalid_request', describeZodError(envelope.error));
  }

  // 3. Is the caller a real person with the right role?
  const caller = authenticate(envelope.data.caller_id, envelope.data.role);

  // 4. Are the tool's own arguments valid? (unknown arguments are rejected)
  const args = tool.schema.safeParse(envelope.data.args);
  if (!args.success) {
    throw new ToolError('invalid_request', describeZodError(args.error));
  }

  // 5. Run the tool
  const data = tool.handler(caller, args.data);
  res.json(ok(data));
}
