const projects = [
  {
    id: "mellow-matter",
    index: "01",
    title: "Mellow Matter",
    cn: "柔光计划",
    type: "Brand Identity · Packaging",
    year: "2026",
    summary: "让触感先于语言发生。",
    colors: ["#9d7f75", "#b68575", "#e4cbbb"],
    sceneA: "216, 151, 123",
    sceneB: "128, 145, 119"
  },
  {
    id: "serein",
    index: "02",
    title: "Serein",
    cn: "雨后咖啡",
    type: "Identity · Spatial · App",
    year: "2025",
    summary: "把雨停后的十分钟留在日常里。",
    colors: ["#657468", "#8da18d", "#c9cbb9"],
    sceneA: "130, 157, 126",
    sceneB: "174, 113, 91"
  },
  {
    id: "beneath-the-bloom",
    index: "03",
    title: "Beneath the Bloom",
    cn: "花开之前",
    type: "Exhibition · Motion · Type",
    year: "2025",
    summary: "记录尚未被看见的生长。",
    colors: ["#866d75", "#b78f8d", "#e3cbc4"],
    sceneA: "193, 145, 144",
    sceneB: "116, 101, 127"
  },
  {
    id: "mori-archive",
    index: "04",
    title: "Mori Archive",
    cn: "森屿档案",
    type: "Archive · Web · Editorial",
    year: "2024",
    summary: "让材料、时间与手继续被触摸。",
    colors: ["#586657", "#80907b", "#c9cfbe"],
    sceneA: "114, 137, 111",
    sceneB: "185, 158, 111"
  },
  {
    id: "soft-systems",
    index: "05",
    title: "Soft Systems",
    cn: "柔性系统",
    type: "Digital Campaign · Research",
    year: "2024",
    summary: "让技术保有身体感与呼吸。",
    colors: ["#657b83", "#92aeb3", "#d7dfdc"],
    sceneA: "136, 171, 178",
    sceneB: "196, 112, 95"
  }
];

const track = document.getElementById("panelTrack");
const gallery = document.getElementById("work");
const canvas = document.getElementById("silkCanvas");
const activeName = document.getElementById("activeName");
const currentNumber = document.getElementById("currentNumber");
const progressLine = document.getElementById("progressLine");
const cursor = document.querySelector(".cursor");
const cursorLabel = document.querySelector(".cursor__label");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  position: 0,
  target: 0,
  active: 0,
  pointerX: 0,
  pointerY: 0,
  pointerScreenX: 0.5,
  targetPointerX: 0,
  targetPointerY: 0,
  targetPointerScreenX: 0.5,
  hovered: -1,
  dragging: false,
  dragStartX: 0,
  dragStartPosition: 0,
  moved: false,
  wheelLocked: false,
  ready: false,
  previousPosition: 0,
  velocity: 0
};

function softTitle(title) {
  return title.replace(" ", "<br />");
}

function panelMarkup(project) {
  return `
    <button
      class="silk-panel silk-panel--${project.id}"
      type="button"
      data-project="${project.id}"
      aria-label="${project.title}，${project.cn}，${project.type}，${project.year}"
      style="--silk-a:${project.colors[0]};--silk-b:${project.colors[1]};--silk-c:${project.colors[2]}"
    >
      <span class="silk-panel__press" aria-hidden="true"></span>
      <span class="silk-panel__motif" aria-hidden="true"></span>
      <span class="silk-panel__top">
        <span>${project.index} / 05</span>
        <span>${project.year} — ${project.type}</span>
      </span>
      <span class="silk-panel__title">
        <span class="silk-panel__cn">${project.cn}</span>
        <strong>${softTitle(project.title)}</strong>
        <em><span>${project.summary}</span></em>
      </span>
      <span class="silk-panel__foot">
        <span class="silk-panel__meta">
          <strong>${project.title}</strong>
          <span>${project.type}</span>
        </span>
        <span class="silk-panel__open" aria-hidden="true">↗</span>
      </span>
    </button>
  `;
}

track.innerHTML = projects.map(panelMarkup).join("");
const panels = [...track.querySelectorAll(".silk-panel")];
panels.forEach((panel, index) => panel.dataset.index = String(index));

function normalizeIndex(index) {
  return ((index % projects.length) + projects.length) % projects.length;
}

function wrappedDistance(index) {
  let distance = index - state.position;
  distance =
    ((((distance + projects.length / 2) % projects.length) + projects.length) %
      projects.length) -
    projects.length / 2;
  return distance;
}

function updateChrome() {
  const project = projects[state.active];
  currentNumber.textContent = project.index;
  activeName.textContent = project.title;
  progressLine.style.transform = `scaleX(${(state.active + 1) / projects.length})`;
  gallery.style.setProperty("--scene-a", project.sceneA);
  gallery.style.setProperty("--scene-b", project.sceneB);
  track.setAttribute(
    "aria-label",
    `王妍妍精选作品，共五件。当前为 ${project.title}，${project.cn}。使用左右方向键切换，按回车查看作品`
  );

  panels.forEach((panel, index) => {
    const active = index === state.active;
    panel.classList.toggle("is-active", active);
    panel.setAttribute("aria-current", active ? "true" : "false");
  });
}

function setActive(nextIndex) {
  const normalized = normalizeIndex(nextIndex);
  let distance = normalized - normalizeIndex(Math.round(state.target));
  if (distance > projects.length / 2) distance -= projects.length;
  if (distance < -projects.length / 2) distance += projects.length;
  state.target += distance;
  state.active = normalized;
  updateChrome();
}

function snapToNearest() {
  state.target = Math.round(state.target);
  state.active = normalizeIndex(state.target);
  updateChrome();
}

function getMetrics() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const mobile = width <= 720;
  const tablet = width <= 1050;
  const cardWidth = mobile ? width * 0.88 : tablet ? width * 0.59 : width * 0.42;
  const cardHeight = mobile
    ? height * 0.62
    : tablet
      ? height * 0.67
      : Math.min(height * 0.69, 735);
  const step = mobile ? width * 0.78 : tablet ? width * 0.525 : width * 0.375;
  return { width, height, mobile, tablet, cardWidth, cardHeight, step };
}

const vertexSource = `
  attribute vec2 a_position;
  attribute vec2 a_uv;

  uniform vec2 u_resolution;
  uniform vec2 u_center;
  uniform vec2 u_size;
  uniform float u_depth;
  uniform float u_rotation;
  uniform float u_edge_curve;
  uniform float u_global_arc;
  uniform float u_pointer_px;
  uniform float u_focus;
  uniform float u_camera;

  varying vec2 v_uv;
  varying float v_light;

  void main() {
    vec2 local = a_position * u_size;
    float nx = a_position.x * 2.0;
    float screenX = u_center.x + local.x;
    float pointerDelta = (screenX - u_pointer_px) / (u_resolution.x * 0.5);
    float arcInfluence = clamp(pointerDelta * pointerDelta, 0.0, 1.0);
    float pointerArc = -u_global_arc * arcInfluence;
    float edgeArc = -u_edge_curve * pow(abs(nx), 2.35);
    float z = u_depth + pointerArc + edgeArc;

    float c = cos(u_rotation);
    float s = sin(u_rotation);
    float worldX = local.x * c + z * s;
    float worldZ = -local.x * s + z * c;
    float perspective = u_camera / max(1.0, u_camera - worldZ);
    vec2 screen = u_center + vec2(worldX, local.y) * perspective;

    v_uv = a_uv;
    v_light = mix(0.76, 1.0, perspective) + (1.0 - abs(nx)) * u_focus * 0.055;
    gl_Position = vec4(
      screen.x / u_resolution.x * 2.0 - 1.0,
      1.0 - screen.y / u_resolution.y * 2.0,
      0.0,
      1.0
    );
  }
`;

const fragmentSource = `
  precision highp float;

  uniform vec3 u_color_a;
  uniform vec3 u_color_b;
  uniform vec3 u_color_c;
  uniform vec2 u_size;
  uniform float u_time;
  uniform float u_focus;
  uniform float u_opacity;
  uniform float u_variant;

  varying vec2 v_uv;
  varying float v_light;

  float roundedBox(vec2 p, vec2 halfSize, float radius) {
    vec2 q = abs(p) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  float noise(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    float aspect = u_size.x / max(1.0, u_size.y);
    vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
    float radius = mix(0.065, 0.085, u_focus);
    float distanceToEdge = roundedBox(p, vec2(aspect * 0.5, 0.5), radius);
    float antialias = 1.35 / max(1.0, u_size.y);
    float alpha = 1.0 - smoothstep(-antialias, antialias, distanceToEdge);
    if (alpha < 0.002) discard;

    float drift = u_time * 0.035;
    float wave = sin(v_uv.y * 8.0 + v_uv.x * 2.8 + drift) * 0.5 + 0.5;
    float fineWave = sin(v_uv.y * 34.0 - v_uv.x * 5.0 + drift * 2.1) * 0.5 + 0.5;
    float strand = sin(v_uv.x * 310.0 + sin(v_uv.y * 11.0 + u_variant) * 4.0) * 0.5 + 0.5;
    float diagonal = smoothstep(0.18, 0.95, v_uv.x + v_uv.y * 0.34 + wave * 0.06);

    vec3 color = mix(u_color_a, u_color_b, diagonal);
    color = mix(color, u_color_c, smoothstep(0.48, 1.1, v_uv.y + wave * 0.13));

    float foldA = pow(max(0.0, 1.0 - abs(v_uv.x - (0.22 + sin(v_uv.y * 4.0 + drift) * 0.035)) * 5.2), 6.0);
    float foldB = pow(max(0.0, 1.0 - abs(v_uv.x - (0.72 + sin(v_uv.y * 3.0 - drift) * 0.045)) * 6.4), 7.0);
    float sheen = pow(max(0.0, sin(v_uv.x * 9.0 + v_uv.y * 1.4 + u_variant + drift)), 18.0);
    float thread = (strand - 0.5) * 0.035 + (fineWave - 0.5) * 0.022;

    color += (foldA * 0.12 + foldB * 0.065 + sheen * 0.07 + thread) * v_light;
    color *= mix(0.82, 1.04, smoothstep(0.0, 1.0, v_uv.y));
    color += vec3(0.02, 0.017, 0.012) * (noise(v_uv * u_size + u_time) - 0.5);
    color *= mix(0.84, 1.0, v_light);

    float edgeGlow = 1.0 - smoothstep(0.0, antialias * 8.0, abs(distanceToEdge));
    color += edgeGlow * vec3(0.11, 0.095, 0.075);

    gl_FragColor = vec4(color, alpha * u_opacity);
  }
`;

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || "Shader compilation failed");
  }
  return shader;
}

function createProgram(gl) {
  const vertex = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message || "WebGL program linking failed");
  }
  return program;
}

function createRibbonGeometry(gl, slices = 72) {
  const vertices = [];
  for (let index = 0; index < slices; index += 1) {
    const x0 = -0.5 + index / slices;
    const x1 = -0.5 + (index + 1) / slices;
    vertices.push(
      x0, -0.5, x0 + 0.5, 0,
      x1, -0.5, x1 + 0.5, 0,
      x1, 0.5, x1 + 0.5, 1,
      x0, -0.5, x0 + 0.5, 0,
      x1, 0.5, x1 + 0.5, 1,
      x0, 0.5, x0 + 0.5, 1
    );
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  return buffer;
}

const gl = canvas.getContext("webgl", {
  alpha: true,
  antialias: true,
  premultipliedAlpha: false,
  powerPreference: "high-performance"
});

let renderer = null;

if (gl) {
  try {
    const program = createProgram(gl);
    const geometry = createRibbonGeometry(gl);
    const locations = {
      position: gl.getAttribLocation(program, "a_position"),
      uv: gl.getAttribLocation(program, "a_uv"),
      resolution: gl.getUniformLocation(program, "u_resolution"),
      center: gl.getUniformLocation(program, "u_center"),
      size: gl.getUniformLocation(program, "u_size"),
      depth: gl.getUniformLocation(program, "u_depth"),
      rotation: gl.getUniformLocation(program, "u_rotation"),
      edgeCurve: gl.getUniformLocation(program, "u_edge_curve"),
      globalArc: gl.getUniformLocation(program, "u_global_arc"),
      pointerPx: gl.getUniformLocation(program, "u_pointer_px"),
      focus: gl.getUniformLocation(program, "u_focus"),
      camera: gl.getUniformLocation(program, "u_camera"),
      colorA: gl.getUniformLocation(program, "u_color_a"),
      colorB: gl.getUniformLocation(program, "u_color_b"),
      colorC: gl.getUniformLocation(program, "u_color_c"),
      time: gl.getUniformLocation(program, "u_time"),
      opacity: gl.getUniformLocation(program, "u_opacity"),
      variant: gl.getUniformLocation(program, "u_variant")
    };

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
    gl.enableVertexAttribArray(locations.position);
    gl.vertexAttribPointer(locations.position, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(locations.uv);
    gl.vertexAttribPointer(locations.uv, 2, gl.FLOAT, false, 16, 8);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    renderer = { gl, program, locations, geometry, vertexCount: 72 * 6 };
  } catch (error) {
    console.error(error);
  }
}

if (!renderer) {
  document.body.classList.add("no-webgl");
}

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255
  ];
}

const projectColors = projects.map((project) => project.colors.map(hexToRgb));

function resizeCanvas() {
  if (!renderer) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(window.innerWidth * dpr);
  const height = Math.round(window.innerHeight * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  renderer.gl.viewport(0, 0, width, height);
}

function drawSilkPanels(metrics, renderData) {
  if (!renderer) return;
  const { gl, locations } = renderer;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(renderer.program);
  gl.bindBuffer(gl.ARRAY_BUFFER, renderer.geometry);
  gl.enableVertexAttribArray(locations.position);
  gl.vertexAttribPointer(locations.position, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(locations.uv);
  gl.vertexAttribPointer(locations.uv, 2, gl.FLOAT, false, 16, 8);

  gl.uniform2f(locations.resolution, metrics.width, metrics.height);
  gl.uniform1f(locations.pointerPx, state.pointerScreenX * metrics.width);
  gl.uniform1f(locations.time, performance.now() * 0.001);
  gl.uniform1f(locations.camera, 1650);

  const ordered = [...renderData].sort((a, b) => b.distance - a.distance);
  ordered.forEach(({ index, distance, x, y, scale, focus, visible }) => {
    if (!visible) return;
    const project = projects[index];
    const colors = projectColors[index];
    const width = metrics.cardWidth * scale;
    const height = metrics.cardHeight * scale;
    const edgeCurve = 54 - focus * 34;
    const globalArc = metrics.mobile ? 21 : 27;
    const opacity = 0.24 + focus * 0.76;
    const rotation = metrics.mobile ? 0 : -distance * 0.13;

    gl.uniform2f(locations.center, metrics.width * 0.5 + x, metrics.height * 0.5 + y);
    gl.uniform2f(locations.size, width, height);
    gl.uniform1f(locations.depth, -165 * Math.min(Math.abs(distance), 1.55));
    gl.uniform1f(locations.rotation, rotation);
    gl.uniform1f(locations.edgeCurve, edgeCurve);
    gl.uniform1f(locations.globalArc, globalArc);
    gl.uniform1f(locations.focus, focus);
    gl.uniform1f(locations.opacity, opacity);
    gl.uniform1f(locations.variant, index * 1.73);
    gl.uniform3f(locations.colorA, colors[0][0], colors[0][1], colors[0][2]);
    gl.uniform3f(locations.colorB, colors[1][0], colors[1][1], colors[1][2]);
    gl.uniform3f(locations.colorC, colors[2][0], colors[2][1], colors[2][2]);
    gl.drawArrays(gl.TRIANGLES, 0, renderer.vertexCount);
  });
}

function animate() {
  const smoothing = reducedMotion ? 1 : 0.115;
  state.position += (state.target - state.position) * smoothing;
  if (Math.abs(state.target - state.position) < 0.0005) {
    state.position = state.target;
  }

  state.pointerX += (state.targetPointerX - state.pointerX) * 0.06;
  state.pointerY += (state.targetPointerY - state.pointerY) * 0.06;
  state.pointerScreenX += (state.targetPointerScreenX - state.pointerScreenX) * 0.075;
  state.velocity = state.position - state.previousPosition;
  state.previousPosition = state.position;

  document.body.classList.toggle("is-flowing", Math.abs(state.velocity) > 0.0008);
  track.style.setProperty("--flow", state.position.toFixed(4));
  track.style.setProperty("--pointer-x", state.pointerX.toFixed(4));
  track.style.setProperty("--pointer-y", state.pointerY.toFixed(4));

  const metrics = getMetrics();
  const skew = Math.max(-2.4, Math.min(2.4, -state.velocity * 9));
  const renderData = [];

  panels.forEach((panel, index) => {
    const distance = wrappedDistance(index);
    const absolute = Math.abs(distance);
    const proximity = Math.max(0, 1 - Math.min(absolute, 1));
    const lens = proximity * proximity * (3 - 2 * proximity);
    const visible = absolute < 1.62;
    const hoverLift =
      state.hovered === index && absolute < 0.34 && state.ready ? -6 : 0;
    const x = distance * metrics.step + state.pointerX * 6;
    const y =
      (metrics.mobile ? 8 : 15) * Math.pow(Math.min(absolute, 1.35), 1.5) +
      (1 - lens) * 4 -
      state.pointerY * 3 +
      hoverLift;
    const z = -165 * Math.min(absolute, 1.55) + lens * 108;
    const hoverScale =
      state.hovered === index && absolute < 0.34 && state.ready ? 0.012 : 0;
    const scale = 0.902 + lens * 0.153 + hoverScale;
    const rotateY = metrics.mobile ? 0 : -distance * 7.5;
    const rotateX = Math.min(absolute, 1.4) * 0.9;

    panel.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) skewY(${skew * Math.min(absolute, 1)}deg) scale(${scale})`;
    panel.style.opacity = visible ? String(0.26 + lens * 0.74) : "0";
    panel.style.filter = `brightness(${0.58 + lens * 0.42}) saturate(${0.75 + lens * 0.25}) contrast(${0.97 + lens * 0.03})`;
    panel.style.zIndex = String(Math.round(20 - absolute * 8));
    panel.style.borderRadius = `${15 + lens * 13}px`;
    panel.style.pointerEvents = visible && state.ready ? "auto" : "none";
    panel.style.setProperty("--panel-x", state.pointerX.toFixed(3));
    panel.style.setProperty("--panel-y", state.pointerY.toFixed(3));

    renderData.push({ index, distance, x, y, scale, focus: lens, visible });
  });

  drawSilkPanels(metrics, renderData);
  requestAnimationFrame(animate);
}

function runLoader() {
  const screen = document.getElementById("loadingScreen");
  const count = document.getElementById("loadingNumber");
  const line = document.getElementById("loadingProgress");
  const duration = reducedMotion ? 80 : 1250;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min(100, Math.round(((now - start) / duration) * 100));
    count.textContent = String(progress).padStart(2, "0");
    line.style.transform = `scaleX(${progress / 100})`;
    if (progress < 100) {
      requestAnimationFrame(frame);
      return;
    }
    setTimeout(() => {
      screen.classList.add("is-done");
      state.ready = true;
      document.body.classList.add("is-ready");
    }, reducedMotion ? 0 : 140);
  }

  requestAnimationFrame(frame);
}

function openActiveProject() {
  window.location.href = `./project.html?id=${projects[state.active].id}`;
}

function updateCursorLabel(label) {
  if (!cursorLabel) return;
  cursorLabel.textContent = label;
  cursor?.classList.add("is-active");
}

document.getElementById("prevPanel").addEventListener("click", () => {
  setActive(state.active - 1);
});

document.getElementById("nextPanel").addEventListener("click", () => {
  setActive(state.active + 1);
});

panels.forEach((panel, index) => {
  panel.addEventListener("click", () => {
    if (!state.ready || state.moved) return;
    if (index === state.active) openActiveProject();
    else setActive(index);
  });

  panel.addEventListener("pointerenter", () => {
    state.hovered = index;
    panel.classList.add("is-hovered");
    updateCursorLabel(index === state.active ? "OPEN" : "VIEW");
  });

  panel.addEventListener("pointerleave", () => {
    state.hovered = -1;
    panel.classList.remove("is-hovered");
    cursor?.classList.remove("is-active");
    if (cursorLabel) cursorLabel.textContent = "DRAG";
  });
});

window.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  state.targetPointerX = (event.clientX / window.innerWidth - 0.5) * 2;
  state.targetPointerY = (event.clientY / window.innerHeight - 0.5) * 2;
  state.targetPointerScreenX = event.clientX / window.innerWidth;

  if (cursor) {
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    cursor.classList.add("is-visible");
  }

  panels.forEach((panel) => {
    const rect = panel.getBoundingClientRect();
    if (
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom
    ) {
      panel.style.setProperty("--local-x", ((event.clientX - rect.left) / rect.width - 0.5) * 2);
      panel.style.setProperty("--local-y", ((event.clientY - rect.top) / rect.height - 0.5) * 2);
    }
  });

  if (state.dragging) {
    const metrics = getMetrics();
    const delta = event.clientX - state.dragStartX;
    state.moved = Math.abs(delta) > 7;
    state.target = state.dragStartPosition - delta / Math.max(190, metrics.step);
    state.active = normalizeIndex(Math.round(state.target));
    updateChrome();
  }
});

document.documentElement.addEventListener("mouseleave", () => {
  cursor?.classList.remove("is-visible");
});

track.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch" || event.button === 0) {
    state.dragging = true;
    state.dragStartX = event.clientX;
    state.dragStartPosition = state.target;
    state.moved = false;
  }
});

window.addEventListener("pointerup", () => {
  if (!state.dragging) return;
  state.dragging = false;
  if (state.moved) {
    snapToNearest();
    setTimeout(() => {
      state.moved = false;
    }, 0);
  }
});

document.querySelector(".silk-gallery").addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    if (!state.ready || state.wheelLocked) return;
    if (Math.abs(event.deltaY) + Math.abs(event.deltaX) < 9) return;
    const direction = event.deltaY + event.deltaX > 0 ? 1 : -1;
    setActive(state.active + direction);
    state.wheelLocked = true;
    setTimeout(() => {
      state.wheelLocked = false;
    }, 520);
  },
  { passive: false }
);

document.addEventListener("keydown", (event) => {
  if (!state.ready) return;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    event.preventDefault();
    setActive(state.active + 1);
  }
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    event.preventDefault();
    setActive(state.active - 1);
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openActiveProject();
  }
});

document.getElementById("startProject").addEventListener("click", () => {
  window.location.href =
    "mailto:hello@yanyanwang.design?subject=Start%20a%20project";
});

window.addEventListener("resize", () => {
  resizeCanvas();
  if (state.dragging) {
    state.dragging = false;
    snapToNearest();
  }
});

window.addEventListener("blur", () => {
  if (state.dragging) {
    state.dragging = false;
    snapToNearest();
  }
});

canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  document.body.classList.add("no-webgl");
});

resizeCanvas();
updateChrome();
runLoader();
requestAnimationFrame(animate);
