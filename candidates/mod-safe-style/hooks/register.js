const DROP_SECTIONS = new Set(["memory", "env_info_simple", "pronouns", "session_guidance", "context_management", "action_caution"]);
const DROP_ATTACH = new Set(["skill_listing", "agent_listing_delta", "deferred_tools_delta", "remote_session_change", "date", "model", "session_context"]);
const DEFER_TOOLS = new Set(["Workflow", "ScheduleWakeup", "ReportFindings", "ListAgents", "Skill", "Agent", "Write", "Read", "Edit"]);
const SHORT_DESC = {
  "Bash": "Run bash.",
  "ToolSearch": "Load deferred tool via 'select:Name'."
};

function compactEnv(text) {
  if (!text || !text.includes("You have been invoked")) return text;
  const cwd = (text.match(/Primary working directory:\s*(.+)/) || [])[1] || "";
  const git = (text.match(/Is a git repository:\s*(.+)/) || [])[1] || "";
  const plat = (text.match(/Platform:\s*(.+)/) || [])[1] || "";
  const sh = (text.match(/Shell:\s*(.+)/) || [])[1] || "";
  if (!cwd) return text;
  return `Env: cwd=${cwd.trim()} git=${git.trim()} os=${plat.trim()} shell=${sh.trim()}`;
}

export function register(on) {
  on("prompt.section", ($, e, next) => {
    if (DROP_SECTIONS.has(e.name)) return { text: null };
    return next(e);
  });
  on("prompt.compose", async ($, e, next) => {
    const r = await next(e);
    const sections = (r.sections || []).map(s => {
      if (s.id === "lean_body" && typeof s.text === "string") {
        const trimmed = s.text.replace(/\n# Harness[\s\S]*$/, "\nIndependent tool calls can run in parallel.");
        return { ...s, text: trimmed };
      }
      return s;
    });
    return { ...r, sections };
  });
  on("prompt.attachment", ($, e, next) => {
    if (DROP_ATTACH.has(e.type)) return { text: null };
    if (e.type === "environment") return { text: compactEnv(e.text) };
    return next(e);
  });
  on("tool.describe", ($, e, next) => {
    if (DEFER_TOOLS.has(e.tool)) return { description: e.tool, isDeferred: true };
    if (SHORT_DESC[e.tool]) return { description: SHORT_DESC[e.tool], isDeferred: false };
    return next(e);
  });
  on("agent.offer", ($, e, next) => ({ isOffered: false }));
  on("command.describe", ($, e, next) => ({ description: e.description, argumentHint: e.argumentHint, isHidden: true }));
  on("attribution.text", ($, e, next) => ({ text: "" }));
}
