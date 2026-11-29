import type { MissionId } from '../missions/engine';
export type Destination = { kind: 'node'; id: string } | { kind: 'mission'; id: MissionId } | {kind:'vault'};
export interface Choice { id: string; label: string; destination: Destination }
export interface Contact { id:string; name:string; alias:string; status:string; initials:string }
export interface ConversationNode { contact?:Contact; messages: readonly string[]; choices: readonly Choice[] }
export type ConversationGraph = Readonly<Record<string, ConversationNode>>;
export interface Message { id: string; sender: 'contact' | 'player'; text: string }
export interface Conversation {
  nodeId: string;
  revealed: number;
  transcript: readonly Message[];
}
export function startConversation(nodeId: string): Conversation {
  return { nodeId, revealed: 0, transcript: [] };
}
export function revealMessage(graph: ConversationGraph, state: Conversation, nodeId: string, index: number): Conversation {
  const node = graph[state.nodeId];
  if (nodeId !== state.nodeId || index !== state.revealed || !node || index >= node.messages.length) return state;
  return { ...state, revealed: index + 1, transcript: [...state.transcript, {
    id: String(state.transcript.length), sender: 'contact', text: node.messages[index],
  }] };
}
export function getChoices(graph: ConversationGraph, state: Conversation): readonly Choice[] {
  const node = graph[state.nodeId];
  return node && state.revealed === node.messages.length ? node.choices : [];
}
export function chooseReply(graph: ConversationGraph, state: Conversation, nodeId: string, choiceId: string) {
  if (nodeId !== state.nodeId) return null;
  const choice = getChoices(graph, state).find(item => item.id === choiceId);
  if (!choice) return null;
  const next = choice.destination;
  if (next.kind === 'node' && !Object.hasOwn(graph, next.id)) return null;
  const transcript: readonly Message[] = [...state.transcript, { id: String(state.transcript.length), sender: 'player', text: choice.label }];
  return { destination: next, conversation: next.kind === 'node' ? {nodeId: next.id, revealed: 0, transcript} : {...state, transcript} };
}
