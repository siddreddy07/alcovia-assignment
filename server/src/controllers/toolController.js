import { tools } from '../tools/index.js';
import { envelopeSchema, describeZodError } from '../schemas/envelope.js';
import { authenticate } from '../auth/authenticate.js';
import { ToolError, ok, fail, STATUS_FOR_CODE } from '../helpers/response.js';

// POST /tools/:name  ->  runs one tool.
// Steps: find the tool, check the request shape, check the caller, check the args, run it.
export function runTool(req, res) {
  try {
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

    // 5. Run the tool (the service)
    const data = tool.handler(caller, args.data);
    return res.status(200).json(ok(data));
  } catch (error) {
    // Something we refused on purpose: send its code and matching status
    if (error instanceof ToolError) {
      console.log(`${req.params.name} refused: ${error.code} - ${error.message}`);
      return res.status(STATUS_FOR_CODE[error.code]).json(fail(error.code, error.message));
    }

    // Anything else is a bug on our side
    console.log(`${req.params.name} failed:`, error);
    return res.status(500).json(fail('invalid_request', 'Something went wrong on the server.'));
  }
}
