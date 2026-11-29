(() => {
  const canvas = document.getElementById('game-canvas');
  const engine = new BABYLON.Engine(canvas, true, { stencil: true, preserveDrawingBuffer: true });
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.55, 0.62, 0.57, 1);
  scene.collisionsEnabled = true;

  const camera = new BABYLON.UniversalCamera('player', new BABYLON.Vector3(0, 2.2, -10), scene);
  camera.setTarget(new BABYLON.Vector3(0, 1.6, 0));
  camera.attachControl(canvas, true);
  camera.keysUp = [87, 38];
  camera.keysDown = [83, 40];
  camera.keysLeft = [65, 37];
  camera.keysRight = [68, 39];
  camera.speed = 0.34;
  camera.angularSensibility = 2500;
  camera.inertia = 0.72;
  camera.minZ = 0.1;
  camera.checkCollisions = true;
  camera.applyGravity = true;
  camera.ellipsoid = new BABYLON.Vector3(0.45, 0.9, 0.45);
  scene.gravity = new BABYLON.Vector3(0, -0.22, 0);

  const sky = new BABYLON.HemisphericLight('sky', new BABYLON.Vector3(0.25, 1, -0.3), scene);
  sky.intensity = 0.82;
  sky.groundColor = new BABYLON.Color3(0.36, 0.34, 0.29);
  const sun = new BABYLON.DirectionalLight('sun', new BABYLON.Vector3(-0.45, -1, 0.35), scene);
  sun.position = new BABYLON.Vector3(12, 18, -8);
  sun.intensity = 1.15;

  const groundMat = new BABYLON.StandardMaterial('ground-material', scene);
  groundMat.diffuseColor = new BABYLON.Color3(0.38, 0.43, 0.37);
  groundMat.specularColor = new BABYLON.Color3(0.03, 0.03, 0.03);
  const ground = BABYLON.MeshBuilder.CreateGround('ground', { width: 180, height: 180, subdivisions: 2 }, scene);
  ground.material = groundMat;
  ground.checkCollisions = true;
  ground.isPickable = true;
  ground.metadata = { ground: true };

  const gridMat = new BABYLON.StandardMaterial('grid-material', scene);
  gridMat.diffuseColor = new BABYLON.Color3(0.59, 0.64, 0.54);
  gridMat.emissiveColor = new BABYLON.Color3(0.15, 0.17, 0.13);
  gridMat.alpha = 0.18;
  for (let i = -10; i <= 10; i++) {
    const xLine = BABYLON.MeshBuilder.CreateBox(`grid-x-${i}`, { width: 20, height: 0.009, depth: 0.012 }, scene);
    xLine.position.set(0, 0.009, i);
    xLine.material = gridMat;
    xLine.isPickable = false;
    const zLine = BABYLON.MeshBuilder.CreateBox(`grid-z-${i}`, { width: 0.012, height: 0.009, depth: 20 }, scene);
    zLine.position.set(i, 0.009, 0);
    zLine.material = gridMat;
    zLine.isPickable = false;
  }

  const materials = {
    wood: { label: 'Wood sheet', color: '#b5784a', size: [2, 0.2, 1.2], shape: 'box' },
    brick: { label: 'Brick', color: '#a94e37', size: [0.8, 0.45, 0.45], shape: 'box' },
    brickSlab: { label: 'Brick slab', color: '#bd6951', size: [1.4, 0.18, 0.8], shape: 'box' },
    stone: { label: 'Rock', color: '#727b76', size: [0.85, 0.68, 0.75], shape: 'rock' },
    stoneBrick: { label: 'Stone brick', color: '#92988e', size: [0.8, 0.45, 0.45], shape: 'box' },
    stoneSlab: { label: 'Stone brick slab', color: '#a2a79c', size: [1.4, 0.18, 0.8], shape: 'box' },
    smoothStone: { label: 'Smooth stone', color: '#c2c2b5', size: [0.8, 0.45, 0.45], shape: 'box' },
    metal: { label: 'Metal sheet', color: '#586e72', size: [1.8, 0.15, 1.1], shape: 'box' },
    glass: { label: 'Glass', color: '#8dd2c9', size: [1.25, 1, 0.12], shape: 'box', alpha: 0.5 },
    notGate: { label: 'NOT gate', color: '#d8a64d', size: [0.85, 0.55, 0.28], shape: 'box' },
    andGate: { label: 'AND gate', color: '#64a9a2', size: [0.85, 0.55, 0.28], shape: 'box' },
    orGate: { label: 'OR gate', color: '#8589bd', size: [0.85, 0.55, 0.28], shape: 'box' },
    xorGate: { label: 'XOR gate', color: '#cc769e', size: [0.85, 0.55, 0.28], shape: 'box' },
    latch: { label: 'Latch', color: '#9b7ac4', size: [0.85, 0.65, 0.32], shape: 'box' },
    motor: { label: 'Motor', color: '#85918b', size: [0.65, 0.7, 0.65], shape: 'cylinder' },
    piston: { label: 'Piston', color: '#b5784a', size: [0.55, 0.9, 0.55], shape: 'cylinder' },
    bulbAmber: { label: 'Amber lightbulb', color: '#ffc15c', size: [0.52, 0.65, 0.52], shape: 'sphere', emissive: '#ffb338' },
    bulbBlue: { label: 'Blue lightbulb', color: '#79baff', size: [0.52, 0.65, 0.52], shape: 'sphere', emissive: '#3e8eff' },
    bulbGreen: { label: 'Green lightbulb', color: '#b3ed78', size: [0.52, 0.65, 0.52], shape: 'sphere', emissive: '#91df4c' },
    flatLight: { label: 'Flat light', color: '#ffe6a2', size: [1.1, 0.12, 0.65], shape: 'box', emissive: '#ffeaa7' },
    lightStrip: { label: 'Light strip', color: '#fff0bd', size: [1.8, 0.1, 0.18], shape: 'box', emissive: '#ffe8a0' }
  };
  const palette = ['#d77b56', '#e3b657', '#94b76b', '#64a9a2', '#8589bd', '#cc769e', '#e6ded0'];
  const blocks = new Map();
  const bonds = new Map();
  const bondMeshes = new Map();
  let nextBlockId = 1;
  let nextBondId = 1;
  let activeMode = 'build';
  let activeTool = 'place';
  let connectionStart = null;
  let moveSelection = null;
  let rotation = 0;
  let started = false;
  let toastTimer;

  const get = (id) => document.getElementById(id);
  const toast = (message) => {
    const node = get('toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 2200);
  };
  const updateCounts = () => {
    get('piece-count').textContent = String(blocks.size);
    get('bond-count').textContent = String(bonds.size);
  };

  function makeBlock(kind, position, saved = {}) {
    const spec = materials[kind] || materials.brick;
    let mesh;
    if (spec.shape === 'rock') {
      mesh = BABYLON.MeshBuilder.CreatePolyhedron(`piece-${nextBlockId}`, { type: 1, size: 0.7 }, scene);
      mesh.scaling.set(1.15, 0.85, 1);
    } else if (spec.shape === 'cylinder') {
      mesh = BABYLON.MeshBuilder.CreateCylinder(`piece-${nextBlockId}`, {
        height: spec.size[1], diameter: Math.max(spec.size[0], spec.size[2]), tessellation: 12
      }, scene);
    } else if (spec.shape === 'sphere') {
      mesh = BABYLON.MeshBuilder.CreateSphere(`piece-${nextBlockId}`, {
        diameter: Math.max(spec.size[0], spec.size[1], spec.size[2]), segments: 12
      }, scene);
      mesh.scaling.set(spec.size[0] / spec.size[1], 1, spec.size[2] / spec.size[1]);
    } else {
      mesh = BABYLON.MeshBuilder.CreateBox(`piece-${nextBlockId}`, { width: spec.size[0], height: spec.size[1], depth: spec.size[2] }, scene);
    }
    let id = saved.id;
    if (!id) {
      do { id = `piece-${nextBlockId++}`; } while (blocks.has(id));
    } else {
      nextBlockId++;
    }
    mesh.name = id;
    mesh.position.copyFrom(position);
    mesh.rotation.y = saved.rotation ?? rotation;
    if (saved.scale) mesh.scaling.set(saved.scale[0], saved.scale[1], saved.scale[2]);
    mesh.checkCollisions = true;
    mesh.isPickable = true;
    mesh.metadata = { blockId: id, kind, color: saved.color || spec.color };
    const mat = new BABYLON.StandardMaterial(`${id}-material`, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(mesh.metadata.color);
    mat.specularColor = new BABYLON.Color3(0.12, 0.12, 0.12);
    if (spec.emissive) mat.emissiveColor = BABYLON.Color3.FromHexString(spec.emissive);
    if (spec.alpha) {
      mat.alpha = spec.alpha;
      mat.backFaceCulling = false;
    }
    mesh.material = mat;
    blocks.set(id, mesh);
    updateCounts();
    return mesh;
  }

  function blockFromPick(pick) {
    const mesh = pick?.pickedMesh;
    return mesh && mesh.metadata?.blockId ? mesh : null;
  }

  function pickCenter() {
    return scene.pick(canvas.clientWidth / 2, canvas.clientHeight / 2, (mesh) => mesh.isPickable && (mesh.metadata?.blockId || mesh.metadata?.ground));
  }

  function targetPosition(pick) {
    if (pick?.hit && pick.pickedPoint) {
      const normal = pick.getNormal(true) || BABYLON.Vector3.Up();
      const size = materials[get('material-picker').value].size;
      const half = Math.max(size[0], size[1], size[2]) / 2;
      const p = pick.pickedPoint.add(normal.scale(half + 0.03));
      return new BABYLON.Vector3(Math.round(p.x * 2) / 2, Math.max(0.25, Math.round(p.y * 2) / 2), Math.round(p.z * 2) / 2);
    }
    const direction = camera.getDirection(BABYLON.Axis.Z).normalize();
    const p = camera.position.add(direction.scale(5));
    return new BABYLON.Vector3(Math.round(p.x * 2) / 2, Math.max(0.25, Math.round(p.y * 2) / 2), Math.round(p.z * 2) / 2);
  }

  function placeBlock() {
    const pick = pickCenter();
    makeBlock(get('material-picker').value, targetPosition(pick));
    toast(`${materials[get('material-picker').value].label.toUpperCase()} PLACED`);
  }

  function makeBond(a, b, type) {
    const id = `bond-${nextBondId++}`;
    const start = a.position.clone();
    const end = b.position.clone();
    const delta = end.subtract(start);
    const center = start.add(end).scale(0.5);
    const beam = BABYLON.MeshBuilder.CreateBox(id, {
      width: type === 'cement' ? 0.12 : 0.07,
      height: type === 'cement' ? 0.12 : 0.07,
      depth: delta.length()
    }, scene);
    beam.position.copyFrom(center);
    beam.lookAt(end);
    beam.isPickable = false;
    const mat = new BABYLON.StandardMaterial(`${id}-material`, scene);
    mat.diffuseColor = type === 'weld' ? new BABYLON.Color3(1, 0.51, 0.19) : new BABYLON.Color3(0.78, 0.75, 0.65);
    mat.emissiveColor = type === 'weld' ? new BABYLON.Color3(0.3, 0.08, 0.01) : new BABYLON.Color3(0.06, 0.06, 0.04);
    if (type === 'glue') mat.alpha = 0.15;
    beam.material = mat;
    bondMeshes.set(id, beam);
    bonds.set(id, { id, a: a.metadata.blockId, b: b.metadata.blockId, type });
    updateCounts();
  }

  function connectBlock(target) {
    if (!target) {
      toast('AIM AT A PIECE TO CONNECT');
      return;
    }
    if (!connectionStart) {
      connectionStart = target;
      target.material.emissiveColor = new BABYLON.Color3(0.16, 0.23, 0.08);
      get('aim-label').textContent = 'NOW SELECT A SECOND PIECE';
      toast('FIRST PIECE SELECTED');
      return;
    }
    connectionStart.material.emissiveColor = BABYLON.Color3.Black();
    if (connectionStart === target) {
      connectionStart = null;
      get('aim-label').textContent = 'READY TO CONNECT';
      return;
    }
    const type = get('bond-picker').value;
    const kindA = connectionStart.metadata.kind;
    const kindB = target.metadata.kind;
    const masonry = ['stone', 'stoneBrick', 'stoneSlab', 'smoothStone', 'brick', 'brickSlab'];
    if (type === 'nail' && (masonry.includes(kindA) || masonry.includes(kindB))) {
      connectionStart = null;
      toast('NAILS CAN’T PIERCE BRICK OR STONE');
      return;
    }
    if (type === 'weld' && (kindA !== 'metal' || kindB !== 'metal')) {
      connectionStart = null;
      toast('WELDING ONLY WORKS ON METAL');
      return;
    }
    const first = connectionStart;
    connectionStart = null;
    get('aim-label').textContent = 'READY TO CONNECT';
    const distance = BABYLON.Vector3.Distance(first.position, target.position);
    if (distance > 8) {
      toast('PIECES ARE TOO FAR APART');
      return;
    }
    if (type === 'cement') {
      get('aim-label').textContent = 'CEMENT CURING · 15S';
      toast('CEMENT PLACED · CURING FOR 15 SECONDS');
      setTimeout(() => {
        if (!blocks.has(first.metadata.blockId) || !blocks.has(target.metadata.blockId)) {
          get('aim-label').textContent = 'READY TO CONNECT';
          return;
        }
        makeBond(first, target, type);
        get('aim-label').textContent = 'READY TO CONNECT';
        toast('CEMENT CURED · CONNECTION SET');
      }, 15000);
      return;
    }
    makeBond(first, target, type);
    toast(`${type.toUpperCase()} CONNECTION SET`);
  }

  function removeBlock(block, tool = 'hammer') {
    if (!block) {
      toast('AIM AT A PIECE');
      return;
    }
    const id = block.metadata.blockId;
    const kind = block.metadata.kind;
    for (const [bondId, bond] of bonds) {
      if (bond.a === id || bond.b === id) {
        bonds.delete(bondId);
        bondMeshes.get(bondId)?.dispose();
        bondMeshes.delete(bondId);
      }
    }
    blocks.delete(id);
    block.material?.dispose();
    block.dispose();
    updateCounts();
    if (tool === 'blaster') blastEffect(block.position);
    toast(`${materials[kind].label.toUpperCase()} DESTROYED`);
  }

  function blastEffect(position) {
    const flash = BABYLON.MeshBuilder.CreateSphere('blast-flash', { diameter: 0.4, segments: 8 }, scene);
    flash.position.copyFrom(position);
    const mat = new BABYLON.StandardMaterial('blast-material', scene);
    mat.emissiveColor = new BABYLON.Color3(1, 0.35, 0.1);
    flash.material = mat;
    const animation = new BABYLON.Animation('blast-scale', 'scaling', 30, BABYLON.Animation.ANIMATIONTYPE_VECTOR3);
    animation.setKeys([{ frame: 0, value: new BABYLON.Vector3(0.2, 0.2, 0.2) }, { frame: 8, value: new BABYLON.Vector3(3, 3, 3) }]);
    flash.animations = [animation];
    scene.beginAnimation(flash, 0, 8, false, 1, () => { flash.dispose(); mat.dispose(); });
  }

  function doMove(block) {
    if (moveSelection && block === moveSelection) {
      moveSelection.material.emissiveColor = BABYLON.Color3.Black();
      moveSelection = null;
      toast('MOVE CANCELED');
      return;
    }
    if (!moveSelection) {
      if (!block) {
        toast('SELECT A PIECE TO MOVE');
        return;
      }
      moveSelection = block;
      moveSelection.material.emissiveColor = new BABYLON.Color3(0.12, 0.18, 0.06);
      toast('PIECE SELECTED · CLICK A NEW SPOT');
      return;
    }
    moveSelection.position.copyFrom(targetPosition(pickCenter()));
    moveSelection.material.emissiveColor = BABYLON.Color3.Black();
    moveSelection = null;
    toast('PIECE MOVED');
  }

  function performAction() {
    const block = blockFromPick(pickCenter());
    if (activeMode === 'destroy') {
      removeBlock(block, activeTool);
      return;
    }
    if (activeTool === 'place') placeBlock();
    else if (activeTool === 'connect') connectBlock(block);
    else if (activeTool === 'move') doMove(block);
    else if (activeTool === 'paint') {
      if (!block) return toast('AIM AT A PIECE TO PAINT');
      const color = get('paint-color').value;
      block.metadata.color = color;
      block.material.diffuseColor = BABYLON.Color3.FromHexString(color);
      toast('FRESH COAT');
    }
  }

  function setMode(mode) {
    activeMode = mode;
    activeTool = mode === 'build' ? 'place' : 'hammer';
    connectionStart = null;
    moveSelection = null;
    get('build-mode').classList.toggle('active', mode === 'build');
    get('destroy-mode').classList.toggle('active', mode === 'destroy');
    document.querySelectorAll('.tool-button').forEach((button) => {
      const isDestroy = button.classList.contains('destroy-tool');
      button.style.display = (mode === 'destroy') === isDestroy ? 'grid' : 'none';
      button.classList.toggle('active', button.dataset.tool === activeTool);
    });
    get('material-picker').parentElement.style.display = mode === 'build' ? 'flex' : 'none';
    get('bond-picker').parentElement.style.display = mode === 'build' && activeTool === 'connect' ? 'flex' : 'none';
    get('paint-color').parentElement.style.display = mode === 'build' && activeTool === 'paint' ? 'flex' : 'none';
    get('dock-tip').innerHTML = mode === 'build' ? '<span class="tip-dot"></span> CLICK TO PLACE <span class="tip-sep">·</span> SCROLL TO ROTATE' : '<span class="tip-dot" style="background:var(--orange)"></span> AIM AT A PIECE <span class="tip-sep">·</span> CLICK TO DESTROY';
    get('aim-label').textContent = mode === 'build' ? 'READY TO BUILD' : 'READY TO DEMOLISH';
  }

  function selectTool(tool) {
    activeTool = tool;
    document.querySelectorAll('.tool-button').forEach((button) => button.classList.toggle('active', button.dataset.tool === tool));
    connectionStart = null;
    moveSelection = null;
    get('bond-picker').parentElement.style.display = tool === 'connect' ? 'flex' : 'none';
    get('paint-color').parentElement.style.display = tool === 'paint' ? 'flex' : 'none';
    const tips = { place: 'CLICK TO PLACE', connect: 'CLICK TWO PIECES TO CONNECT', move: 'SELECT A PIECE, THEN CLICK TO MOVE', paint: 'CLICK A PIECE TO PAINT', hammer: 'AIM AT A PIECE · CLICK TO SMASH', blaster: 'AIM AT A PIECE · CLICK TO BLAST' };
    get('dock-tip').innerHTML = `<span class="tip-dot"${activeMode === 'destroy' ? ' style="background:var(--orange)"' : ''}></span> ${tips[tool]} <span class="tip-sep">·</span> SCROLL TO ROTATE`;
    get('aim-label').textContent = tool === 'connect' ? 'READY TO CONNECT' : tool === 'move' ? 'READY TO MOVE' : tool === 'paint' ? 'READY TO PAINT' : tool === 'place' ? 'READY TO BUILD' : 'READY TO DEMOLISH';
  }

  function saveBuild() {
    const data = {
      name: "Matt's Cool Game build",
      version: 1,
      pieces: [...blocks.values()].map((mesh) => ({
        id: mesh.metadata.blockId, kind: mesh.metadata.kind,
        position: [mesh.position.x, mesh.position.y, mesh.position.z],
        rotation: mesh.rotation.y, scale: [mesh.scaling.x, mesh.scaling.y, mesh.scaling.z],
        color: mesh.metadata.color
      })),
      connections: [...bonds.values()]
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'matt-cool-game-build.json';
    link.click();
    URL.revokeObjectURL(link.href);
    toast('BUILD SAVED AS JSON');
  }

  function loadBuild(data) {
    if (!data || !Array.isArray(data.pieces) || !Array.isArray(data.connections)) throw new Error('This file is not a valid build.');
    for (const block of blocks.values()) {
      block.material?.dispose();
      block.dispose();
    }
    for (const mesh of bondMeshes.values()) mesh.dispose();
    blocks.clear();
    bonds.clear();
    bondMeshes.clear();
    nextBlockId = 1;
    nextBondId = 1;
    for (const item of data.pieces) {
      if (!materials[item.kind] || !Array.isArray(item.position) || item.position.length !== 3) continue;
      makeBlock(item.kind, new BABYLON.Vector3(...item.position), item);
    }
    const byId = new Map([...blocks.values()].map((block) => [block.metadata.blockId, block]));
    for (const bond of data.connections) {
      const a = byId.get(bond.a), b = byId.get(bond.b);
      if (a && b && ['cement', 'nail', 'glue', 'weld'].includes(bond.type)) makeBond(a, b, bond.type);
    }
    updateCounts();
    toast(`BUILD LOADED · ${blocks.size} PIECES`);
  }

  get('start-button').addEventListener('click', () => {
    started = true;
    get('intro-card').classList.add('started');
    canvas.focus({ preventScroll: true });
    toast('WASD TO MOVE · MOVE MOUSE TO LOOK');
  });
  function toggleMouseLock() {
    if (document.pointerLockElement) document.exitPointerLock();
    else if (started) canvas.requestPointerLock?.();
    else toast('JUMP IN FIRST TO LOCK THE MOUSE');
  }
  get('mouse-unlock').addEventListener('click', toggleMouseLock);
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === canvas;
    get('mouse-unlock').innerHTML = locked ? 'UNLOCK MOUSE <kbd>ESC / U</kbd>' : 'LOCK MOUSE <kbd>U</kbd>';
    get('mouse-unlock').classList.toggle('mouse-free', !locked);
  });
  get('build-mode').addEventListener('click', () => setMode('build'));
  get('destroy-mode').addEventListener('click', () => setMode('destroy'));
  document.querySelectorAll('.tool-button').forEach((button) => button.addEventListener('click', () => selectTool(button.dataset.tool)));
  canvas.addEventListener('click', (event) => {
    canvas.focus({ preventScroll: true });
    performAction(event);
  });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    rotation += Math.sign(event.deltaY) * Math.PI / 8;
  }, { passive: false });
  window.addEventListener('keydown', (event) => {
    if (event.repeat || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
    if (event.code === 'KeyU') toggleMouseLock();
    if (event.code === 'Digit1') selectTool(activeMode === 'build' ? 'place' : 'hammer');
    if (event.code === 'Digit2') selectTool(activeMode === 'build' ? 'connect' : 'blaster');
    if (event.code === 'Digit3' && activeMode === 'build') selectTool('move');
    if (event.code === 'Digit4' && activeMode === 'build') selectTool('paint');
    if (event.code === 'KeyR') rotation += Math.PI / 4;
  });
  get('save-button').addEventListener('click', saveBuild);
  get('load-button').addEventListener('click', () => get('file-picker').click());
  get('file-picker').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try { loadBuild(JSON.parse(await file.text())); }
    catch (error) { toast(error.message || 'COULD NOT LOAD BUILD'); }
    event.target.value = '';
  });
  get('help-button').addEventListener('click', () => { get('help-modal').hidden = false; });
  get('close-help').addEventListener('click', () => { get('help-modal').hidden = true; });
  get('got-it').addEventListener('click', () => { get('help-modal').hidden = true; });

  const preview = BABYLON.MeshBuilder.CreateBox('preview', { size: 1 }, scene);
  preview.isPickable = false;
  preview.visibility = 0.24;
  const previewMaterial = new BABYLON.StandardMaterial('preview-material', scene);
  previewMaterial.diffuseColor = new BABYLON.Color3(0.7, 0.9, 0.45);
  previewMaterial.alpha = 0.46;
  preview.material = previewMaterial;
  scene.onBeforeRenderObservable.add(() => {
    const isPlace = activeMode === 'build' && activeTool === 'place';
    preview.setEnabled(isPlace);
    if (isPlace) {
      const spec = materials[get('material-picker').value];
      preview.scaling.set(...spec.size);
      preview.position.copyFrom(targetPosition(pickCenter()));
      preview.rotation.y = rotation;
    }
    const target = blockFromPick(pickCenter());
    get('aim-label').textContent = target
      ? `${materials[target.metadata.kind].label.toUpperCase()} · ${activeMode === 'destroy' ? 'READY TO DESTROY' : activeTool.toUpperCase()}`
      : activeMode === 'destroy' ? 'READY TO DEMOLISH' : activeTool === 'place' ? 'READY TO BUILD' : `READY TO ${activeTool.toUpperCase()}`;
  });

  engine.runRenderLoop(() => scene.render());
  window.addEventListener('resize', () => engine.resize());
  setMode('build');
})();
