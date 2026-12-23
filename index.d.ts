export type Issue =
  | { kind: 'markup'; expected: string[]; actual: string[] }
  | { kind: 'token' | 'code' | 'literal' | 'link'; missing: string[]; added: string[] }
export function checkTranslation(source: string, target: string): {ok: boolean; issues: Issue[]}
