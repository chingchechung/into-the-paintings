# Sky rendering comparison

## Canonical view

![A, B and C in the same provisional Original Painting View](evidence/phase-1/canonical-comparison.webp)

The captures use the same 1250 × 1000 camera, terrain, lights and frozen time of eight seconds. C also matches A at time zero. The motion proof shows what the shader adds. Full frames are available for [A](evidence/phase-1/canonical-a.jpg), [B](evidence/phase-1/canonical-b.jpg) and [C](evidence/phase-1/canonical-c.jpg). [MoMA artwork reference](https://www.moma.org/collection/works/79802)

| Variant | Method | Observed visual trade-off |
| --- | --- | --- |
| A · Authored texture | Original 4096 × 2048 equirectangular WebP. An editable composition lays contours, bristled strokes, irregular stars and concentric halos over a seeded spherical background and zenith. The browser samples the baked texture once per fragment. | Coherent large curved strokes and the strongest painterly layering. The brush palette is cool and subdued. The away-facing sky is intentionally quieter. The crescent interior and low-contrast strokes merit instructor review. Static at every clock value. |
| B · Procedural shader | Directions enter a gnomonic chart for the canonical swirls, wind ribbon and fixed celestial anchors. Seeded dab fields bend along vortex and band directions. Periodic azimuth fields and two planar pole charts extend the look through the back and both caps. Motion shifts selected local brush phases and halo shading. | The crescent edge and star cores are distinct, with little transfer overhead. More uniform dash spacing and thinner layers make the large area read as a shader study. Turning and looking straight up expose peripheral repetition more clearly. |
| C · Hybrid | Reuses A. A directional wind band and secondary eddy modulate tiny tangent displacements and a small brightness change. The motion masks protect the moon and bright Venus core, taper outside the opening sector, and keep the same scene directions. TSL expresses the same operation for the bounded comparison. | Maintains A's brushwork and positions while a localized band moves slowly. Motion can be hard to notice in a still or small window. Test the strength from a street and in fullscreen. A remains available as the exact static baseline. |

![Hillside path, street, church side, outskirts, rear and zenith compared](evidence/phase-1/viewpoint-comparison.webp)

![B and C at matched animation times](evidence/phase-1/motion-comparison.webp)

## Shared architecture and framing

- One `SphereGeometry` with its center updated to match camera translation and no inherited camera rotation. The camera samples world rays via the sphere's local direction. Opaque world geometry draws over the sky with normal depth handling. The sky does not write depth or receive ground lighting or fog. The proxy landscape is meters with +X right, +Y up, and −Z forward at the canonical view. The right-hand ridge, warm window panes and foreground cypress provide distinct occluders and lighting references.
- A/C maps `atan2(x, −z)` to longitude and `asin(y)` to latitude. The rear-facing seam uses horizontally wrapped texture sampling with unwrapped screen-space gradients for mip selection. The original polar texture converges at the caps. B uses analytic directional fields and chart blends instead of sampling a map.
- `src/sky/directions.js` holds the normalized artwork anchors and the controlled FOV. The provisional camera at `[0,11,16]` has zero yaw/roll, +0.18 rad pitch and 50° vertical FOV. Ordinary 16:9 extends the sides at that FOV. The 5:4 mode always renders 1250 × 1000 and fits it inside the browser without stretching. Presets and movement are evaluation tools. The final canonical composition is a Phase 3 decision.
- `src/sky/index.js` selects a material without changing the player, pose, FOV, output space or animation clock. C at the first frame has zero procedural displacement. Animation can pause at the current clock or reset to zero. The time step is bounded during focus changes. The fixed seed and authored glow directions keep the artwork recognizable.

## Gate 1 recommendation

Advance **C on WebGL 2** for the next approved work if the instructor likes the motion at street level and in fullscreen. It preserves A's loose, layered brushwork with a bounded single-sample shader. Keep **A** as the static fallback and comparison baseline. Keep **B** as the zero-texture alternative if future distribution limits dominate and its more regular stroke appearance is acceptable. The bounded WebGPU/TSL preview is portable as an experiment. Confirm output parity and backend behavior on an additional representative GPU before choosing it as a production dependency.

See [measured results](phase-1-results.md), [provenance](phase-1-provenance.md) and the [instructor checklist](phase-1-instructor-review.md).
