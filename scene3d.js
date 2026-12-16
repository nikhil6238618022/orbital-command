/**
 * ULTRA-REALISTIC 3D WEBGL SCENE
 * - NASA LRO Moon & Blue Marble Earth equirectangular textures
 * - Photorealistic NASA Satellite with edge-seeded alpha matting & 3D orbital flight
 * - Color-temperature realistic starfield & Rayleigh atmospheric limb glow
 */

(function () {
  const canvas = document.getElementById("webglScene");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 200);

  function getBaseCameraZ() {
    const aspect = window.innerWidth / window.innerHeight;
    return aspect < 0.85 ? 11.8 : 8.5;
  }
  camera.position.set(0, 0, getBaseCameraZ());

  // Physical Space Lighting
  const spaceFill = new THREE.AmbientLight(0x1e293b, 0.32);
  scene.add(spaceFill);

  const sunLight = new THREE.DirectionalLight(0xfff9f0, 3.3);
  sunLight.position.set(7, 3.5, 5.5);
  scene.add(sunLight);

  const earthBounce = new THREE.DirectionalLight(0x38bdf8, 0.75);
  earthBounce.position.set(-6, -3, 2);
  scene.add(earthBounce);

  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  function loadPlanetTexture(path) {
    const tex = loader.load(path);
    tex.anisotropy = maxAniso;
    tex.wrapS = THREE.RepeatWrapping;
    if (THREE.SRGBColorSpace) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    return tex;
  }

  const moonTex = loadPlanetTexture("assets/moon-texture.jpg");
  const earthTex = loadPlanetTexture("assets/earth-texture.jpg");

  // 1. Subtle Iridescent Deep-Space Nebula (Hero Background)
  const nebulaUniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uOpacity: { value: 1.0 }
  };

  const nebulaMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: nebulaUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.4;
        p += (uMouse - 0.5) * 0.28;

        float t = uTime * 0.22;
        for (int i = 1; i < 5; i++) {
          float fi = float(i);
          p.x += 0.34 / fi * sin(fi * 2.0 * p.y + t + 0.3 * fi);
          p.y += 0.34 / fi * cos(fi * 2.0 * p.x + t + 0.5 * fi);
        }

        float wave = sin(p.x * 2.3 + p.y * 2.0);
        float ribbon = smoothstep(0.60, 0.98, abs(wave));

        vec3 colA = vec3(0.14, 0.44, 0.85);
        vec3 colB = vec3(0.70, 0.34, 0.58);
        vec3 colC = vec3(0.22, 0.72, 0.65);
        vec3 irid = mix(colA, colB, 0.5 + 0.5 * sin(p.x + t));
        irid = mix(irid, colC, 0.5 + 0.5 * cos(p.y - t));

        float radialFade = 1.0 - smoothstep(0.25, 1.32, length(vUv - 0.5) * 2.0);
        vec3 finalCol = irid * ribbon * radialFade * 0.32;

        gl_FragColor = vec4(finalCol, ribbon * radialFade * 0.52 * uOpacity);
      }
    `
  });

  const nebulaPlane = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), nebulaMat);
  nebulaPlane.position.set(0, 0, -4);
  scene.add(nebulaPlane);

  // 2. Ultra-Realistic 3D Moon
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 96, 96),
    new THREE.MeshStandardMaterial({
      map: moonTex,
      bumpMap: moonTex,
      bumpScale: 0.034,
      roughness: 0.94,
      metalness: 0.02
    })
  );
  moon.position.set(0, 0.35, 0);
  moon.rotation.y = -0.8;
  scene.add(moon);

  // 3. Ultra-Realistic 3D Earth + Rayleigh Atmosphere
  const earthGroup = new THREE.Group();
  earthGroup.rotation.z = 0.408; // 23.4 deg tilt
  earthGroup.position.set(0, -10, -2.2);
  scene.add(earthGroup);

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(3.25, 96, 96),
    new THREE.MeshStandardMaterial({
      map: earthTex,
      bumpMap: earthTex,
      bumpScale: 0.024,
      roughness: 0.55,
      metalness: 0.1
    })
  );
  earthGroup.add(earth);

  const atmoOuterMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = clamp(0.62 - dot(vNormal, vViewDir), 0.0, 1.0);
        float intensity = pow(rim, 3.4);
        gl_FragColor = vec4(0.24, 0.58, 1.0, 1.0) * intensity * 1.25;
      }
    `
  });
  earthGroup.add(new THREE.Mesh(new THREE.SphereGeometry(3.46, 96, 96), atmoOuterMat));

  const atmoInnerMat = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 4.5);
        gl_FragColor = vec4(0.35, 0.72, 1.0, fresnel * 0.42);
      }
    `
  });
  earthGroup.add(new THREE.Mesh(new THREE.SphereGeometry(3.265, 96, 96), atmoInnerMat));

  // 4. PHOTOREALISTIC NASA SATELLITE (Edge-Seeded Alpha Matte over Earth)
  const craftGroup = new THREE.Group();
  craftGroup.visible = false;
  scene.add(craftGroup);

  const satImg = new Image();
  satImg.src = "assets/satellite-3d.jpg";
  satImg.onload = () => {
    const w = 1024;
    const h = Math.round((satImg.height / satImg.width) * w) || 576;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(satImg, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const total = w * h;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    function isDarkBg(idx) {
      const p = idx * 4;
      return data[p] < 38 && data[p + 1] < 38 && data[p + 2] < 38;
    }

    function enqueue(idx) {
      if (!visited[idx] && isDarkBg(idx)) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }

    // Seed BFS from all 4 outer edges
    for (let x = 0; x < w; x++) {
      enqueue(x);
      enqueue((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      enqueue(y * w);
      enqueue(y * w + (w - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0; // Transparent background
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) enqueue(idx - 1);
      if (x < w - 1) enqueue(idx + 1);
      if (y > 0) enqueue(idx - w);
      if (y < h - 1) enqueue(idx + w);
    }

    // Soften 1px boundary halo
    for (let i = 0; i < total; i++) {
      if (visited[i] === 0) {
        const x = i % w;
        const y = (i - x) / w;
        const hasBgNeighbor =
          (x > 0 && visited[i - 1]) ||
          (x < w - 1 && visited[i + 1]) ||
          (y > 0 && visited[i - w]) ||
          (y < h - 1 && visited[i + w]);
        if (hasBgNeighbor) {
          const p = i * 4;
          const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
          data[p + 3] = Math.min(255, Math.max(0, Math.round(lum * 3.5)));
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const satTex = new THREE.CanvasTexture(c);
    satTex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) {
      satTex.colorSpace = THREE.SRGBColorSpace;
    }

    const aspect = w / h;
    const planeHeight = 0.78;
    const satMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(planeHeight * aspect, planeHeight),
      new THREE.MeshBasicMaterial({
        map: satTex,
        transparent: true,
        depthWrite: false
      })
    );
    craftGroup.add(satMesh);
  };

  // 5. Realistic Color-Temperature Starfield
  const starCount = 1800;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xcbd5e1),
    new THREE.Color(0x93c5fd),
    new THREE.Color(0xfde68a)
  ];

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    starPos[i3] = (Math.random() - 0.5) * 52;
    starPos[i3 + 1] = (Math.random() - 0.5) * 52;
    starPos[i3 + 2] = -3 - Math.random() * 26;

    const col = palette[Math.floor(Math.random() * palette.length)];
    starColors[i3] = col.r;
    starColors[i3 + 1] = col.g;
    starColors[i3 + 2] = col.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.052,
      vertexColors: true,
      transparent: true,
      opacity: 0.82
    })
  );
  scene.add(stars);

  // 6. FAST BLENDED 3D EXPLOSION BURST (Triggered on initial downward scroll, no vibration)
  const blastUniforms = {
    uProgress: { value: 0 },
    uIntensity: { value: 0 }
  };

  const blastFlareMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: blastUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uProgress;
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * vec2(1.7, 1.0);
        float d = length(p);

        // Soft expanding core flash that fades out smoothly
        float core = exp(-d * (4.5 + uProgress * 6.0)) * (1.0 - uProgress);
        // Fast thin shockwave ring with wide soft feathering
        float radius = 0.04 + uProgress * 0.85;
        float ring = exp(-pow((d - radius) * 14.0, 2.0)) * (1.0 - uProgress * 0.85);

        // Radial edge mask so it never clips plane bounds
        float edgeMask = 1.0 - smoothstep(0.45, 0.95, d);

        vec3 coreCol = vec3(1.0, 0.88, 0.72);
        vec3 fireCol = vec3(1.0, 0.45, 0.14);
        vec3 cryoCol = vec3(0.28, 0.72, 1.0);
        vec3 col = mix(fireCol, coreCol, core) + cryoCol * ring * 0.65;

        float alpha = clamp((core * 1.15 + ring * 0.75) * uIntensity * edgeMask, 0.0, 1.0);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `
  });

  const blastPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 10.5), blastFlareMat);
  blastPlane.position.set(0, 0.25, 0.8);
  scene.add(blastPlane);

  // Outward 3D Explosion Particles
  const expCount = 240;
  const expPos = new Float32Array(expCount * 3);
  const expVel = [];
  const expColors = new Float32Array(expCount * 3);
  const expPalette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xfdba74),
    new THREE.Color(0xf97316),
    new THREE.Color(0x38bdf8)
  ];

  for (let i = 0; i < expCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 2.5 + Math.random() * 6.5;
    expVel.push({
      x: Math.sin(phi) * Math.cos(theta) * speed,
      y: Math.sin(phi) * Math.sin(theta) * speed,
      z: Math.cos(phi) * speed * 0.6
    });
    const c = expPalette[Math.floor(Math.random() * expPalette.length)];
    expColors[i * 3] = c.r;
    expColors[i * 3 + 1] = c.g;
    expColors[i * 3 + 2] = c.b;
  }

  const expGeo = new THREE.BufferGeometry();
  expGeo.setAttribute("position", new THREE.BufferAttribute(expPos, 3));
  expGeo.setAttribute("color", new THREE.BufferAttribute(expColors, 3));
  const expMat = new THREE.PointsMaterial({
    size: 0.09,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const expPoints = new THREE.Points(expGeo, expMat);
  expPoints.position.set(0, 0.25, 0.8);
  scene.add(expPoints);

  let blastActive = false;
  let blastArmed = true;
  let blastAge = 0;
  const BLAST_DURATION = 0.72; // Fast 0.72s burst

  // Mouse & Scroll State
  let targetMouseX = 0.5;
  let targetMouseY = 0.5;
  let smoothScroll = 0;

  window.addEventListener("mousemove", (e) => {
    targetMouseX = e.clientX / window.innerWidth;
    targetMouseY = 1.0 - e.clientY / window.innerHeight;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = getBaseCameraZ();
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();

  let prevTime = 0;

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const dt = Math.min(0.05, t - prevTime);
    prevTime = t;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const rawScroll = window.scrollY / maxScroll;
    smoothScroll += (rawScroll - smoothScroll) * 0.075;

    // Re-arm explosion at top; fire fast 0.72s burst on downward scroll
    if (window.scrollY < 20) {
      blastArmed = true;
    } else if (blastArmed && window.scrollY >= 20 && window.scrollY < 500) {
      blastArmed = false;
      blastActive = true;
      blastAge = 0;
    }

    if (blastActive) {
      blastAge += dt;
      const p = Math.min(1, blastAge / BLAST_DURATION);
      const easeOut = 1 - Math.pow(1 - p, 3);
      const fade = Math.pow(1 - p, 1.8);

      blastUniforms.uProgress.value = easeOut;
      blastUniforms.uIntensity.value = fade;

      // Update outward 3D explosion particles
      const posArr = expGeo.attributes.position.array;
      for (let i = 0; i < expCount; i++) {
        posArr[i * 3] = expVel[i].x * easeOut;
        posArr[i * 3 + 1] = expVel[i].y * easeOut;
        posArr[i * 3 + 2] = expVel[i].z * easeOut;
      }
      expGeo.attributes.position.needsUpdate = true;
      expMat.opacity = fade * 0.95;

      // Smoothly boost FOV briefly during burst (no vibration)
      camera.fov = 44 + Math.sin(p * Math.PI) * 6.5;
      camera.updateProjectionMatrix();
      stars.position.z = Math.sin(p * Math.PI) * 2.2;

      if (p >= 1) {
        blastActive = false;
        blastUniforms.uIntensity.value = 0;
        expMat.opacity = 0;
        camera.fov = 44;
        camera.updateProjectionMatrix();
        stars.position.z = 0;
      }
    }

    // Nebula
    nebulaUniforms.uTime.value = t;
    nebulaUniforms.uMouse.value.x += (targetMouseX - nebulaUniforms.uMouse.value.x) * 0.05;
    nebulaUniforms.uMouse.value.y += (targetMouseY - nebulaUniforms.uMouse.value.y) * 0.05;
    nebulaUniforms.uOpacity.value = Math.max(0, 1.0 - smoothScroll * 4.2);

    // Moon
    const heroExit = Math.min(1, smoothScroll * 5.2);
    moon.position.y = 0.35 + heroExit * 6.5;
    moon.position.z = -heroExit * 4.5;
    moon.rotation.y = -0.8 + t * 0.045 + smoothScroll * 2.2;

    // Earth
    const earthProgress = Math.min(1, Math.max(0, (smoothScroll - 0.04) / 0.16));
    const earthExit = Math.max(0, (smoothScroll - 0.48) / 0.35);
    earthGroup.position.y = -8.5 + earthProgress * 8.4 - earthExit * 3.6;
    earthGroup.position.z = -2.2 - earthExit * 3.0;
    earth.rotation.y = t * 0.035 + smoothScroll * 1.3;

    // Photorealistic Satellite flight arc (scales cleanly for mobile portrait & desktop)
    const craftT = Math.min(1, Math.max(0, (smoothScroll - 0.10) / 0.30));
    if (craftT > 0.01 && craftT < 0.99) {
      const xScale = Math.min(1, camera.aspect / 1.15);
      craftGroup.visible = true;
      craftGroup.position.x = (1.4 + craftT * 1.65) * xScale;
      craftGroup.position.y = 1.25 - craftT * 1.6 + Math.sin(craftT * Math.PI) * 0.35;
      craftGroup.position.z = 1.85;
      craftGroup.rotation.z = -0.24 - craftT * 0.18;
      craftGroup.rotation.y = (nebulaUniforms.uMouse.value.x - 0.5) * 0.22;
      craftGroup.rotation.x = (nebulaUniforms.uMouse.value.y - 0.5) * 0.14;
    } else {
      craftGroup.visible = false;
    }

    // Subtle camera parallax (smooth, zero vibration)
    camera.position.x = (nebulaUniforms.uMouse.value.x - 0.5) * 0.4;
    camera.position.y = (nebulaUniforms.uMouse.value.y - 0.5) * 0.25;
    stars.rotation.y = smoothScroll * 0.3 + t * 0.004;

    renderer.render(scene, camera);
  }

  animate();
})();
