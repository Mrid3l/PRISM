import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Network,
  Search,
  Users,
  X,
} from "lucide-react";
import "./KnowledgeGraph.css";

type WorkspaceMode = "education" | "business";

type KnowledgeEvidence = {
  evidence?: string;
  page?: number | null;
  uncertainty?: string | null;
};

type KnowledgeAnalysis = {
  summary?: string;
  audience?: string[];
  deadlines?: Array<KnowledgeEvidence & {
    title: string;
    date: string | null;
    time?: string | null;
  }>;
  events?: Array<KnowledgeEvidence & {
    title: string;
    date: string | null;
    time?: string | null;
    location?: string | null;
  }>;
  tasks?: Array<KnowledgeEvidence & {
    title: string;
    detail: string;
    deadline?: string | null;
  }>;
  requirements?: Array<KnowledgeEvidence & {
    title: string;
    detail: string;
  }>;
  eligibility?: Array<KnowledgeEvidence & {
    group: string;
    detail: string;
  }>;
};

type KnowledgeNotice = {
  id: number;
  title: string;
  content: string;
  archived: boolean;
  analysis?: KnowledgeAnalysis;
  mode?: WorkspaceMode;
};

type KnowledgeTask = {
  id: number;
  title: string;
  detail: string;
  done: boolean;
  notice: string;
  noticeId?: number;
  mode?: WorkspaceMode;
};

type NodeKind =
  | "document"
  | "task"
  | "deadline"
  | "event"
  | "requirement"
  | "eligibility"
  | "audience";

type GraphNode = {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
  kind: NodeKind;
  x: number;
  y: number;
  noticeTitle?: string;
  evidence?: string;
  page?: number | null;
  status?: string;
};

type GraphEdge = {
  id: string;
  from: string;
  to: string;
};

type Props = {
  notices: KnowledgeNotice[];
  tasks: KnowledgeTask[];
  mode: WorkspaceMode;
};

const KIND_LABELS: Record<NodeKind, string> = {
  document: "Document",
  task: "Task",
  deadline: "Deadline",
  event: "Event",
  requirement: "Requirement",
  eligibility: "Eligibility",
  audience: "Audience",
};

const KIND_FILTERS: Array<{ label: string; value: "all" | NodeKind | "dates" }> = [
  { label: "All connections", value: "all" },
  { label: "Documents", value: "document" },
  { label: "Tasks", value: "task" },
  { label: "Dates & events", value: "dates" },
  { label: "Requirements", value: "requirement" },
];

const CHILD_POSITIONS = [
  { x: -174, y: -94 },
  { x: 174, y: -94 },
  { x: -174, y: 94 },
  { x: 174, y: 94 },
  { x: 0, y: -145 },
  { x: 0, y: 145 },
];

function truncate(value: string, limit = 25): string {
  const clean = value.trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1)}…` : clean;
}

function KnowledgeGraph({ notices, tasks, mode }: Props) {
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | NodeKind | "dates">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [zoom, setZoom] = useState(1);

  const dragStart = useRef({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    const target = event.target as SVGElement;

    if (
      target.closest(".prism-kg-node") ||
      (target !== event.currentTarget &&
        !target.classList.contains("prism-kg-grid-bg"))
    ) return;

    event.currentTarget.setPointerCapture(event.pointerId);

    dragStart.current = { x: event.clientX, y: event.clientY };
    panStart.current = pan;
    setIsGrabbing(true);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!isGrabbing) return;

    setPan({
      x: panStart.current.x + event.clientX - dragStart.current.x,
      y: panStart.current.y + event.clientY - dragStart.current.y,
    });
  };

  const handlePointerUp = () => {
    setIsGrabbing(false);
  };

  const handleZoom = (event: React.WheelEvent<SVGSVGElement>) => {
    event.preventDefault();

    setZoom((current) =>
      Math.min(2.5, Math.max(0.5, current - event.deltaY * 0.001))
    );
  };

  const resetGraphView = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  const graph = useMemo(() => {
    const activeNotices = notices.filter((notice) => !notice.archived);
    const columns = 2;
    const rowHeight = 340;
    const top = 180;
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    activeNotices.forEach((notice, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const documentX = column === 0 ? 280 : 820;
      const documentY = top + row * rowHeight;
      const documentId = `document-${notice.id}`;

      nodes.push({
        id: documentId,
        title: notice.title,
        subtitle: "SOURCE DOCUMENT",
        detail: notice.analysis?.summary || notice.content,
        kind: "document",
        x: documentX,
        y: documentY,
        noticeTitle: notice.title,
      });

      const analysis = notice.analysis;
      const related: Array<Omit<GraphNode, "x" | "y">> = [];

      (analysis?.deadlines || []).forEach((item, itemIndex) => {
        related.push({
          id: `deadline-${notice.id}-${itemIndex}`,
          title: item.title || "Untitled deadline",
          subtitle: item.date || "Date not specified",
          detail: [
            item.date ? `Date: ${item.date}` : "",
            item.time ? `Time: ${item.time}` : "",
            item.uncertainty || "",
          ].filter(Boolean).join("\n"),
          kind: "deadline",
          noticeTitle: notice.title,
          evidence: item.evidence,
          page: item.page,
        });
      });

      (analysis?.events || []).forEach((item, itemIndex) => {
        related.push({
          id: `event-${notice.id}-${itemIndex}`,
          title: item.title || "Untitled event",
          subtitle: item.date || "Date not specified",
          detail: [
            item.date ? `Date: ${item.date}` : "",
            item.time ? `Time: ${item.time}` : "",
            item.location ? `Location: ${item.location}` : "",
            item.uncertainty || "",
          ].filter(Boolean).join("\n"),
          kind: "event",
          noticeTitle: notice.title,
          evidence: item.evidence,
          page: item.page,
        });
      });

      (analysis?.requirements || []).forEach((item, itemIndex) => {
        related.push({
          id: `requirement-${notice.id}-${itemIndex}`,
          title: item.title || "Requirement",
          subtitle: "REQUIREMENT",
          detail: item.detail || item.title,
          kind: "requirement",
          noticeTitle: notice.title,
          evidence: item.evidence,
          page: item.page,
        });
      });

      (analysis?.eligibility || []).forEach((item, itemIndex) => {
        related.push({
          id: `eligibility-${notice.id}-${itemIndex}`,
          title: item.group || "Eligibility",
          subtitle: "ELIGIBILITY",
          detail: item.detail || item.group,
          kind: "eligibility",
          noticeTitle: notice.title,
          evidence: item.evidence,
          page: item.page,
        });
      });

      (analysis?.audience || []).forEach((item, itemIndex) => {
        related.push({
          id: `audience-${notice.id}-${itemIndex}`,
          title: item,
          subtitle: "AFFECTED GROUP",
          detail: `This document identifies ${item} as part of its intended audience.`,
          kind: "audience",
          noticeTitle: notice.title,
        });
      });

      const linkedTasks = tasks.filter((task) => {
        if (typeof task.noticeId === "number") return task.noticeId === notice.id;
        const titleMatches = activeNotices.filter((item) => item.title === task.notice);
        return titleMatches.length === 1 && titleMatches[0].id === notice.id;
      });

      linkedTasks.forEach((task) => {
        related.push({
          id: `task-${task.id}`,
          title: task.title,
          subtitle: task.done ? "COMPLETED" : "PENDING",
          detail: task.detail || "No additional task details.",
          kind: "task",
          noticeTitle: notice.title,
          status: task.done ? "Completed" : "Pending",
        });
      });

      related.slice(0, 6).forEach((item, itemIndex) => {
        const position = CHILD_POSITIONS[itemIndex];
        nodes.push({
          ...item,
          x: documentX + position.x,
          y: documentY + position.y,
        });
        edges.push({
          id: `${documentId}-${item.id}`,
          from: documentId,
          to: item.id,
        });
      });
    });

    const linkedTaskIds = new Set(
      activeNotices.flatMap((notice) =>
        tasks
          .filter((task) => {
            if (typeof task.noticeId === "number") return task.noticeId === notice.id;
            const titleMatches = activeNotices.filter((item) => item.title === task.notice);
            return titleMatches.length === 1 && titleMatches[0].id === notice.id;
          })
          .map((task) => task.id),
      ),
    );

    const unlinkedTasks = tasks.filter((task) => !linkedTaskIds.has(task.id));
    unlinkedTasks.forEach((task, index) => {
      const x = 190 + (index % 4) * 240;
      const y = top + Math.ceil(activeNotices.length / 2) * rowHeight + 40 + Math.floor(index / 4) * 110;
      nodes.push({
        id: `task-${task.id}`,
        title: task.title,
        subtitle: task.done ? "COMPLETED · UNLINKED" : "PENDING · UNLINKED",
        detail: task.detail || "No additional task details.",
        kind: "task",
        x,
        y,
        noticeTitle: task.notice || "No source document linked",
        status: task.done ? "Completed" : "Pending",
      });
    });

    const rows = Math.max(1, Math.ceil(activeNotices.length / 2));
    const height = Math.max(
      600,
      top + rows * rowHeight + (unlinkedTasks.length ? 180 + Math.ceil(unlinkedTasks.length / 4) * 110 : 80),
    );

    return { nodes, edges, width: 1100, height, documentCount: activeNotices.length };
  }, [notices, tasks]);

  const visibleNodes = useMemo(() => {
    const normalisedQuery = query.trim().toLowerCase();
    return graph.nodes.filter((node) => {
      const matchesKind =
        kindFilter === "all" ||
        node.kind === kindFilter ||
        (kindFilter === "dates" && (node.kind === "deadline" || node.kind === "event"));
      const matchesQuery =
        !normalisedQuery ||
        node.title.toLowerCase().includes(normalisedQuery) ||
        node.detail.toLowerCase().includes(normalisedQuery) ||
        (node.noticeTitle || "").toLowerCase().includes(normalisedQuery);
      return matchesKind && matchesQuery;
    });
  }, [graph.nodes, kindFilter, query]);

  const visibleIds = new Set(visibleNodes.map((node) => node.id));
  const visibleEdges = graph.edges.filter(
    (edge) => visibleIds.has(edge.from) && visibleIds.has(edge.to),
  );
  const selectedNode = graph.nodes.find((node) => node.id === selectedId) || null;

  const counts = useMemo(() => ({
    documents: graph.nodes.filter((node) => node.kind === "document").length,
    actions: graph.nodes.filter((node) => node.kind === "task").length,
    dates: graph.nodes.filter((node) => node.kind === "deadline" || node.kind === "event").length,
    insights: graph.nodes.filter((node) =>
      node.kind === "requirement" || node.kind === "eligibility" || node.kind === "audience",
    ).length,
  }), [graph.nodes]);

  const renderNode = (node: GraphNode) => {
    const selected = selectedId === node.id;
    const isDocument = node.kind === "document";
    const width = isDocument ? 190 : 158;
    const height = isDocument ? 66 : 58;
    return (
      <g
        key={node.id}
        className={`prism-kg-node kind-${node.kind} ${selected ? "is-selected" : ""}`}
        transform={`translate(${node.x - width / 2}, ${node.y - height / 2})`}
        role="button"
        tabIndex={0}
        aria-label={`${KIND_LABELS[node.kind]}: ${node.title}`}
        onClick={() => setSelectedId(node.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setSelectedId(node.id);
          }
        }}
      >
        <rect width={width} height={height} rx={isDocument ? 13 : 10} />
        <text className="prism-kg-node-kind" x="12" y="17">
          {node.subtitle.toUpperCase().slice(0, 24)}
        </text>
        <text className="prism-kg-node-title" x="12" y="37">
          {truncate(node.title, isDocument ? 23 : 19)}
        </text>
        {isDocument && (
          <text className="prism-kg-node-meta" x="12" y="53">
            DOCUMENT NODE
          </text>
        )}
      </g>
    );
  };

  return (
    <section className="prism-kg">
      <div className="prism-kg-intro">
        <div>
          <span className="nl-eyebrow">CONNECTED WORKSPACE INTELLIGENCE</span>
          <h2>Knowledge Graph</h2>
          <p>
            Explore how your {mode === "education" ? "notices" : "documents"} connect
            to tasks, dates and extracted information.
          </p>
        </div>
        <span className="prism-kg-intro-mark"><Network size={22} /></span>
      </div>

      <div className="prism-kg-stats">
        <div><span>DOCUMENTS</span><strong>{counts.documents}</strong></div>
        <div><span>ACTIONS</span><strong>{counts.actions}</strong></div>
        <div><span>DATES & EVENTS</span><strong>{counts.dates}</strong></div>
        <div><span>OTHER INSIGHTS</span><strong>{counts.insights}</strong></div>
      </div>

      <div className="prism-kg-toolbar">
        <label className="prism-kg-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a document, task or connection..."
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>
        <div className="prism-kg-filters" aria-label="Filter graph">
          {KIND_FILTERS.map((filter) => (
            <button
              type="button"
              key={filter.value}
              className={kindFilter === filter.value ? "active" : ""}
              onClick={() => setKindFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {graph.nodes.length === 0 ? (
        <div className="prism-kg-empty">
          <Network size={30} />
          <h3>Your graph is waiting for information.</h3>
          <p>
            Add and analyse documents, then save them to see their relationships
            with tasks, deadlines, events and requirements.
          </p>
        </div>
      ) : visibleNodes.length === 0 ? (
        <div className="prism-kg-empty compact">
          <Search size={25} />
          <h3>No matching connections.</h3>
          <p>Try another search or change the selected filter.</p>
        </div>
      ) : (
        <div className="prism-kg-layout">
          <div className="prism-kg-canvas-wrap">
            <div className="prism-kg-canvas-heading">
              <span><span className="prism-kg-live-dot" /> LIVE FROM SAVED WORKSPACE</span>
              <div>
                <small>{visibleNodes.length} visible nodes · {visibleEdges.length} connections</small>
              </div>
            </div>
            <div className="prism-kg-view-controls">
              <button type="button" onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}>
                +
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}>
                −
              </button>
              <button type="button" onClick={resetGraphView}>
                Reset view
              </button>
            </div>
            <div className={`prism-kg-canvas ${isGrabbing ? "is-grabbing" : "is-grab-ready"}`}>
              <svg
                viewBox={`0 0 ${graph.width} ${graph.height}`}
                role="img"
                aria-label="Interactive map of documents and their related workspace information"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleZoom}
                style={{
                  touchAction: "none",
                  cursor: isGrabbing ? "grabbing" : "grab",
                }}
              >
                <defs>
                  <pattern id="prism-kg-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="1" />
                  </pattern>
                </defs>
                <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
                  <rect
                    width={graph.width}
                    height={graph.height}
                    className="prism-kg-grid-bg"
                  />
                  {visibleEdges.map((edge) => {
                    const from = graph.nodes.find((node) => node.id === edge.from);
                    const to = graph.nodes.find((node) => node.id === edge.to);
                    if (!from || !to) return null;
                    return (
                      <line
                        key={edge.id}
                        className="prism-kg-edge"
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                      />
                    );
                  })}
                  {visibleNodes.map(renderNode)}
                </g>
              </svg>
            </div>
            <div className="prism-kg-legend">
              <span><i className="document" /> Documents</span>
              <span><i className="task" /> Tasks</span>
              <span><i className="date" /> Dates & events</span>
              <span><i className="insight" /> Other insights</span>
            </div>
            <p className="prism-kg-hint">Select any node to inspect its details and source.</p>
          </div>

          <aside className="prism-kg-details">
            {selectedNode ? (
              <>
                <div className="prism-kg-detail-top">
                  <span className={`prism-kg-detail-icon kind-${selectedNode.kind}`}>
                    {selectedNode.kind === "document" ? <FileText size={18} />
                      : selectedNode.kind === "task" ? <CheckCircle2 size={18} />
                      : selectedNode.kind === "deadline" ? <Clock3 size={18} />
                      : selectedNode.kind === "event" ? <CalendarDays size={18} />
                      : selectedNode.kind === "audience" || selectedNode.kind === "eligibility" ? <Users size={18} />
                      : <AlertCircle size={18} />}
                  </span>
                  <button type="button" onClick={() => setSelectedId(null)} aria-label="Close node details">
                    <X size={16} />
                  </button>
                </div>
                <span className="nl-eyebrow">{KIND_LABELS[selectedNode.kind].toUpperCase()}</span>
                <h3>{selectedNode.title}</h3>
                {selectedNode.status && (
                  <span className={`prism-kg-status ${selectedNode.status === "Completed" ? "complete" : ""}`}>
                    {selectedNode.status}
                  </span>
                )}
                <p className="prism-kg-detail-copy">{selectedNode.detail || "No additional details are available."}</p>
                {selectedNode.noticeTitle && (
                  <div className="prism-kg-source">
                    <span>SOURCE DOCUMENT</span>
                    <strong>{selectedNode.noticeTitle}</strong>
                  </div>
                )}
                {selectedNode.evidence && (
                  <div className="prism-kg-evidence">
                    <span>EXTRACTED EVIDENCE{selectedNode.page ? ` · PAGE ${selectedNode.page}` : ""}</span>
                    <p>“{selectedNode.evidence}”</p>
                  </div>
                )}
              </>
            ) : (
              <div className="prism-kg-detail-placeholder">
                <Network size={24} />
                <strong>Explore a connection.</strong>
                <p>Choose any node in the graph to inspect its information and where it came from.</p>
              </div>
            )}
          </aside>
        </div>
      )}

      <div className="prism-kg-footnote">
        <AlertCircle size={14} />
        Connections are generated from information already saved in this workspace. The graph does not invent relationships or modify your documents.
      </div>
    </section>
  );
}

export default KnowledgeGraph;
