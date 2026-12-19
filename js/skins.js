/* Zenith Client — skin studio: starter template, 2D pixel editor, software 3D preview. */
(function () {
  const SZ = 64;

  function faceRects(u, v, w, h, d) {
    return {
      top: [u + d, v, w, d],
      bottom: [u + d + w, v, w, d],
      right: [u, v + d, d, h],
      front: [u + d, v + d, w, h],
      left: [u + d + w, v + d, d, h],
      back: [u + d + w + d, v + d, w, h],
    };
  }

  /* ------------------------------------------------------------------ */
  /* Starter template (a clean monochrome hoodie with aurora accents)   */
  /* ------------------------------------------------------------------ */
  function fillRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function px(ctx, x, y, color) { fillRect(ctx, x, y, 1, 1, color); }

  function drawStarter(ctx) {
    ctx.clearRect(0, 0, SZ, SZ);
    const HAIR = "#262b36", HAIR2 = "#303748", SKIN = "#e2bda4", SKIN_D = "#d3ab90";
    const HOOD = "#f0f3f9", HOOD_D = "#dbe2ee", HOOD_DD = "#c3cddd", COLLAR = "#1c2333";
    const PANTS = "#1b2232", PANTS2 = "#242e44", SHOE = "#f2f5fa", SOLE = "#1c2333";

    // ---- head base (0,0) 8x8x8 ----
    fillRect(ctx, 8, 0, 8, 8, HAIR);            // top
    fillRect(ctx, 16, 0, 8, 8, SKIN_D);         // bottom (chin underside)
    // right side (0,8,8,8)
    fillRect(ctx, 0, 8, 8, 8, SKIN_D);
    fillRect(ctx, 0, 8, 8, 3, HAIR);
    fillRect(ctx, 0, 11, 2, 2, HAIR);
    // front face (8,8,8,8)
    fillRect(ctx, 8, 8, 8, 8, SKIN);
    fillRect(ctx, 8, 8, 8, 2, HAIR);
    fillRect(ctx, 8, 10, 4, 1, HAIR);
    fillRect(ctx, 14, 10, 2, 1, HAIR);
    fillRect(ctx, 8, 10, 1, 3, HAIR);           // sideburn left
    fillRect(ctx, 15, 10, 1, 3, HAIR);          // sideburn right
    // eyes
    px(ctx, 9, 12, "#ffffff"); px(ctx, 10, 12, "#3fd9c8"); px(ctx, 9, 13, "#1d2635"); px(ctx, 10, 13, "#1d2635");
    px(ctx, 13, 12, "#3fd9c8"); px(ctx, 14, 12, "#ffffff"); px(ctx, 13, 13, "#1d2635"); px(ctx, 14, 13, "#1d2635");
    // soft smile
    px(ctx, 11, 14, "#c28772"); px(ctx, 12, 14, "#c28772");
    // left side (16,8,8,8)
    fillRect(ctx, 16, 8, 8, 8, SKIN);
    fillRect(ctx, 16, 8, 8, 3, HAIR);
    fillRect(ctx, 22, 11, 2, 2, HAIR);
    // back (24,8,8,8)
    fillRect(ctx, 24, 8, 8, 8, HAIR2);
    fillRect(ctx, 24, 14, 8, 2, SKIN_D);

    // ---- body base (16,16) 8x12x4 ----
    fillRect(ctx, 20, 16, 8, 4, COLLAR);        // top
    fillRect(ctx, 28, 16, 8, 4, HOOD_D);        // bottom
    fillRect(ctx, 16, 20, 4, 12, HOOD_D);       // right
    fillRect(ctx, 28, 20, 4, 12, HOOD_D);       // left
    fillRect(ctx, 20, 20, 8, 12, HOOD);         // front
    fillRect(ctx, 20, 20, 8, 2, COLLAR);        // collar front
    fillRect(ctx, 23, 22, 1, 10, HOOD_DD);      // zipper
    fillRect(ctx, 24, 22, 1, 10, "#ffffff");
    // aurora chest stripe
    px(ctx, 21, 26, "#6fe7d8"); px(ctx, 22, 26, "#7fa6ff"); px(ctx, 25, 26, "#a3a0ff"); px(ctx, 26, 26, "#b592ff");
    px(ctx, 21, 27, "#63d8cf"); px(ctx, 22, 27, "#6f97f2"); px(ctx, 25, 27, "#9793f5"); px(ctx, 26, 27, "#a585f0");
    // pocket shading
    fillRect(ctx, 21, 29, 2, 1, HOOD_D); fillRect(ctx, 25, 29, 2, 1, HOOD_D);
    fillRect(ctx, 21, 30, 2, 2, HOOD_D); fillRect(ctx, 25, 30, 2, 2, HOOD_D);
    // back (32,20,8,12) with hood and Z
    fillRect(ctx, 32, 20, 8, 12, HOOD_D);
    fillRect(ctx, 33, 20, 6, 4, COLLAR);
    fillRect(ctx, 35, 24, 1, 2, HOOD_DD); fillRect(ctx, 36, 24, 1, 2, HOOD_DD);
    const Z = "#6fe7d8";
    fillRect(ctx, 34, 27, 4, 1, Z);
    px(ctx, 37, 28, Z); px(ctx, 36, 29, "#7fa6ff"); px(ctx, 35, 30, "#8f9df8");
    fillRect(ctx, 34, 31, 4, 1, "#b592ff");

    // ---- arm painter ----
    function arm(u, v, w) {
      const f = faceRects(u, v, w, 12, 4);
      for (const k of ["top", "bottom", "right", "front", "left", "back"]) {
        const [x, y, rw, rh] = f[k];
        if (k === "bottom") { fillRect(ctx, x, y, rw, rh, SKIN_D); continue; }
        if (k === "top") { fillRect(ctx, x, y, rw, rh, HOOD); continue; }
        // sleeve top 6 rows, accent cuff, skin hand
        fillRect(ctx, x, y, rw, 6, k === "front" ? HOOD : HOOD_D);
        fillRect(ctx, x, y + 6, rw, 1, k === "front" ? "#6fe7d8" : "#59cfc4");
        fillRect(ctx, x, y + 7, rw, 5, k === "front" ? SKIN : SKIN_D);
      }
    }
    arm(40, 16, 4);  // right arm
    arm(32, 48, 4);  // left arm

    // ---- leg painter ----
    function leg(u, v) {
      const f = faceRects(u, v, 4, 12, 4);
      for (const k of ["top", "bottom", "right", "front", "left", "back"]) {
        const [x, y, rw, rh] = f[k];
        if (k === "top") { fillRect(ctx, x, y, rw, rh, PANTS); continue; }
        if (k === "bottom") { fillRect(ctx, x, y, rw, rh, SOLE); continue; }
        fillRect(ctx, x, y, rw, 8, k === "front" ? PANTS : PANTS2);
        fillRect(ctx, x, y + 8, rw, 1, SOLE);         // shoe rim
        fillRect(ctx, x, y + 9, rw, 3, SHOE);         // white sneaker
        if (k === "front" || k === "back") fillRect(ctx, x + 1, y + 10, rw - 2, 1, "#cfd8e6");
      }
    }
    leg(0, 16);   // right leg
    leg(16, 48);  // left leg
  }

  function makeStarterCanvas() {
    const c = document.createElement("canvas");
    c.width = SZ; c.height = SZ;
    drawStarter(c.getContext("2d"));
    return c;
  }

  /* ------------------------------------------------------------------ */
  /* 2D pixel editor                                                     */
  /* ------------------------------------------------------------------ */
  function hexToRgba(hex) {
    let h = String(hex || "#000000").replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }
  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, "0")).join("");
  }
  function cloneImageData(data) {
    return new ImageData(new Uint8ClampedArray(data.data), data.width, data.height);
  }

  window.createSkinEditor = function (canvas, opts) {
    opts = opts || {};
    const DISPLAY = 512;
    canvas.width = DISPLAY; canvas.height = DISPLAY;
    const dctx = canvas.getContext("2d");
    const tex = document.createElement("canvas");
    tex.width = SZ; tex.height = SZ;
    const tctx = tex.getContext("2d", { willReadFrequently: true });
    drawStarter(tctx);

    const ed = {
      tool: "pencil",
      color: "#6fe7d8",
      grid: true,
      undoStack: [],
      redoStack: [],
      drawing: false,
      last: null,
      onChange: opts.onChange || function () {},
      onColorPick: opts.onColorPick || function () {},
      onPick: opts.onPick || function () {},
    };

    function render() {
      dctx.imageSmoothingEnabled = false;
      dctx.clearRect(0, 0, DISPLAY, DISPLAY);
      // checkerboard backdrop so transparent pixels read clearly
      const cell = DISPLAY / SZ;
      dctx.fillStyle = "#0b0e14";
      dctx.fillRect(0, 0, DISPLAY, DISPLAY);
      for (let y = 0; y < SZ; y++) {
        for (let x = 0; x < SZ; x++) {
          if (((x + y) & 1) === 0) continue;
          // draw only inside a subtle dark checker; skip per-pixel to keep it fast: draw big stripes below
        }
      }
      dctx.drawImage(tex, 0, 0, SZ, SZ, 0, 0, DISPLAY, DISPLAY);
      if (ed.grid) {
        dctx.lineWidth = 1;
        for (let i = 1; i < SZ; i++) {
          const major = i % 8 === 0;
          dctx.strokeStyle = major ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.045)";
          dctx.beginPath();
          dctx.moveTo(Math.round(i * cell) + 0.5, 0);
          dctx.lineTo(Math.round(i * cell) + 0.5, DISPLAY);
          dctx.stroke();
          dctx.beginPath();
          dctx.moveTo(0, Math.round(i * cell) + 0.5);
          dctx.lineTo(DISPLAY, Math.round(i * cell) + 0.5);
          dctx.stroke();
        }
      }
    }

    function pushUndo() {
      try {
        ed.undoStack.push(cloneImageData(tctx.getImageData(0, 0, SZ, SZ)));
        if (ed.undoStack.length > 40) ed.undoStack.shift();
        ed.redoStack = [];
      } catch (e) { /* ignore */ }
    }

    function putPixel(x, y, rgba) {
      if (x < 0 || y < 0 || x >= SZ || y >= SZ) return;
      const img = tctx.getImageData(x, y, 1, 1);
      img.data[0] = rgba[0]; img.data[1] = rgba[1]; img.data[2] = rgba[2]; img.data[3] = rgba[3];
      tctx.putImageData(img, x, y);
    }

    function paintPixel(x, y) {
      if (ed.tool === "eraser") putPixel(x, y, [0, 0, 0, 0]);
      else putPixel(x, y, hexToRgba(ed.color));
    }

    function lineTo(x0, y0, x1, y1) {
      let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
      let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (let guard = 0; guard < 200; guard++) {
        paintPixel(x0, y0);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    }

    function floodFill(x, y, rgba) {
      if (x < 0 || y < 0 || x >= SZ || y >= SZ) return;
      const img = tctx.getImageData(0, 0, SZ, SZ);
      const d = img.data;
      const idx = (x + y * SZ) * 4;
      const tr = d[idx], tg = d[idx + 1], tb = d[idx + 2], ta = d[idx + 3];
      const [nr, ng, nb, na] = rgba;
      if (tr === nr && tg === ng && tb === nb && ta === na) return;
      const stack = [[x, y]];
      const seen = new Uint8Array(SZ * SZ);
      while (stack.length) {
        const [cx, cy] = stack.pop();
        if (cx < 0 || cy < 0 || cx >= SZ || cy >= SZ) continue;
        const p = cx + cy * SZ;
        if (seen[p]) continue;
        seen[p] = 1;
        const i = p * 4;
        // treat fully transparent pixels as matching any transparent target
        const match = ta === 0 ? d[i + 3] === 0 : (d[i] === tr && d[i + 1] === tg && d[i + 2] === tb && d[i + 3] === ta);
        if (!match) continue;
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb; d[i + 3] = na;
        stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
      }
      tctx.putImageData(img, 0, 0);
    }

    function pick(x, y) {
      if (x < 0 || y < 0 || x >= SZ || y >= SZ) return;
      const d = tctx.getImageData(x, y, 1, 1).data;
      if (d[3] === 0) return;
      ed.color = rgbToHex(d[0], d[1], d[2]);
      ed.onPick(ed.color);
    }

    function evPos(e) {
      const r = canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * SZ);
      const y = Math.floor(((e.clientY - r.top) / r.height) * SZ);
      return [Math.max(0, Math.min(SZ - 1, x)), Math.max(0, Math.min(SZ - 1, y))];
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = evPos(e);
      if (ed.tool === "pick") { pick(x, y); ed.tool = "pencil"; ed.onToolChange && ed.onToolChange("pencil"); return; }
      if (ed.tool === "fill") { pushUndo(); floodFill(x, y, hexToRgba(ed.color)); render(); ed.onChange(); return; }
      pushUndo();
      ed.drawing = true;
      ed.last = [x, y];
      paintPixel(x, y);
      render();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!ed.drawing || !ed.last) return;
      const [x, y] = evPos(e);
      if (x === ed.last[0] && y === ed.last[1]) return;
      lineTo(ed.last[0], ed.last[1], x, y);
      ed.last = [x, y];
      render();
    });
    const endStroke = (e) => {
      if (!ed.drawing) return;
      ed.drawing = false;
      ed.last = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      render();
      ed.onChange();
    };
    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);

    ed.render = render;
    ed.setTool = (tool) => { ed.tool = tool; };
    ed.setColor = (hex) => { ed.color = hex; };
    ed.setGrid = (on) => { ed.grid = !!on; render(); };

    // Stroke API shared by the 2D editor and the 3D preview so both write to
    // the same 64×64 texture with a single undo history.
    ed.beginAt = (x, y) => {
      if (x < 0 || y < 0 || x >= SZ || y >= SZ) return;
      pushUndo();
      ed.drawing = true;
      ed.last = [x, y];
      paintPixel(x, y);
      render();
    };
    ed.moveTo = (x, y) => {
      if (!ed.drawing || !ed.last) return;
      if (x < 0 || y < 0 || x >= SZ || y >= SZ) return;
      if (x === ed.last[0] && y === ed.last[1]) return;
      lineTo(ed.last[0], ed.last[1], x, y);
      ed.last = [x, y];
      render();
    };
    ed.endStroke = () => {
      if (!ed.drawing) return;
      ed.drawing = false;
      ed.last = null;
      render();
      ed.onChange();
    };
    ed.fillAt = (x, y) => {
      if (x < 0 || y < 0 || x >= SZ || y >= SZ) return;
      pushUndo();
      floodFill(x, y, hexToRgba(ed.color));
      render();
      ed.onChange();
    };
    ed.pickAt = (x, y) => { pick(x, y); };
    ed.isDrawing = () => !!ed.drawing;

    ed.undo = () => {
      if (!ed.undoStack.length) return;
      try {
        ed.redoStack.push(cloneImageData(tctx.getImageData(0, 0, SZ, SZ)));
        const prev = ed.undoStack.pop();
        tctx.putImageData(prev, 0, 0);
        render();
        ed.onChange();
      } catch (e) { /* ignore */ }
    };
    ed.redo = () => {
      if (!ed.redoStack.length) return;
      try {
        ed.undoStack.push(cloneImageData(tctx.getImageData(0, 0, SZ, SZ)));
        const next = ed.redoStack.pop();
        tctx.putImageData(next, 0, 0);
        render();
        ed.onChange();
      } catch (e) { /* ignore */ }
    };

    ed.resetTemplate = () => {
      pushUndo();
      drawStarter(tctx);
      render();
      ed.onChange();
    };

    ed.toDataURL = () => tex.toDataURL("image/png");

    ed.getCanvas = () => tex;

    ed.loadDataURL = (url) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        tctx.clearRect(0, 0, SZ, SZ);
        tctx.imageSmoothingEnabled = false;
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (w === 64 && h === 64) {
          tctx.drawImage(img, 0, 0);
        } else if (w === 64 && h === 32) {
          tctx.drawImage(img, 0, 0);
        } else if (w > 0 && h > 0 && Math.abs(w / h - 0.5) < 0.03) {
          tctx.drawImage(img, 0, 0, 64, 32);
        } else {
          tctx.drawImage(img, 0, 0, 64, 64);
        }
        // guarantee fully transparent background where nothing was drawn
        ed.undoStack = [];
        ed.redoStack = [];
        render();
        ed.onChange();
        resolve(true);
      };
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    });

    render();
    return ed;
  };

  /* ------------------------------------------------------------------ */
  /* Software-rendered 3D skin preview                                   */
  /* ------------------------------------------------------------------ */
  const FACE_DEFS = [
    // key, corners index list builder, uv picker, outward normal
    { key: "front", n: [0, 0, 1], uv: (r) => r.front },
    { key: "back", n: [0, 0, -1], uv: (r) => r.back },
    { key: "right", n: [-1, 0, 0], uv: (r) => r.right },
    { key: "left", n: [1, 0, 0], uv: (r) => r.left },
    { key: "top", n: [0, -1, 0], uv: (r) => r.top },
    { key: "bottom", n: [0, 1, 0], uv: (r) => r.bottom },
  ];

  function faceCorners(key, x0, x1, y0, y1, z0, z1) {
    // returns [tl, tr, br, bl] each [x,y,z]
    switch (key) {
      case "front": return [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
      case "back": return [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]];
      case "right": return [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]];
      case "left": return [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]];
      case "top": return [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]];
      default: return [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]];
    }
  }

  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul3(a, b) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
    }
    return o;
  }
  function apply3(m, v) {
    return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  }
  function euler(rx, ry, rz) { return mul3(rotY(ry), mul3(rotX(rx), rotZ(rz))); }

  function buildParts(slim) {
    const aw = slim ? 3 : 4;
    return [
      { id: "head", pivot: [0, -12, 0], box: [-4, 4, -8, 0, -4, 4], layers: [{ uv: [0, 0], size: [8, 8, 8], inflate: 0 }, { uv: [32, 0], size: [8, 8, 8], inflate: 0.55 }] },
      { id: "body", pivot: [0, 0, 0], box: [-4, 4, -12, 0, -2, 2], layers: [{ uv: [16, 16], size: [8, 12, 4], inflate: 0 }, { uv: [16, 32], size: [8, 12, 4], inflate: 0.25 }] },
      { id: "right_arm", pivot: [-4 - aw / 2, -10, 0], box: [-aw / 2, aw / 2, 0, 12, -2, 2], layers: [{ uv: [40, 16], size: [aw, 12, 4], inflate: 0 }, { uv: [40, 32], size: [aw, 12, 4], inflate: 0.25 }] },
      { id: "left_arm", pivot: [4 + aw / 2, -10, 0], box: [-aw / 2, aw / 2, 0, 12, -2, 2], layers: [{ uv: [32, 48], size: [aw, 12, 4], inflate: 0 }, { uv: [48, 48], size: [aw, 12, 4], inflate: 0.25 }] },
      { id: "right_leg", pivot: [-2, 0, 0], box: [-2, 2, 0, 12, -2, 2], layers: [{ uv: [0, 16], size: [4, 12, 4], inflate: 0 }, { uv: [0, 32], size: [4, 12, 4], inflate: 0.25 }] },
      { id: "left_leg", pivot: [2, 0, 0], box: [-2, 2, 0, 12, -2, 2], layers: [{ uv: [16, 48], size: [4, 12, 4], inflate: 0 }, { uv: [0, 48], size: [4, 12, 4], inflate: 0.25 }] },
    ];
  }

  function poseFor(anim, t) {
    const p = {
      bob: 0,
      head: [0, 0, 0], body: [0, 0, 0],
      right_arm: [0, 0, 0], left_arm: [0, 0, 0],
      right_leg: [0, 0, 0], left_leg: [0, 0, 0],
    };
    switch (anim) {
      case "walk": {
        const w = t * 5.2;
        const s = Math.sin(w);
        p.right_leg = [s * 0.62, 0, 0];
        p.left_leg = [-s * 0.62, 0, 0];
        p.right_arm = [-s * 0.5, 0, 0.07];
        p.left_arm = [s * 0.5, 0, -0.07];
        p.body = [0, s * 0.07, 0];
        p.head = [0, -s * 0.06, 0];
        p.bob = Math.abs(Math.cos(w)) * 0.55;
        break;
      }
      case "run": {
        const w = t * 8.2;
        const s = Math.sin(w);
        p.right_leg = [s * 1.0, 0, 0];
        p.left_leg = [-s * 1.0, 0, 0];
        p.right_arm = [-s * 0.92, 0, 0.14];
        p.left_arm = [s * 0.92, 0, -0.14];
        p.body = [-0.2, s * 0.1, 0];
        p.head = [0.12, -s * 0.06, 0];
        p.bob = Math.abs(Math.cos(w)) * 0.9;
        break;
      }
      case "wave": {
        const s = Math.sin(t * 7.5);
        p.right_arm = [-0.12, 0, 2.5 + s * 0.28];
        p.left_arm = [0, 0, -0.07];
        p.head = [0.03, -0.16, 0.07 + Math.sin(t * 2.2) * 0.03];
        p.body = [0, 0.05, 0];
        p.bob = Math.sin(t * 2.1) * 0.25;
        break;
      }
      case "dance": {
        const w = t * 4.2;
        const s = Math.sin(w), c = Math.cos(w);
        p.body = [0, s * 0.42, c * 0.07];
        p.head = [c * 0.06, s * 0.3, -s * 0.1];
        p.right_arm = [-0.3 * s, 0, 1.35 + s * 0.75];
        p.left_arm = [0.3 * s, 0, -(1.35 - s * 0.75)];
        p.right_leg = [c * 0.2, 0, 0.08];
        p.left_leg = [-c * 0.2, 0, -0.08];
        p.bob = Math.abs(Math.sin(w)) * 0.9;
        break;
      }
      case "spin": {
        p.right_arm = [0, 0, 0.6 + Math.sin(t * 3) * 0.08];
        p.left_arm = [0, 0, -0.6 - Math.sin(t * 3) * 0.08];
        p.bob = Math.sin(t * 3.2) * 0.4;
        break;
      }
      default: { // idle
        const s = Math.sin(t * 1.5);
        p.head = [Math.sin(t * 0.7) * 0.04, Math.sin(t * 0.45) * 0.24, Math.sin(t * 0.6) * 0.025];
        p.body = [0, Math.sin(t * 0.35) * 0.045, 0];
        p.right_arm = [Math.sin(t * 1.1) * 0.035, 0, 0.065 + Math.sin(t * 1.1) * 0.028];
        p.left_arm = [Math.sin(t * 1.1 + 0.8) * 0.035, 0, -0.065 - Math.sin(t * 1.1 + 0.8) * 0.028];
        p.bob = s * 0.22;
      }
    }
    return p;
  }

  window.createSkinPreview = function (canvas, opts) {
    opts = opts || {};
    const hasPaint = typeof opts.onPaint === "function";
    const W = 360, H = 360;
    canvas.width = W; canvas.height = H;
    const vctx = canvas.getContext("2d");
    const frame = vctx.createImageData(W, H);
    const data = frame.data;
    const zbuf = new Float32Array(W * H);
    // Per-pixel texture index (1-based, 0 = background) of the last rendered
    // frame — used for exact pixel-accurate hit testing when painting in 3D.
    const pickBuf = hasPaint ? new Int32Array(W * H) : null;
    const tex = document.createElement("canvas");
    tex.width = SZ; tex.height = SZ;
    const tctx = tex.getContext("2d", { willReadFrequently: true });
    drawStarter(tctx);
    let texData = tctx.getImageData(0, 0, SZ, SZ).data;

    const st = {
      slim: false, anim: "idle", yaw: -0.5, pitch: -0.1,
      dragging: false, lastX: 0, lastY: 0, manualUntil: 0,
      painting: false, paintLast: -1, animT: 0,
      running: false, raf: 0, t0: performance.now(), lastFrame: performance.now(),
    };

    function setSkinCanvas(src) {
      tctx.clearRect(0, 0, SZ, SZ);
      tctx.imageSmoothingEnabled = false;
      try { tctx.drawImage(src, 0, 0, SZ, SZ); } catch (e) { /* ignore */ }
      texData = tctx.getImageData(0, 0, SZ, SZ).data;
    }

    const LIGHT = (() => { const v = [-0.35, -0.62, 0.7]; const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();

    function rasterTri(ax, ay, az, au, av, bx, by, bz, bu, bv, cx, cy, cz, cu, cv, shade) {
      const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
      const maxX = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
      const minY = Math.max(0, Math.floor(Math.min(ay, by, cy)));
      const maxY = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
      if (minX > maxX || minY > maxY) return;
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-6) return;
      const inv = 1 / area;

      for (let y = minY; y <= maxY; y++) {
        const py = y + 0.5;
        for (let x = minX; x <= maxX; x++) {
          const px = x + 0.5;
          const w0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) * inv;
          const w1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) * inv;
          const w2 = 1 - w0 - w1;
          if (w0 < -1e-5 || w1 < -1e-5 || w2 < -1e-5) continue;
          const z = w0 * az + w1 * bz + w2 * cz;
          const p = y * W + x;
          if (z <= zbuf[p] + 0.002) continue;
          const u = w0 * au + w1 * bu + w2 * cu;
          const v = w0 * av + w1 * bv + w2 * cv;
          const tx = Math.max(0, Math.min(SZ - 1, Math.floor(u)));
          const ty = Math.max(0, Math.min(SZ - 1, Math.floor(v)));
          const ti = (ty * SZ + tx) * 4;
          if (texData[ti + 3] < 128) continue;
          zbuf[p] = z;
          if (pickBuf) pickBuf[p] = ty * SZ + tx + 1;
          const di = p * 4;
          data[di] = texData[ti] * shade;
          data[di + 1] = texData[ti + 1] * shade;
          data[di + 2] = texData[ti + 2] * shade;
          data[di + 3] = 255;
        }
      }
    }

    function render(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - st.lastFrame) / 1000));
      st.lastFrame = now;
      // Freeze the pose while a brush stroke is active so the pixel under the
      // cursor stays the pixel being painted.
      if (!st.painting) st.animT += dt;
      const t = st.animT;

      if (!st.dragging && !st.painting && now > st.manualUntil) {
        st.yaw += dt * (st.anim === "spin" ? 2.6 : 0.42);
      }
      if (st.yaw > Math.PI * 2) st.yaw -= Math.PI * 2;

      data.fill(0);
      zbuf.fill(-1e9);
      if (pickBuf) pickBuf.fill(0);

      const pose = poseFor(st.anim, t);
      const parts = buildParts(st.slim);
      const cam = euler(st.pitch, st.yaw, 0);
      const scale = 8.7;
      const cx = W / 2, cy = H / 2 + 4;

      for (const part of parts) {
        const e = pose[part.id] || [0, 0, 0];
        const R = euler(e[0], e[1], e[2]);
        const world = (v) => {
          const l = apply3(R, v);
          return [l[0] + part.pivot[0], l[1] + part.pivot[1] + pose.bob, l[2] + part.pivot[2]];
        };
        for (const layer of part.layers) {
          const [w, h, d] = layer.size;
          const inf = layer.inflate || 0;
          const x0 = -w / 2 - inf, x1 = w / 2 + inf;
          const y0 = part.box[2] - inf, y1 = part.box[3] + inf;
          const z0 = -d / 2 - inf, z1 = d / 2 + inf;
          const rects = faceRects(layer.uv[0], layer.uv[1], w, h, d);
          for (const fd of FACE_DEFS) {
            const uvRect = fd.uv(rects);
            // skip fully off-texture faces (some slim layouts)
            if (uvRect[0] < 0 || uvRect[1] < 0 || uvRect[0] + uvRect[2] > SZ + 0.01 || uvRect[1] + uvRect[3] > SZ + 0.01) continue;
            const corners = faceCorners(fd.key, x0, x1, y0, y1, z0, z1);
            const wn = apply3(R, fd.n);
            const cn = apply3(cam, wn);
            const dot = cn[0] * LIGHT[0] + cn[1] * LIGHT[1] + cn[2] * LIGHT[2];
            const shade = 0.7 + 0.34 * Math.max(0, dot);
            const pts = [];
            for (const c of corners) {
              const wv = world(c);
              const cv = apply3(cam, wv);
              pts.push([cx + cv[0] * scale, cy + (cv[1] + 4) * scale, cv[2]]);
            }
            const [u, v, uw, vh] = uvRect;
            const u0 = u, v0 = v, u1 = u + uw, v1 = v + vh;
            // tl,tr,br,bl -> two triangles
            const A = pts[0], B = pts[1], C = pts[2], D = pts[3];
            rasterTri(A[0], A[1], A[2], u0, v0, B[0], B[1], B[2], u1, v0, C[0], C[1], C[2], u1, v1, shade);
            rasterTri(A[0], A[1], A[2], u0, v0, C[0], C[1], C[2], u1, v1, D[0], D[1], D[2], u0, v1, shade);
          }
        }
      }

      vctx.putImageData(frame, 0, 0);
    }

    function loop(now) {
      if (!st.running) return;
      render(now);
      st.raf = requestAnimationFrame(loop);
    }

    function texAt(e) {
      if (!pickBuf) return -1;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return -1;
      const x = Math.floor((e.clientX - r.left) * (W / r.width));
      const y = Math.floor((e.clientY - r.top) * (H / r.height));
      if (x < 0 || y < 0 || x >= W || y >= H) return -1;
      return pickBuf[y * W + x] - 1;
    }
    function emitPaint(kind, ti) {
      if (!hasPaint || ti < 0) return;
      opts.onPaint(kind, ti % SZ, Math.floor(ti / SZ));
    }
    function beginOrbit(e) {
      st.dragging = true;
      st.lastX = e.clientX; st.lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (hasPaint) canvas.style.cursor = "grabbing";
    }
    function endPaint(e) {
      if (!st.painting) return;
      st.painting = false;
      st.paintLast = -1;
      st.manualUntil = performance.now() + 5000;
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      canvas.style.cursor = "crosshair";
      if (hasPaint) opts.onPaint("up");
    }
    function stopDrag(e) {
      if (!st.dragging) return;
      st.dragging = false;
      st.manualUntil = performance.now() + 4200;
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (hasPaint) canvas.style.cursor = "grab";
    }

    canvas.addEventListener("contextmenu", (e) => { if (hasPaint) e.preventDefault(); });
    canvas.addEventListener("pointerdown", (e) => {
      // Right button, Shift or Alt always rotates the model.
      if (e.button === 2 || e.altKey || e.shiftKey) { e.preventDefault(); beginOrbit(e); return; }
      if (e.button !== 0) return;
      if (hasPaint) {
        const ti = texAt(e);
        if (ti >= 0) {
          e.preventDefault();
          const tool = (typeof opts.getTool === "function" ? opts.getTool() : "pencil") || "pencil";
          if (tool === "fill") { emitPaint("fill", ti); return; }
          if (tool === "pick") { emitPaint("pick", ti); return; }
          st.painting = true;
          st.paintLast = ti;
          st.manualUntil = performance.now() + 60000;
          try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          canvas.style.cursor = "crosshair";
          emitPaint("down", ti);
          return;
        }
      }
      beginOrbit(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (st.painting) {
        const ti = texAt(e);
        if (ti >= 0 && ti !== st.paintLast) {
          st.paintLast = ti;
          emitPaint("move", ti);
        }
        return;
      }
      if (st.dragging) {
        const dx = e.clientX - st.lastX, dy = e.clientY - st.lastY;
        st.lastX = e.clientX; st.lastY = e.clientY;
        st.yaw += dx * 0.013;
        st.pitch = Math.max(-0.65, Math.min(0.45, st.pitch + dy * 0.006));
        return;
      }
      if (hasPaint) canvas.style.cursor = texAt(e) >= 0 ? "crosshair" : "grab";
    });
    const endPointer = (e) => {
      if (st.painting) { endPaint(e); return; }
      stopDrag(e);
    };
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);

    const api = {
      setSkinCanvas,
      setSlim(b) { st.slim = !!b; if (!st.running) render(performance.now()); },
      setAnim(a) { st.anim = a || "idle"; },
      setYaw(y) { st.yaw = y; },
      isPainting() { return st.painting; },
      start() {
        if (st.running) return;
        st.running = true;
        st.lastFrame = performance.now();
        st.raf = requestAnimationFrame(loop);
      },
      stop() {
        st.running = false;
        if (st.raf) cancelAnimationFrame(st.raf);
        st.raf = 0;
      },
      renderOnce() { render(performance.now()); },
    };
    if (hasPaint) canvas.style.cursor = "grab";
    render(performance.now());
    return api;
  };

  window.ZenithSkinTemplate = { makeStarterCanvas, faceRects };
})();
