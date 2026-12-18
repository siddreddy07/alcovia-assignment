import { tools } from '../tools/index.js';
import { envelopeSchema, describeZodError } from '../schemas/envelope.js';
import { authenticate } from '../auth/authenticate.js';

// POST /tools/:name  ->  runs one tool.
// Steps: find the tool, check the request shape, check the caller, check the args, run it.
export function runTool(req, res) {
  try {
    const toolName = req.params.name;

    // 1. Does this tool exist? (hasOwn stops names like "constructor" from slipping through)
    if (!Object.hasOwn(tools, toolName)) {
      throw {
        status: 404,
        code: 'not_found',
        message: `There is no tool called "${toolName}". Use GET /tools to see the list.`,
      };
    }
    const tool = tools[toolName];

    // 2. Is the request body shaped correctly?
    const envelope = envelopeSchema.safeParse(req.body ?? {});
    if (!envelope.success) {
      throw { status: 400, code: 'invalid_request', message: describeZodError(envelope.error) };
    }

    // 3. Is the caller a real person with the right role?
    const caller = authenticate(envelope.data.caller_id, envelope.data.role);

    // 4. Are the tool's own arguments valid? (unknown arguments are rejected)
    const args = tool.schema.safeParse(envelope.data.args);
    if (!args.success) {
      throw { status: 400, code: 'invalid_request', message: describeZodError(args.error) };
    }

    // 5. Run the tool (the service)
    const data = tool.handler(caller, args.data);
    return res.status(200).json({ ok: true, data });
  } catch (error) {
    // Our own refusals have a status (403, 404, ...). Anything without one is a bug.
    const status = error.status || 500;
    const code = error.status ? error.code : 'invalid_request';
    const message = error.status ? error.message : 'Something went wrong on the server.';

    // One short line for a refusal, the full error for a bug
    console.log(`${req.params.name} failed:`, error.status ? error.message : error);
    return res.status(status).json({ ok: false, error: { code, message } });
  }
}
