import { useCallback, useRef, useState } from 'react';

export function useHistory<N, E>(
  setNodes: React.Dispatch<React.SetStateAction<N[]>>,
  setEdges: React.Dispatch<React.SetStateAction<E[]>>
) {
  const past = useRef<{ nodes: N[]; edges: E[] }[]>([]);
  const future = useRef<{ nodes: N[]; edges: E[] }[]>([]);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const takeSnapshot = useCallback((currentNodes: N[], currentEdges: E[]) => {
    // Deep clone to prevent mutating historical states if they contain nested objects
    past.current.push(JSON.parse(JSON.stringify({ nodes: currentNodes, edges: currentEdges })));
    future.current = [];

    console.log(past)
    console.log(future)
    setCanUndo(true);
    setCanRedo(false);
  }, []);

  const clearHistory = useCallback(() => {
    past.current = [];
    future.current = [];
    setCanUndo(false);
    setCanRedo(false);
  }, []);

  const undo = useCallback(
    (currentNodes: N[], currentEdges: E[]) => {
      if (past.current.length === 0) return;

      const previous = past.current.pop()!;
      future.current.push(JSON.parse(JSON.stringify({ nodes: currentNodes, edges: currentEdges })));

      setNodes(previous.nodes);
      setEdges(previous.edges);

      setCanUndo(past.current.length > 0);
      setCanRedo(true);
    },
    [setNodes, setEdges]
  );

  const redo = useCallback(
    (currentNodes: N[], currentEdges: E[]) => {
      if (future.current.length === 0) return;

      const next = future.current.pop()!;
      past.current.push(JSON.parse(JSON.stringify({ nodes: currentNodes, edges: currentEdges })));

      setNodes(next.nodes);
      setEdges(next.edges);

      setCanUndo(true);
      setCanRedo(future.current.length > 0);
    },
    [setNodes, setEdges]
  );

  return { takeSnapshot, undo, redo, clearHistory, canUndo, canRedo };
}
