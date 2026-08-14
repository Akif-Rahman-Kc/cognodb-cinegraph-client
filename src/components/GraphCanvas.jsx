import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { buildForceGraphData } from '../utils/graphTransform.js';

/**
 * Interactive force-directed graph of a movie neighborhood.
 *
 * Library: react-force-graph-2d
 * - Purpose-built for relationship networks
 * - Simple { nodes, links } model (maps cleanly from CognoDB)
 * - Pan / zoom / hover / click with little custom code
 * - Canvas renderer is enough for interview-scale graphs
 */
export default function GraphCanvas({
  graphPayload,
  height = 480,
  onNodeNavigate,
}) {
  const containerRef = useRef(null);
  const fgRef = useRef(null);
  const [width, setWidth] = useState(640);
  const [hoverNode, setHoverNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  const { nodes, links, legend } = useMemo(
    () => buildForceGraphData(graphPayload),
    [graphPayload],
  );

  const graphData = useMemo(() => ({ nodes, links }), [nodes, links]);

  // Responsive width from container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const measure = () => {
      const next = Math.floor(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };

    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-heat + fit when data changes
  useEffect(() => {
    if (!fgRef.current || nodes.length === 0) return undefined;
    const t = setTimeout(() => {
      try {
        fgRef.current.zoomToFit(400, 48);
      } catch {
        // ignore fit errors during unmount
      }
    }, 350);
    return () => clearTimeout(t);
  }, [nodes, links, width, height]);

  const paintNode = useCallback((node, ctx, globalScale) => {
    const size = (node.val || 6) * 0.9;
    const label = node.label || node.id;
    const fontSize = Math.max(10 / globalScale, 2.8);

    // Glow for center movie
    if (node.isCenter) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, size + 4, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(232, 196, 124, 0.18)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
    ctx.fillStyle = node.color || '#b4bac8';
    ctx.fill();

    // Outline
    ctx.lineWidth = (node.isCenter ? 2 : 1) / globalScale;
    ctx.strokeStyle = node.isCenter ? '#fff7e6' : 'rgba(7, 8, 12, 0.85)';
    ctx.stroke();

    // Label
    ctx.font = `${node.isCenter ? 600 : 500} ${fontSize}px DM Sans, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#eceef3';
    const maxChars = node.isCenter ? 28 : 18;
    const text =
      label.length > maxChars ? `${label.slice(0, maxChars - 1)}…` : label;
    ctx.fillText(text, node.x, node.y + size + 2);
  }, []);

  const paintLink = useCallback((link, ctx, globalScale) => {
    const start = link.source;
    const end = link.target;
    if (typeof start !== 'object' || typeof end !== 'object') return;

    const isMulti = link.type === 'SHARED_CAST' || link.multiHop;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = isMulti
      ? 'rgba(232, 196, 124, 0.45)'
      : 'rgba(139, 147, 167, 0.55)';
    ctx.lineWidth = (isMulti ? 1.4 : 1) / globalScale;
    if (isMulti) ctx.setLineDash([4 / globalScale, 3 / globalScale]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Mid-edge relationship label (only when zoomed in enough)
    if (globalScale < 0.85) return;
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    const fontSize = Math.max(9 / globalScale, 2.2);
    const label = link.type || link.label || '';
    ctx.font = `500 ${fontSize}px DM Sans, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const padding = 2.5;
    const metrics = ctx.measureText(label);
    const w = metrics.width + padding * 2;
    const h = fontSize + padding;
    ctx.fillStyle = 'rgba(12, 14, 20, 0.82)';
    ctx.fillRect(midX - w / 2, midY - h / 2, w, h);
    ctx.fillStyle = isMulti ? '#e8c47c' : '#b4bac8';
    ctx.fillText(label, midX, midY);
  }, []);

  const handleNodeClick = useCallback(
    (node) => {
      if (!node) return;
      setSelectedNode(node);
      // Re-center exploration on another movie (multi-hop walk)
      if (node.type === 'Movie' && !node.isCenter && onNodeNavigate) {
        onNodeNavigate(node.id);
      }
    },
    [onNodeNavigate],
  );

  if (!nodes.length) {
    return null;
  }

  const detail = selectedNode || hoverNode;

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-cinema-900"
        style={{ height }}
      >
        <ForceGraph2D
          ref={fgRef}
          width={width}
          height={height}
          graphData={graphData}
          backgroundColor="#0c0e14"
          nodeId="id"
          linkSource="source"
          linkTarget="target"
          nodeCanvasObject={paintNode}
          nodePointerAreaPaint={(node, color, ctx) => {
            const size = (node.val || 6) + 2;
            ctx.beginPath();
            ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
          }}
          linkCanvasObject={paintLink}
          linkDirectionalArrowLength={4}
          linkDirectionalArrowRelPos={0.9}
          linkCurvature={0.05}
          cooldownTicks={80}
          onNodeHover={(node) => setHoverNode(node || null)}
          onNodeClick={handleNodeClick}
          onBackgroundClick={() => setSelectedNode(null)}
          enableNodeDrag
          enableZoomInteraction
          enablePanInteraction
        />

        {/* Interaction hint */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-white/10 bg-cinema-950/80 px-2.5 py-1.5 text-[11px] text-cinema-300 backdrop-blur">
          Drag nodes · scroll zoom · click movie to re-center
        </div>
      </div>

      {/* Legend + selection detail */}
      <div className="grid gap-3 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-wrap gap-3">
          {legend.map((item) => (
            <div
              key={item.type}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-cinema-850 px-3 py-1.5 text-xs text-cinema-300"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden
              />
              <span className="font-medium text-cinema-100">{item.type}</span>
              <span className="hidden sm:inline text-cinema-400">
                {item.description}
              </span>
            </div>
          ))}
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold-soft px-3 py-1.5 text-xs text-gold">
            dashed = SHARED_CAST (2-hop)
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-cinema-850/80 px-3 py-2 text-xs text-cinema-300 min-h-[3rem]">
          {detail ? (
            <div className="space-y-1">
              <p className="font-semibold text-cinema-100">
                <span className="text-gold">{detail.type}</span>
                {detail.isCenter ? ' · center' : ''}
                {' · '}
                {detail.label}
              </p>
              <p className="text-cinema-400">
                id: <code className="text-cinema-300">{detail.id}</code>
                {detail.meta?.character
                  ? ` · character: ${detail.meta.character}`
                  : ''}
                {detail.meta?.score != null
                  ? ` · similarity: ${detail.meta.score}`
                  : ''}
                {detail.meta?.viaActors?.length
                  ? ` · via ${detail.meta.viaActors.join(', ')}`
                  : ''}
                {detail.meta?.year != null ? ` · ${detail.meta.year}` : ''}
              </p>
              {detail.type === 'Movie' && !detail.isCenter ? (
                <p className="text-gold/90">
                  Click again / selected — navigation re-centers exploration on
                  this movie.
                </p>
              ) : null}
            </div>
          ) : (
            <p>
              Hover a node for details. Relationship types are labeled on edges
              when zoomed in.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
