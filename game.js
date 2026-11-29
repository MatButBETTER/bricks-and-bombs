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
  camera.speed = 0.35;
  camera.angularSensibility = 2000;
  camera.inertia = 0.72;
  camera.minZ = 0.1;
  camera.checkCollisions = true;
  camera.applyGravity = false;
  camera.ellipsoid = new BABYLON.Vector3(0.45, 0.9, 0.45);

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
    lever: { label: 'Lever', color: '#d68a4b', size: [0.65, 0.18, 0.45], shape: 'lever' },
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
  const bondAnchors = new Map();
  const pendingConnections = new Map();
  let nextBlockId = 1;
  let nextBondId = 1;
  let activeMode = 'build';
  let activeTool = 'place';
  let connectionStart = null;
  let moveSelection = null;
  let rotation = 0;
  let started = false;
  let crouching = false;
  let grounded = false;
  let verticalVelocity = 0;
  let lookSensitivity = 1;
  let moveSpeed = 1;
  let toastTimer;
  const debris = [];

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
    if (spec.shape === 'lever') {
      mesh = BABYLON.MeshBuilder.CreateBox(`piece-${nextBlockId}`, { width: spec.size[0], height: spec.size[1], depth: spec.size[2] }, scene);
    } else if (spec.shape === 'rock') {
      mesh = BABYLON.MeshBuilder.CreatePolyhedron(`piece-${nextBlockId}`, { type: 1, size: 0.7 }, scene);
      mesh.scaling.set(spec.size[0] / 1.4, spec.size[1] / 1.4, spec.size[2] / 1.4);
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
    mesh.metadata = {
      blockId: id,
      kind,
      color: saved.color || spec.color,
      logicValue: saved.logicValue ?? (kind === 'lever' ? false : false),
      logicPrev: false,
      leverHandle: null
    };
    const mat = new BABYLON.StandardMaterial(`${id}-material`, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(mesh.metadata.color);
    mat.specularColor = new BABYLON.Color3(0.12, 0.12, 0.12);
    if (spec.emissive) mat.emissiveColor = BABYLON.Color3.FromHexString(spec.emissive);
    if (spec.alpha) {
      mat.alpha = spec.alpha;
      mat.backFaceCulling = false;
    }
    mesh.material = mat;
    if (kind === 'lever') {
      const handle = BABYLON.MeshBuilder.CreateBox(`${id}-handle`, { width: 0.09, height: 0.42, depth: 0.09 }, scene);
      handle.parent = mesh;
      handle.position.set(0, 0.25, 0);
      handle.rotation.z = -0.65;
      const handleMat = mat.clone(`${id}-handle-material`);
      handleMat.diffuseColor = new BABYLON.Color3(0.24, 0.28, 0.26);
      handleMat.emissiveColor = new BABYLON.Color3(0.04, 0.03, 0.01);
      handle.material = handleMat;
      handle.isPickable = false;
      mesh.metadata.leverHandle = handle;
    }
    blocks.set(id, mesh);
    updateCounts();
    return mesh;
  }

  function blockFromPick(pick) {
    let mesh = pick?.pickedMesh;
    if (mesh?.parent instanceof BABYLON.AbstractMesh && mesh.parent.metadata?.blockId) mesh = mesh.parent;
    return mesh && mesh.metadata?.blockId ? mesh : null;
  }

  function pickCenter() {
    return scene.pick(canvas.clientWidth / 2, canvas.clientHeight / 2, (mesh) => mesh.isPickable && (mesh.metadata?.blockId || mesh.metadata?.ground));
  }

  function blockHalfExtent(kind, normal, yaw) {
    const [width, height, depth] = materials[kind].size;
    const spec = materials[kind];
    if (spec.shape === 'cylinder') {
      const radius = Math.max(width, depth) / 2;
      return Math.abs(normal.x) * radius + Math.abs(normal.y) * height / 2 + Math.abs(normal.z) * radius;
    }
    if (spec.shape === 'sphere') {
      const rx = width / 2, ry = height / 2, rz = depth / 2;
      return Math.sqrt((rx * normal.x) ** 2 + (ry * normal.y) ** 2 + (rz * normal.z) ** 2);
    }
    const cosine = Math.cos(yaw), sine = Math.sin(yaw);
    const xAxis = new BABYLON.Vector3(cosine, 0, -sine);
    const zAxis = new BABYLON.Vector3(sine, 0, cosine);
    return Math.abs(BABYLON.Vector3.Dot(normal, xAxis)) * width / 2
      + Math.abs(normal.y) * height / 2
      + Math.abs(BABYLON.Vector3.Dot(normal, zAxis)) * depth / 2;
  }

  function targetPosition(pick, kind = get('material-picker').value, yaw = rotation) {
    if (pick?.hit && pick.pickedPoint) {
      const normal = pick.getNormal(true) || BABYLON.Vector3.Up();
      const p = pick.pickedPoint.add(normal.scale(blockHalfExtent(kind, normal, yaw) + 0.002));
      return new BABYLON.Vector3(
        Math.round(p.x * 20) / 20,
        Math.max(materials[kind].size[1] / 2, Math.round(p.y * 20) / 20),
        Math.round(p.z * 20) / 20
      );
    }
    const direction = camera.getDirection(BABYLON.Axis.Z).normalize();
    const p = camera.position.add(direction.scale(5));
    return new BABYLON.Vector3(
      Math.round(p.x * 20) / 20,
      Math.max(materials[kind].size[1] / 2, Math.round(p.y * 20) / 20),
      Math.round(p.z * 20) / 20
    );
  }

  function worldHalfExtents(kind, yaw, scale = [1, 1, 1]) {
    const [width, height, depth] = materials[kind].size;
    const cosine = Math.abs(Math.cos(yaw)), sine = Math.abs(Math.sin(yaw));
    const shape = materials[kind].shape;
    const actualWidth = shape === 'cylinder' ? Math.max(width, depth) : shape === 'sphere' ? width : width;
    const actualDepth = shape === 'cylinder' ? actualWidth : shape === 'sphere' ? depth : depth;
    const actualHeight = shape === 'sphere' ? height : height;
    return new BABYLON.Vector3(
      (actualWidth * Math.abs(scale[0]) * cosine + actualDepth * Math.abs(scale[2]) * sine) / 2,
      actualHeight * Math.abs(scale[1]) / 2,
      (actualWidth * Math.abs(scale[0]) * sine + actualDepth * Math.abs(scale[2]) * cosine) / 2
    );
  }

  function hasBuildSpace(kind, position, yaw) {
    const candidate = worldHalfExtents(kind, yaw);
    for (const piece of blocks.values()) {
      const other = worldHalfExtents(piece.metadata.kind, piece.rotation.y, [piece.scaling.x, piece.scaling.y, piece.scaling.z]);
      if (Math.abs(position.x - piece.position.x) < candidate.x + other.x - 0.002
        && Math.abs(position.y - piece.position.y) < candidate.y + other.y - 0.002
        && Math.abs(position.z - piece.position.z) < candidate.z + other.z - 0.002) return false;
    }
    return true;
  }

  function findFreePosition(kind, position, yaw) {
    if (hasBuildSpace(kind, position, yaw)) return position;
    for (let ring = 1; ring <= 24; ring++) {
      for (let x = -ring; x <= ring; x++) {
        for (let z = -ring; z <= ring; z++) {
          if (Math.max(Math.abs(x), Math.abs(z)) !== ring) continue;
          const candidate = position.add(new BABYLON.Vector3(x * 0.05, 0, z * 0.05));
          if (hasBuildSpace(kind, candidate, yaw)) return candidate;
        }
      }
    }
    return null;
  }

  function placeBlock() {
    const pick = pickCenter();
    const kind = get('material-picker').value;
    const position = findFreePosition(kind, targetPosition(pick, kind, rotation), rotation);
    if (!position) return toast('NO ROOM HERE · TRY ANOTHER SPOT');
    makeBlock(kind, position);
    toast(`${materials[get('material-picker').value].label.toUpperCase()} PLACED`);
  }

  function contactPoints(a, b) {
    const difference = b.position.subtract(a.position);
    const direction = difference.lengthSquared() > 0.001 ? difference.normalize() : BABYLON.Vector3.Up();
    const aPoint = a.position.add(direction.scale(blockHalfExtent(a.metadata.kind, direction, a.rotation.y)));
    const bPoint = b.position.subtract(direction.scale(blockHalfExtent(b.metadata.kind, direction, b.rotation.y)));
    return [aPoint, bPoint];
  }

  function bondStrength(a, b, type) {
    const strengths = { cement: 100, nail: 65, glue: 70, weld: 130 };
    const metal = a.metadata.kind === 'metal' || b.metadata.kind === 'metal';
    const masonry = ['brick', 'brickSlab', 'stoneBrick', 'stoneSlab', 'smoothStone'];
    let strength = strengths[type];
    if (type === 'cement' && masonry.includes(a.metadata.kind) && masonry.includes(b.metadata.kind)) strength *= 1.5;
    if (metal && (type === 'cement' || type === 'glue')) strength *= 0.4;
    return strength;
  }

  function createBondAnchor(position, type, index) {
    const size = type === 'cement' ? 0.19 : 0.09;
    const anchor = BABYLON.MeshBuilder.CreateSphere(`bond-anchor-${type}-${index}`, { diameter: size, segments: 8 }, scene);
    anchor.position.copyFrom(position);
    anchor.isPickable = false;
    const material = new BABYLON.StandardMaterial(`${anchor.name}-material`, scene);
    material.diffuseColor = type === 'cement' ? new BABYLON.Color3(0.78, 0.76, 0.67) : new BABYLON.Color3(0.86, 0.82, 0.64);
    material.emissiveColor = type === 'cement' ? new BABYLON.Color3(0.08, 0.07, 0.04) : BABYLON.Color3.Black();
    material.alpha = type === 'glue' ? 0.12 : 1;
    anchor.material = material;
    return anchor;
  }

  function makeBond(a, b, type) {
    const id = `bond-${nextBondId++}`;
    const [start, end] = contactPoints(a, b);
    let beam = null;
    if (type !== 'glue') {
      beam = BABYLON.MeshBuilder.CreateBox(id, { width: type === 'cement' ? 0.11 : 0.055, height: type === 'cement' ? 0.11 : 0.055, depth: 1 }, scene);
      beam.isPickable = false;
      const mat = new BABYLON.StandardMaterial(`${id}-material`, scene);
      mat.diffuseColor = type === 'weld' ? new BABYLON.Color3(1, 0.51, 0.19) : type === 'nail' ? new BABYLON.Color3(0.54, 0.47, 0.36) : new BABYLON.Color3(0.78, 0.75, 0.65);
      mat.emissiveColor = type === 'weld' ? new BABYLON.Color3(0.3, 0.08, 0.01) : new BABYLON.Color3(0.06, 0.06, 0.04);
      beam.material = mat;
    }
    const anchors = type === 'cement' || type === 'glue'
      ? [createBondAnchor(start, type, `${id}-a`), createBondAnchor(end, type, `${id}-b`)]
      : [];
    bondMeshes.set(id, beam);
    bondAnchors.set(id, anchors);
    const bond = { id, a: a.metadata.blockId, b: b.metadata.blockId, type, strength: bondStrength(a, b, type) };
    bonds.set(id, bond);
    updateCounts();
    return bond;
  }

  function clearPendingConnection(id) {
    const pending = pendingConnections.get(id);
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.anchors.forEach((anchor) => { anchor.material?.dispose(); anchor.dispose(); });
    pendingConnections.delete(id);
  }

  function updateBonds() {
    for (const [id, bond] of bonds) {
      const a = blocks.get(bond.a), b = blocks.get(bond.b);
      if (!a || !b) continue;
      const [start, end] = contactPoints(a, b);
      const delta = end.subtract(start);
      const beam = bondMeshes.get(id);
      if (beam) {
        beam.position.copyFrom(start.add(end).scale(0.5));
        beam.scaling.z = Math.max(delta.length(), 0.01);
        beam.lookAt(end);
      }
      const anchors = bondAnchors.get(id) || [];
      if (anchors[0]) anchors[0].position.copyFrom(start);
      if (anchors[1]) anchors[1].position.copyFrom(end);
    }
    for (const pending of pendingConnections.values()) {
      const a = blocks.get(pending.a), b = blocks.get(pending.b);
      if (!a || !b) continue;
      const [start, end] = contactPoints(a, b);
      pending.anchors[0].position.copyFrom(start);
      pending.anchors[1].position.copyFrom(end);
    }
  }

  function connectBlock(target) {
    if (!target) {
      toast('AIM AT A PIECE TO CONNECT');
      return;
    }
    if (!connectionStart) {
      connectionStart = target;
      setBlockHighlight(target, true);
      get('aim-label').textContent = 'NOW SELECT A SECOND PIECE';
      toast('FIRST PIECE SELECTED');
      return;
    }
    setBlockHighlight(connectionStart, false);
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
    if (distance > 5.5) {
      toast('PIECES ARE TOO FAR APART');
      return;
    }
    if (distance < 0.2) {
      toast('MOVE THE PIECES APART FIRST');
      return;
    }
    if ([...bonds.values()].some((bond) => (bond.a === first.metadata.blockId && bond.b === target.metadata.blockId)
      || (bond.a === target.metadata.blockId && bond.b === first.metadata.blockId))) {
      toast('THESE PIECES ARE ALREADY CONNECTED');
      return;
    }
    const pending = [...pendingConnections.values()].some((connection) =>
      connection.a === first.metadata.blockId && connection.b === target.metadata.blockId
      || connection.a === target.metadata.blockId && connection.b === first.metadata.blockId);
    if (pending) {
      toast('A CONNECTION IS ALREADY CURING');
      return;
    }
    if (type === 'cement' || type === 'glue') {
      const id = `pending-${nextBondId++}`;
      const [start, end] = contactPoints(first, target);
      const anchors = [createBondAnchor(start, type, `${id}-a`), createBondAnchor(end, type, `${id}-b`)];
      const pendingConnection = { a: first.metadata.blockId, b: target.metadata.blockId, anchors, timer: null };
      pendingConnection.timer = setTimeout(() => {
        const valid = blocks.has(pendingConnection.a) && blocks.has(pendingConnection.b);
        clearPendingConnection(id);
        if (!valid) return toast(`${type.toUpperCase()} FAILED · A PIECE WAS REMOVED`);
        if (BABYLON.Vector3.Distance(first.position, target.position) > 5.5) return toast(`${type.toUpperCase()} FAILED · PIECES MOVED TOO FAR APART`);
        const bond = makeBond(first, target, type);
        toast(`${type.toUpperCase()} CURED · STRENGTH ${Math.round(bond.strength)}`);
      }, 15000);
      pendingConnections.set(id, pendingConnection);
      toast(`${type.toUpperCase()} PLACED · CURING FOR 15 SECONDS`);
      return;
    }
    const bond = makeBond(first, target, type);
    toast(`${type.toUpperCase()} CONNECTION SET · STRENGTH ${Math.round(bond.strength)}`);
  }

  function createDestructionFragments(position, kind, count = 7) {
    const spec = materials[kind] || materials.brick;
    for (let i = 0; i < count; i++) {
      const size = 0.08 + Math.random() * 0.16;
      const fragment = BABYLON.MeshBuilder.CreateBox(`debris-${Date.now()}-${i}`, { width: size, height: size, depth: size }, scene);
      fragment.position.copyFrom(position);
      fragment.position.y += 0.25;
      fragment.isPickable = false;
      fragment.checkCollisions = false;
      const mat = new BABYLON.StandardMaterial(`debris-${Date.now()}-${i}-material`, scene);
      mat.diffuseColor = BABYLON.Color3.FromHexString(spec.color);
      mat.emissiveColor = new BABYLON.Color3(0.16, 0.08, 0.03);
      fragment.material = mat;
      debris.push({
        mesh: fragment,
        velocity: new BABYLON.Vector3((Math.random() - 0.5) * 5, 2.5 + Math.random() * 4.5, (Math.random() - 0.5) * 5),
        angular: new BABYLON.Vector3(Math.random() * 5, Math.random() * 5, Math.random() * 5),
        life: 1.2 + Math.random() * 0.8
      });
    }
  }

  function removeBlock(block, tool = 'hammer') {
    if (!block) {
      toast('AIM AT A PIECE');
      return;
    }
    const id = block.metadata.blockId;
    const kind = block.metadata.kind;
    const position = block.position.clone();
    for (const [bondId, bond] of bonds) {
      if (bond.a === id || bond.b === id) {
        bonds.delete(bondId);
        const beam = bondMeshes.get(bondId);
        beam?.material?.dispose();
        beam?.dispose();
        bondMeshes.delete(bondId);
        for (const anchor of bondAnchors.get(bondId) || []) {
          anchor.material?.dispose();
          anchor.dispose();
        }
        bondAnchors.delete(bondId);
      }
    }
    for (const [pendingId, pending] of pendingConnections) {
      if (pending.a === id || pending.b === id) clearPendingConnection(pendingId);
    }
    createDestructionFragments(position, kind, tool === 'rocket' ? 14 : tool === 'shotgun' ? 10 : 7);
    blocks.delete(id);
    block.material?.dispose();
    block.dispose();
    updateCounts();
    if (tool === 'blaster' || tool === 'rocket' || tool === 'shotgun') blastEffect(position);
    toast(`${materials[kind].label.toUpperCase()} DESTROYED`);
  }

  function fireWeapon(tool, pick) {
    const block = blockFromPick(pick);
    if (!block || !pick.pickedPoint) return toast('AIM AT A PIECE');
    const range = { hammer: 3.2, saw: 4.5, blaster: 30, shotgun: 24, rocket: 40 }[tool];
    if (BABYLON.Vector3.Distance(camera.position, pick.pickedPoint) > range) return toast('TARGET IS OUT OF RANGE');
    const radius = tool === 'rocket' ? 4.2 : tool === 'shotgun' ? 1.65 : 0;
    const impact = block.position.clone();
    const targets = [...blocks.values()].filter((piece) =>
      radius ? BABYLON.Vector3.Distance(piece.position, impact) <= radius : piece === block);
    targets.forEach((piece) => removeBlock(piece, 'hammer'));
    if (tool === 'blaster' || tool === 'rocket' || tool === 'shotgun') blastEffect(impact);
    const labels = { hammer: 'HAMMER SMASH', saw: 'SAW CUT', blaster: 'BLASTER SHOT', shotgun: 'SHOTGUN BLAST', rocket: `ROCKET HIT · ${targets.length} PIECES` };
    toast(labels[tool]);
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

    const ring = BABYLON.MeshBuilder.CreateTorus('blast-ring', { diameter: 0.7, thickness: 0.035, tessellation: 18 }, scene);
    ring.position.copyFrom(position);
    ring.rotation.x = Math.PI / 2;
    const ringMat = new BABYLON.StandardMaterial('blast-ring-material', scene);
    ringMat.emissiveColor = new BABYLON.Color3(1, 0.62, 0.18);
    ringMat.alpha = 0.9;
    ring.material = ringMat;
    const ringAnimation = new BABYLON.Animation('ring-expand', 'scaling', 30, BABYLON.Animation.ANIMATIONTYPE_VECTOR3);
    ringAnimation.setKeys([{ frame: 0, value: new BABYLON.Vector3(1, 1, 1) }, { frame: 12, value: new BABYLON.Vector3(7, 7, 7) }]);
    ring.animations = [ringAnimation];
    scene.beginAnimation(ring, 0, 12, false, 1, () => { ring.dispose(); ringMat.dispose(); });

    for (let i = 0; i < 18; i++) {
      const spark = BABYLON.MeshBuilder.CreateBox(`blast-spark-${Date.now()}-${i}`, { width: 0.025, height: 0.025, depth: 0.18 }, scene);
      spark.position.copyFrom(position);
      const sparkMat = new BABYLON.StandardMaterial(`spark-material-${Date.now()}-${i}`, scene);
      sparkMat.emissiveColor = i % 3 === 0 ? new BABYLON.Color3(1, 0.25, 0.05) : new BABYLON.Color3(1, 0.75, 0.25);
      spark.material = sparkMat;
      const direction = new BABYLON.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 0.2, Math.random() * 2 - 1).normalize();
      debris.push({
        mesh: spark,
        velocity: direction.scale(4 + Math.random() * 5),
        angular: new BABYLON.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
        life: 0.35 + Math.random() * 0.45
      });
    }
  }

  function updateDebris(dt) {
    for (let i = debris.length - 1; i >= 0; i--) {
      const item = debris[i];
      item.life -= dt;
      item.velocity.y -= 9.8 * dt;
      item.mesh.position.addInPlace(item.velocity.scale(dt));
      item.mesh.rotation.addInPlace(item.angular.scale(dt));
      if (item.mesh.position.y < 0.08) {
        item.mesh.position.y = 0.08;
        item.velocity.y = Math.abs(item.velocity.y) * 0.32;
        item.velocity.x *= 0.82;
        item.velocity.z *= 0.82;
      }
      if (item.life <= 0) {
        item.mesh.material?.dispose();
        item.mesh.dispose();
        debris.splice(i, 1);
      }
    }
  }

  function setCrouching(value) {
    if (crouching === value) return;
    crouching = value;
    const heightChange = value ? -0.32 : 0.32;
    camera.position.y += heightChange;
    camera.ellipsoid.y = value ? 0.58 : 0.9;
  }

  function updatePlayer(dt) {
    const fallDistance = Math.abs(verticalVelocity * dt);
    const filter = (mesh) => mesh.checkCollisions && mesh.isEnabled();
    const floorRay = new BABYLON.Ray(camera.position, BABYLON.Vector3.Down(), camera.ellipsoid.y + fallDistance + 0.12);
    const floor = scene.pickWithRay(floorRay, filter);
    grounded = Boolean(floor?.hit && verticalVelocity <= 0 && floor.distance <= camera.ellipsoid.y + fallDistance + 0.04);
    if (grounded) {
      verticalVelocity = 0;
      camera.position.y = floor.pickedPoint.y + camera.ellipsoid.y;
      return;
    }
    if (verticalVelocity > 0) {
      const ceilingRay = new BABYLON.Ray(camera.position, BABYLON.Vector3.Up(), camera.ellipsoid.y + fallDistance + 0.04);
      const ceiling = scene.pickWithRay(ceilingRay, filter);
      if (ceiling?.hit && ceiling.distance <= camera.ellipsoid.y + fallDistance) {
        verticalVelocity = 0;
        camera.position.y = ceiling.pickedPoint.y - camera.ellipsoid.y;
        return;
      }
    }
    verticalVelocity -= 22 * dt;
    camera.position.y += verticalVelocity * dt;
  }

  function connectedPieces(start) {
    const connected = new Set([start.metadata.blockId]);
    const queue = [start.metadata.blockId];
    while (queue.length) {
      const id = queue.shift();
      for (const bond of bonds.values()) {
        const other = bond.a === id ? bond.b : bond.b === id ? bond.a : null;
        if (other && !connected.has(other)) {
          connected.add(other);
          queue.push(other);
        }
      }
    }
    return [...connected].map((id) => blocks.get(id)).filter(Boolean);
  }

  function connectedLogicPieces(block) {
    const id = block.metadata.blockId;
    const neighbors = [];
    for (const bond of bonds.values()) {
      if (bond.a === id && blocks.has(bond.b)) neighbors.push(blocks.get(bond.b));
      if (bond.b === id && blocks.has(bond.a)) neighbors.push(blocks.get(bond.a));
    }
    return neighbors;
  }

  function updateLogic(dt) {
    for (let pass = 0; pass < 8; pass++) {
      for (const block of blocks.values()) {
        const kind = block.metadata.kind;
        if (kind === 'lever') continue;
        const inputs = connectedLogicPieces(block).map((piece) => Boolean(piece.metadata.logicValue));
        if (kind === 'notGate') block.metadata.logicValue = !inputs[0];
        else if (kind === 'andGate') block.metadata.logicValue = inputs.length > 0 && inputs.every(Boolean);
        else if (kind === 'orGate') block.metadata.logicValue = inputs.some(Boolean);
        else if (kind === 'xorGate') block.metadata.logicValue = inputs.filter(Boolean).length % 2 === 1;
        else if (kind === 'latch') {
          const setSignal = inputs[0];
          const resetSignal = inputs[1];
          if (resetSignal) block.metadata.logicValue = false;
          else if (setSignal && !block.metadata.logicPrev) block.metadata.logicValue = !block.metadata.logicValue;
          block.metadata.logicPrev = Boolean(setSignal);
        } else if (kind === 'motor' || kind === 'piston') {
          block.metadata.logicValue = inputs.some(Boolean);
        } else if (kind.startsWith('bulb') || kind === 'flatLight' || kind === 'lightStrip') {
          block.metadata.logicValue = inputs.some(Boolean);
        }
      }
    }

    for (const block of blocks.values()) {
      const kind = block.metadata.kind;
      if (kind === 'lever') {
        const handle = block.metadata.leverHandle;
        if (handle) handle.rotation.z = block.metadata.logicValue ? 0.65 : -0.65;
      } else if (kind === 'motor') {
        if (block.metadata.logicValue) block.rotation.y += dt * 2.8;
      } else if (kind === 'piston') {
        const targetY = block.metadata.logicValue ? 1.75 : 1;
        block.scaling.y += (targetY - block.scaling.y) * Math.min(1, dt * 8);
      } else if (kind.startsWith('bulb') || kind === 'flatLight' || kind === 'lightStrip') {
        const spec = materials[kind];
        block.material.emissiveColor = block.metadata.logicValue
          ? BABYLON.Color3.FromHexString(spec.emissive)
          : BABYLON.Color3.Black();
        block.material.diffuseColor = BABYLON.Color3.FromHexString(
          block.metadata.logicValue ? '#ffffff' : block.metadata.color
        );
      }
    }
  }

  function setBlockHighlight(block, enabled) {
    const emissive = materials[block.metadata.kind].emissive;
    block.material.emissiveColor = enabled
      ? new BABYLON.Color3(0.16, 0.23, 0.08)
      : emissive ? BABYLON.Color3.FromHexString(emissive) : BABYLON.Color3.Black();
  }

  function contraptionCanOccupy(pieces) {
    const ids = new Set(pieces.map((piece) => piece.metadata.blockId));
    for (const piece of pieces) {
      const candidate = worldHalfExtents(piece.metadata.kind, piece.rotation.y, [piece.scaling.x, piece.scaling.y, piece.scaling.z]);
      for (const other of blocks.values()) {
        if (ids.has(other.metadata.blockId)) continue;
        const otherExtent = worldHalfExtents(other.metadata.kind, other.rotation.y, [other.scaling.x, other.scaling.y, other.scaling.z]);
        if (Math.abs(piece.position.x - other.position.x) < candidate.x + otherExtent.x - 0.002
          && Math.abs(piece.position.y - other.position.y) < candidate.y + otherExtent.y - 0.002
          && Math.abs(piece.position.z - other.position.z) < candidate.z + otherExtent.z - 0.002) return false;
      }
    }
    return pieces.every((piece) => piece.position.y - worldHalfExtents(piece.metadata.kind, piece.rotation.y, [piece.scaling.x, piece.scaling.y, piece.scaling.z]).y >= -0.02);
  }

  function doMove(block) {
    if (moveSelection && block === moveSelection) {
      setBlockHighlight(moveSelection, false);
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
      setBlockHighlight(moveSelection, true);
      toast(`PIECE SELECTED · ${connectedPieces(moveSelection).length} PIECES IN CONTRAPTION`);
      return;
    }
    const destination = targetPosition(pickCenter(), moveSelection.metadata.kind, moveSelection.rotation.y);
    const offset = destination.subtract(moveSelection.position);
    const pieces = connectedPieces(moveSelection);
    pieces.forEach((piece) => piece.position.addInPlace(offset));
    if (!contraptionCanOccupy(pieces)) {
      pieces.forEach((piece) => piece.position.addInPlace(offset.scale(-1)));
      toast('NOT ENOUGH ROOM TO MOVE');
      return;
    }
    setBlockHighlight(moveSelection, false);
    moveSelection = null;
    toast('CONTRAPTION MOVED');
  }

  function rotateContraption(angle) {
    if (!moveSelection) return;
    const pieces = connectedPieces(moveSelection);
    const center = pieces.reduce((sum, piece) => sum.addInPlace(piece.position), BABYLON.Vector3.Zero()).scale(1 / pieces.length);
    const cosine = Math.cos(angle), sine = Math.sin(angle);
    const before = pieces.map((piece) => ({ piece, position: piece.position.clone(), rotation: piece.rotation.y }));
    for (const piece of pieces) {
      const x = piece.position.x - center.x, z = piece.position.z - center.z;
      piece.position.x = center.x + x * cosine + z * sine;
      piece.position.z = center.z - x * sine + z * cosine;
      piece.rotation.y += angle;
    }
    if (!contraptionCanOccupy(pieces)) {
      before.forEach(({ piece, position, rotation }) => {
        piece.position.copyFrom(position);
        piece.rotation.y = rotation;
      });
      toast('NOT ENOUGH ROOM TO ROTATE');
      return;
    }
    toast('CONTRAPTION ROTATED');
  }

  function performAction() {
    const pick = pickCenter();
    const block = blockFromPick(pick);
    if (activeMode === 'destroy') {
      fireWeapon(activeTool, pick);
      return;
    }
    if (activeTool === 'place') {
      if (block?.metadata.kind === 'lever') {
        block.metadata.logicValue = !block.metadata.logicValue;
        toast(block.metadata.logicValue ? 'LEVER ON' : 'LEVER OFF');
        return;
      }
      placeBlock();
    }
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
    if (connectionStart) setBlockHighlight(connectionStart, false);
    if (moveSelection) setBlockHighlight(moveSelection, false);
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
    if (connectionStart) setBlockHighlight(connectionStart, false);
    if (moveSelection) setBlockHighlight(moveSelection, false);
    activeTool = tool;
    document.querySelectorAll('.tool-button').forEach((button) => button.classList.toggle('active', button.dataset.tool === tool));
    connectionStart = null;
    moveSelection = null;
    get('bond-picker').parentElement.style.display = tool === 'connect' ? 'flex' : 'none';
    get('paint-color').parentElement.style.display = tool === 'paint' ? 'flex' : 'none';
    const tips = {
      place: 'CLICK TO PLACE', connect: 'CLICK TWO PIECES TO CONNECT', move: 'SELECT A CONTRAPTION, THEN CLICK TO MOVE',
      paint: 'CLICK A PIECE TO PAINT', hammer: 'SHORT RANGE · HEAVY HIT', blaster: 'LONG RANGE · SINGLE TARGET',
      shotgun: 'MID RANGE · BLAST A SMALL AREA', rocket: 'LONG RANGE · LARGE EXPLOSION', saw: 'SHORT RANGE · CUT ONE PIECE'
    };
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
        color: mesh.metadata.color,
        logicValue: Boolean(mesh.metadata.logicValue)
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
    for (const id of pendingConnections.keys()) clearPendingConnection(id);
    for (const block of blocks.values()) {
      block.material?.dispose();
      block.dispose();
    }
    for (const mesh of bondMeshes.values()) {
      mesh?.material?.dispose();
      mesh?.dispose();
    }
    for (const anchors of bondAnchors.values()) {
      anchors.forEach((anchor) => { anchor.material?.dispose(); anchor.dispose(); });
    }
    blocks.clear();
    bonds.clear();
    bondMeshes.clear();
    bondAnchors.clear();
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
  get('look-sensitivity').addEventListener('input', (event) => {
    lookSensitivity = Number(event.target.value);
    camera.angularSensibility = 2000 / lookSensitivity;
    get('look-value').value = `${lookSensitivity.toFixed(1)}×`;
  });
  get('move-speed').addEventListener('input', (event) => {
    moveSpeed = Number(event.target.value);
    camera.speed = 0.35 * moveSpeed;
    get('speed-value').value = `${moveSpeed.toFixed(1)}×`;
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
    if (event.code === 'Space') {
      event.preventDefault();
      if (grounded) verticalVelocity = 7.5;
      return;
    }
    if (event.code === 'ControlLeft' || event.code === 'ControlRight') {
      setCrouching(true);
      return;
    }
    if (event.code === 'KeyU') toggleMouseLock();
    if (event.code === 'Digit1') selectTool(activeMode === 'build' ? 'place' : 'hammer');
    if (event.code === 'Digit2') selectTool(activeMode === 'build' ? 'connect' : 'blaster');
    if (event.code === 'Digit3' && activeMode === 'build') selectTool('move');
    if (event.code === 'Digit4' && activeMode === 'build') selectTool('paint');
    if (event.code === 'Digit3' && activeMode === 'destroy') selectTool('shotgun');
    if (event.code === 'Digit4' && activeMode === 'destroy') selectTool('rocket');
    if (event.code === 'Digit5' && activeMode === 'destroy') selectTool('saw');
    if (event.code === 'KeyR') rotation += Math.PI / 4;
    if (event.code === 'KeyQ') rotateContraption(-Math.PI / 4);
    if (event.code === 'KeyE') rotateContraption(Math.PI / 4);
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ControlLeft' || event.code === 'ControlRight') setCrouching(false);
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

  let preview = BABYLON.MeshBuilder.CreateBox('preview', { size: 1 }, scene);
  preview.isPickable = false;
  preview.visibility = 0.24;
  const previewMaterial = new BABYLON.StandardMaterial('preview-material', scene);
  previewMaterial.diffuseColor = new BABYLON.Color3(0.7, 0.9, 0.45);
  previewMaterial.alpha = 0.46;
  preview.material = previewMaterial;
  let previewKind = null;
  scene.onBeforeRenderObservable.add(() => {
    const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
    updatePlayer(dt);
    updateLogic(dt);
    updateDebris(dt);
    updateBonds();
    const isPlace = activeMode === 'build' && activeTool === 'place';
    preview.setEnabled(isPlace);
    if (isPlace) {
      const kind = get('material-picker').value;
      if (previewKind !== kind) {
        preview.dispose(false, false);
        const spec = materials[kind];
        if (spec.shape === 'cylinder' || spec.shape === 'lever') {
          preview = spec.shape === 'lever'
            ? BABYLON.MeshBuilder.CreateBox('preview', { width: spec.size[0], height: spec.size[1], depth: spec.size[2] }, scene)
            : BABYLON.MeshBuilder.CreateCylinder('preview', { height: spec.size[1], diameter: Math.max(spec.size[0], spec.size[2]), tessellation: 12 }, scene);
        } else if (spec.shape === 'sphere') {
          preview = BABYLON.MeshBuilder.CreateSphere('preview', { diameter: Math.max(spec.size[0], spec.size[1], spec.size[2]), segments: 12 }, scene);
        } else if (spec.shape === 'rock') {
          preview = BABYLON.MeshBuilder.CreatePolyhedron('preview', { type: 1, size: 0.7 }, scene);
        } else {
          preview = BABYLON.MeshBuilder.CreateBox('preview', { width: spec.size[0], height: spec.size[1], depth: spec.size[2] }, scene);
        }
        preview.isPickable = false;
        preview.visibility = 0.24;
        preview.material = previewMaterial;
        previewKind = kind;
      }
      const spec = materials[kind];
      if (spec.shape === 'sphere') preview.scaling.set(spec.size[0] / spec.size[1], 1, spec.size[2] / spec.size[1]);
      else if (spec.shape === 'rock') preview.scaling.set(spec.size[0] / 1.4, spec.size[1] / 1.4, spec.size[2] / 1.4);
      else preview.scaling.set(1, 1, 1);
      const position = findFreePosition(kind, targetPosition(pickCenter(), kind, rotation), rotation);
      if (position) preview.position.copyFrom(position);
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
