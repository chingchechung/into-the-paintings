export function percentile(values, fraction) {
  if (!values.length) return null;
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)];
}

export function summarizeIntervals(intervals) {
  const slowest = intervals.toSorted((a, b) => b - a).slice(0, Math.ceil(intervals.length * 0.01));
  const slowMean = slowest.reduce((sum, value) => sum + value, 0) / slowest.length;
  return {
    samples: intervals.length,
    medianMs: percentile(intervals, 0.5),
    p95Ms: percentile(intervals, 0.95),
    p99Ms: percentile(intervals, 0.99),
    lowOnePercentFps: slowMean > 0 ? 1000 / slowMean : null,
    over33msPercent: intervals.length ? 100 * intervals.filter((ms) => ms > 33.3).length / intervals.length : null,
  };
}

// Queries are sampled asynchronously. Never stall the frame to retrieve a time.
export function createGpuTimer(gl) {
  const extension = gl?.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!extension) return null;
  let pending = [];
  let active;
  const times = [];
  let disjoint = false;

  function poll() {
    if (gl.getParameter(extension.GPU_DISJOINT_EXT)) {
      disjoint = true;
      for (const query of pending) gl.deleteQuery(query);
      pending = [];
    }
    while (pending.length && gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE)) {
      const query = pending.shift();
      times.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(query);
    }
  }

  return {
    begin() {
      poll();
      if (disjoint || pending.length >= 8) return;
      active = gl.createQuery();
      if (active) gl.beginQuery(extension.TIME_ELAPSED_EXT, active);
    },
    end() {
      if (!active) return;
      gl.endQuery(extension.TIME_ELAPSED_EXT);
      pending.push(active);
      active = null;
    },
    finalize({ tails = false } = {}) {
      poll();
      for (const query of pending) gl.deleteQuery(query);
      const summary = { gpuMedianMs: disjoint ? null : percentile(times, 0.5), gpuSamples: disjoint ? 0 : times.length, gpuDisjoint: disjoint };
      if (tails) {
        summary.gpuP95Ms = disjoint ? null : percentile(times, .95);
        summary.gpuP99Ms = disjoint ? null : percentile(times, .99);
      }
      return summary;
    },
  };
}
