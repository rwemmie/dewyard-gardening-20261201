/** Keyboard and mouse input for tools and planting. */
export function createInput(canvas) {
  const state = {
    mx: 0,
    my: 0,
    clicked: false,
    keys: Object.create(null),
    just: Object.create(null),
  };

  function mapPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * sx,
      y: (clientY - rect.top) * sy,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = mapPoint(e.clientX, e.clientY);
    state.mx = p.x;
    state.my = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = mapPoint(e.clientX, e.clientY);
    state.mx = p.x;
    state.my = p.y;
    state.clicked = true;
  });
  window.addEventListener('keydown', (e) => {
    state.keys[e.key.toLowerCase()] = true;
    state.just[e.key.toLowerCase()] = true;
  });
  window.addEventListener('keyup', (e) => {
    state.keys[e.key.toLowerCase()] = false;
  });

  return {
    state,
    consumeClick() {
      const c = state.clicked;
      state.clicked = false;
      return c;
    },
    consumeKey(key) {
      const k = key.toLowerCase();
      const v = !!state.just[k];
      state.just[k] = false;
      return v;
    },
    clearJust() {
      for (const k of Object.keys(state.just)) state.just[k] = false;
    },
  };
}
