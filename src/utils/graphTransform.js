/**
 * Transform CineGraph API graph payload into force-graph { nodes, links }.
 *
 * Expected API shape (GET /api/movies/:id/graph):
 * {
 *   movie,
 *   actors: [{ id, name, character, rel }],
 *   directors: [{ id, name, rel }],
 *   genres: [{ id, name, rel }],
 *   similar: [{ id, title, score, rel }],
 *   sharedCastMovies: [{ id, title, viaActors, rel }]  // multi-hop bridges
 * }
 *
 * Edge directions (match CognoDB model):
 *   Actor  -[:ACTED_IN]-> Movie
 *   Director -[:DIRECTED]-> Movie
 *   Movie -[:IN_GENRE]-> Genre
 *   Movie -[:SIMILAR_TO]-> Movie
 *   Movie -[:SHARED_CAST]-> Movie   (derived 2-hop, for exploration)
 */

const TYPE_COLORS = {
  Movie: '#e8c47c',
  Actor: '#7dd3fc',
  Director: '#c4b5fd',
  Genre: '#86efac',
};

/**
 * @param {object|null} graphPayload
 * @returns {{ nodes: object[], links: object[], legend: object[] }}
 */
export function buildForceGraphData(graphPayload) {
  if (!graphPayload?.movie?.id) {
    return { nodes: [], links: [], legend: buildLegend() };
  }

  const nodesById = new Map();
  const links = [];
  const linkKeys = new Set();

  const center = graphPayload.movie;

  addNode(nodesById, {
    id: center.id,
    label: center.title || center.id,
    type: 'Movie',
    isCenter: true,
    meta: {
      year: center.year,
      rating: center.rating,
      posterUrl: center.posterUrl,
    },
  });

  // Actor -[:ACTED_IN]-> Movie
  for (const actor of graphPayload.actors || []) {
    if (!actor?.id) continue;
    addNode(nodesById, {
      id: actor.id,
      label: actor.name || actor.id,
      type: 'Actor',
      meta: { character: actor.character, profileUrl: actor.profileUrl },
    });
    addLink(links, linkKeys, {
      source: actor.id,
      target: center.id,
      type: 'ACTED_IN',
      label: actor.character
        ? `ACTED_IN (${actor.character})`
        : 'ACTED_IN',
    });
  }

  // Director -[:DIRECTED]-> Movie
  for (const director of graphPayload.directors || []) {
    if (!director?.id) continue;
    addNode(nodesById, {
      id: director.id,
      label: director.name || director.id,
      type: 'Director',
      meta: { profileUrl: director.profileUrl },
    });
    addLink(links, linkKeys, {
      source: director.id,
      target: center.id,
      type: 'DIRECTED',
      label: 'DIRECTED',
    });
  }

  // Movie -[:IN_GENRE]-> Genre
  for (const genre of graphPayload.genres || []) {
    if (!genre?.id) continue;
    addNode(nodesById, {
      id: genre.id,
      label: genre.name || genre.id,
      type: 'Genre',
      meta: {},
    });
    addLink(links, linkKeys, {
      source: center.id,
      target: genre.id,
      type: 'IN_GENRE',
      label: 'IN_GENRE',
    });
  }

  // Movie -[:SIMILAR_TO]-> Movie
  for (const similar of graphPayload.similar || []) {
    if (!similar?.id || similar.id === center.id) continue;
    addNode(nodesById, {
      id: similar.id,
      label: similar.title || similar.id,
      type: 'Movie',
      meta: {
        year: similar.year,
        rating: similar.rating,
        score: similar.score,
        posterUrl: similar.posterUrl,
      },
    });
    addLink(links, linkKeys, {
      source: center.id,
      target: similar.id,
      type: 'SIMILAR_TO',
      label:
        similar.score != null
          ? `SIMILAR_TO (${similar.score})`
          : 'SIMILAR_TO',
    });
  }

  // Multi-hop exploration: shared cast bridges (Movie ← Actor → Movie)
  for (const other of graphPayload.sharedCastMovies || []) {
    if (!other?.id || other.id === center.id) continue;
    addNode(nodesById, {
      id: other.id,
      label: other.title || other.id,
      type: 'Movie',
      meta: {
        year: other.year,
        rating: other.rating,
        viaActors: other.viaActors,
        posterUrl: other.posterUrl,
        multiHop: true,
      },
    });
    const via =
      Array.isArray(other.viaActors) && other.viaActors.length
        ? other.viaActors.slice(0, 2).join(', ')
        : null;
    addLink(links, linkKeys, {
      source: center.id,
      target: other.id,
      type: 'SHARED_CAST',
      label: via ? `SHARED_CAST via ${via}` : 'SHARED_CAST',
      multiHop: true,
    });
  }

  const nodes = [...nodesById.values()].map((node) => ({
    ...node,
    color: TYPE_COLORS[node.type] || '#b4bac8',
    val: node.isCenter ? 14 : node.type === 'Movie' ? 8 : 6,
  }));

  return {
    nodes,
    links,
    legend: buildLegend(),
  };
}

function addNode(map, node) {
  if (map.has(node.id)) {
    // Prefer center / richer meta if we see the node again
    const existing = map.get(node.id);
    map.set(node.id, {
      ...existing,
      ...node,
      isCenter: existing.isCenter || node.isCenter,
      meta: { ...existing.meta, ...node.meta },
    });
    return;
  }
  map.set(node.id, node);
}

function addLink(links, linkKeys, link) {
  const key = `${link.source}|${link.type}|${link.target}`;
  if (linkKeys.has(key)) return;
  linkKeys.add(key);
  links.push(link);
}

function buildLegend() {
  return [
    { type: 'Movie', color: TYPE_COLORS.Movie, description: 'Film title' },
    { type: 'Actor', color: TYPE_COLORS.Actor, description: 'ACTED_IN → movie' },
    {
      type: 'Director',
      color: TYPE_COLORS.Director,
      description: 'DIRECTED → movie',
    },
    {
      type: 'Genre',
      color: TYPE_COLORS.Genre,
      description: 'movie → IN_GENRE',
    },
  ];
}

export { TYPE_COLORS };
