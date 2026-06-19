import { useCallback, useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MarkerType,
  ReactFlowProvider,
  addEdge as addFlowEdge,
  applyEdgeChanges,
  applyNodeChanges,
  useReactFlow,
} from "reactflow";
import { useGraphStore } from "../../store/graphStore";
import { useGraph } from "../../hooks/useGraph";
import { CustomNode } from "./CustomNode";
import { MiniMapPanel } from "./MiniMapPanel";
import { AddNodeModal } from "../panels/AddNodeModal";

const nodeTypes = { custom: CustomNode };

function toFlowNode(node) {
  return {
    id: node.id,
    type: "custom",
    position: node.position || { x: node.positionX || 0, y: node.positionY || 0 },
    data: node,
  };
}

function toFlowEdge(edge) {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    markerEnd: { type: MarkerType.ArrowClosed, color: "#a3a3a3" },
    style: { stroke: "#737373" },
    labelStyle: { fill: "#d4d4d4", fontSize: 11 },
    labelBgStyle: { fill: "#1a1a1a", fillOpacity: 0.9 },
  };
}

function GraphCanvasInner() {
  const { screenToFlowPosition } = useReactFlow();
  const [newNodePosition, setNewNodePosition] = useState(null);
  const { nodes, edges, setNodes, setEdges, selectNode } = useGraphStore();
  const { saveNode, connectNodes, deleteEdge } = useGraph();

  const flowNodes = useMemo(() => nodes.map(toFlowNode), [nodes]);
  const flowEdges = useMemo(() => edges.map(toFlowEdge), [edges]);

  const onNodesChange = useCallback(
    (changes) => {
      const nextFlowNodes = applyNodeChanges(changes, flowNodes);
      setNodes(
        nodes.map((node) => {
          const flowNode = nextFlowNodes.find((item) => item.id === node.id);
          return flowNode ? { ...node, position: flowNode.position } : node;
        }),
      );
    },
    [flowNodes, nodes, setNodes],
  );

  const onEdgesChange = useCallback(
    (changes) => {
      const nextEdges = applyEdgeChanges(changes, flowEdges);
      setEdges(
        nextEdges.map((edge) => ({
          id: edge.id,
          projectId: edges.find((item) => item.id === edge.id)?.projectId,
          source: edge.source,
          target: edge.target,
          label: edge.label || "",
        })),
      );
    },
    [edges, flowEdges, setEdges],
  );

  const onConnect = useCallback(
    async (connection) => {
      addFlowEdge(connection, flowEdges);
      await connectNodes(connection);
    },
    [connectNodes, flowEdges],
  );

  return (
    <div className="h-[calc(100vh-64px)] w-full bg-background">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        fitView
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => selectNode(node.id)}
        onNodeDragStop={(_, node) => saveNode(node.id, { position: node.position })}
        onEdgeDoubleClick={(_, edge) => deleteEdge(edge.id)}
        onPaneDoubleClick={(event) => {
          setNewNodePosition(screenToFlowPosition({ x: event.clientX, y: event.clientY }));
        }}
      >
        <Background color="#2a2a2a" gap={24} />
        <Controls position="bottom-left" />
        <MiniMapPanel />
      </ReactFlow>
      <AddNodeModal
        open={Boolean(newNodePosition)}
        position={newNodePosition || { x: 120, y: 120 }}
        onClose={() => setNewNodePosition(null)}
      />
    </div>
  );
}

export function GraphCanvas() {
  return (
    <ReactFlowProvider>
      <GraphCanvasInner />
    </ReactFlowProvider>
  );
}
