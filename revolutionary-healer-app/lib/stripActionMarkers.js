// Dec 12 2026: the member chatbot once showed a raw [[UPDATE_SHIFT: {...}]] block
// (empty shiftId) in a reply, and it was saved to chat history. The old clean-up
// only removed markers that were the very last thing in the reply, so a marker
// followed by more text, wrapped in a code fence, or cut off stayed visible.
// This removes any internal action block, wherever it sits, from text a member sees.
export const MARKER_STRIPPED_FALLBACK = "I'm here with you. Tell me a little more about what's coming up for you.";

const NAMES = "SAVE_SHIFT|UPDATE_SHIFT|DISTORTIONS|TOPIC|OPEN_ACTIVATION|FINAL_IDENTITY|SUB_ACTIVATION|ACTIVATION_PICK";
const ANY_MARKER = /\[\[\s*[A-Z][A-Z0-9_]{2,}\s*:/;

export function stripActionMarkers(text) {
  let s = String(text == null ? "" : text);
  if (!ANY_MARKER.test(s) && !new RegExp("\\b(?:" + NAMES + ")\\s*:\\s*\\{").test(s)) return s;
  // code fences that hold a marker
  s = s.replace(/```[a-zA-Z]*[^\S\n]*\n?[\s\S]*?```/g, (b) => (ANY_MARKER.test(b) || new RegExp("\\b(?:" + NAMES + ")\\s*:").test(b) ? "" : b));
  // complete [[NAME: ... ]] anywhere
  s = s.replace(/\n?[ \t]*\[\[\s*[A-Z][A-Z0-9_]{2,}\s*:[\s\S]*?\]\]?/g, (m) => (/\]\]$/.test(m) ? "" : m));
  // unclosed / cut-off marker: drop from the "[[" to the end
  s = s.replace(/\n?[ \t]*\[\[\s*[A-Z][A-Z0-9_]{2,}\s*:[\s\S]*$/, "");
  // bare NAME: {json} without brackets
  s = s.replace(new RegExp("\\n?[ \\t]*(?:" + NAMES + ")\\s*:\\s*\\{[\\s\\S]*?\\}(?:\\s*\\]\\])?", "g"), "");
  s = s.replace(/```[a-zA-Z]*\s*```/g, "");
  return s.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

// Same, but if an assistant reply ends up empty after stripping, use a short natural line.
export function cleanAssistantReply(text) {
  const raw = String(text == null ? "" : text);
  const cleaned = stripActionMarkers(raw);
  if (!cleaned.trim() && cleaned !== raw.trim() && raw.trim()) return MARKER_STRIPPED_FALLBACK;
  return cleaned;
}
