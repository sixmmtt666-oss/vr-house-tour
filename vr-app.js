import * as THREE from './three.module.js';

// Minimap exact bounds from generate_minimap.py: X=[-400, 15370], Y=[-400, 9980]
const MAP_XMIN = -400, MAP_XMAX = 15370, MAP_YMIN = -400, MAP_YMAX = 9980;
function cadToMapPct(x_mm, y_mm) {
  const left = ((x_mm - MAP_XMIN) / (MAP_XMAX - MAP_XMIN)) * 100;
  const top = (1 - (y_mm - MAP_YMIN) / (MAP_YMAX - MAP_YMIN)) * 100;
  return { left, top };
}

// Compute compass bearing yaw (degrees, 0=North/-Z Balcony, 90=East/+X, 180=South/+Z Entry, -90=West/-X)
function bearingDeg(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

const ROOMS = [
  {
    id: '01_living', name: '客厅', area: '28.8㎡',
    title: '客厅 · 意式洞石与浅橡木极简',
    meta: '净宽 3780mm · 双边悬浮反光灯槽 · 2550mm 净高 / 2350mm 空调下吊',
    x: 8650, y: 5950, initYaw: 28,
    pano: './panoramas/01_living.jpg',
    photo: './photos/02_客厅电视墙与阳台.jpg',
    photoDesc: '三联大板哑光米黄洞石电视墙 + 悬浮浅橡木深岩板地台 + 洞石与深啡网组合圆茶几 + 双边 3000K 悬浮反光灯槽。',
    links: [
      { to: '03_balcony', label: '前往 观景阳台' },
      { to: '02_dining', label: '前往 餐厅与玄关' },
      { to: '05_master', label: '前往 夫妻主卧', yaw: -115, pitch: -16 },
      { to: '08_boy', label: '前往 男孩房', yaw: 122, pitch: -16 }
    ],
    infos: [
      { yaw: 88, pitch: 2, label: '三联洞石电视墙', title: '客厅电视背景墙 (3460×2550 mm)', desc: '三联哑光米黄洞石大板（极细竖缝）+ 浅橡木悬浮地台配深灰岩板台面 + 底部 3000K 洗地灯带，无主灯双边反光灯槽显高不压抑。', img: './photos/02_客厅电视墙与阳台.jpg' },
      { yaw: -88, pitch: 18, label: '2350mm 线性空调吊顶', title: '贯通式线性风口与沙发墙', desc: '沿西侧贯通客餐厅做 2350mm 局部下吊，隐藏中央空调内机与极窄双层黑色线性风口，搭配 3000K 反光灯槽。', img: './photos/01_客餐厅全景.jpg' }
    ]
  },
  {
    id: '02_dining', name: '餐厅玄关', area: '餐厨区',
    title: '餐厅圆桌 · 长虹玻璃酒柜与入户玄关',
    meta: 'Ø1250mm 洞石圆桌 · 1750mm 酒柜 · 2570mm 悬浮感应鞋柜',
    x: 8800, y: 2550, initYaw: -155,
    pano: './panoramas/02_dining.jpg',
    photo: './photos/03_餐厅酒柜与玄关厨房.jpg',
    photoDesc: '六人洞石圆桌配极简线性吊灯，西侧长虹玻璃灯光酒柜，南侧 2570mm 悬浮感应鞋柜，东侧极窄黑钛三联动厨房移门。',
    links: [
      { to: '01_living', label: '返回 客厅' },
      { to: '04_kitchen', label: '进入 现代厨房' },
      { to: '07_girl', label: '前往 女孩房', yaw: -78, pitch: -18 }
    ],
    infos: [
      { yaw: -102, pitch: 2, label: '长虹玻璃酒柜', title: '餐厅酒柜与水吧台 (1750×2550 mm)', desc: '浅橡木下柜 + 石英石水吧台 + 极窄黑钛长虹玻璃上柜，内置三层 3000K 暖光层板灯。', img: './photos/03_餐厅酒柜与玄关厨房.jpg' }
    ]
  },
  {
    id: '03_balcony', name: '观景阳台', area: '9.5㎡',
    title: '观景与生活一体阳台 · 洗衣区与水吧',
    meta: '6460 × 1470 mm · 5.84m 全景落地窗 · 4 颗深防眩筒灯',
    x: 8000, y: 8580, initYaw: 20,
    pano: './panoramas/03_balcony.jpg',
    photo: './photos/04_观景阳台洗衣与水吧.jpg',
    photoDesc: '公区柔光砖无门槛通铺至阳台，西侧嵌入式洗烘叠放+洗衣池，东侧浅橡木咖啡水吧台，中间保留 5m 纯净阳光休闲面。',
    links: [
      { to: '01_living', label: '返回 客厅全景' }
    ],
    infos: [
      { yaw: 88, pitch: 0, label: '浅橡木咖啡水吧', title: '阳台东侧水吧咖啡角', desc: '浅橡木定制地柜 + 石英石操作台 + 开放式木层板与 3000K 灯带，兼具茶饮与轻咖啡功能。', img: './photos/04_观景阳台洗衣与水吧.jpg' },
      { yaw: -88, pitch: 0, label: '洗烘叠放家务区', title: '阳台西侧洗烘叠放高柜', desc: '将滚筒洗衣机、热泵烘干机与洗衣池隐藏收纳于西侧凹位，释放中间全景落地窗视野。', img: './photos/04_观景阳台洗衣与水吧.jpg' }
    ]
  },
  {
    id: '04_kitchen', name: '现代厨房', area: '9.2㎡',
    title: '现代厨房 · 冰箱高柜与 L 型操作台',
    meta: '4050 × 2280 mm · 910mm 嵌入式双门冰箱高柜 · 4000K 切菜灯带',
    x: 12650, y: 1520, initYaw: 145,
    pano: './panoramas/04_kitchen.jpg',
    photo: './photos/05_现代厨房.jpg',
    photoDesc: '910mm 嵌入式双开门冰箱高柜 + 875mm 人体工学石英石台面 + 隐藏式烟机吊柜 + 4000K 吊柜底通长操作灯带。',
    links: [
      { to: '02_dining', label: '返回 餐厅' }
    ],
    infos: [
      { yaw: -65, pitch: 4, label: '嵌入式冰箱高柜', title: '910mm 嵌入式冰箱高柜', desc: '肤感免拉手通顶高柜齐平 2550mm 吊顶，内嵌深灰双开门冰箱，顶部预留散热收纳柜。', img: './photos/05_现代厨房.jpg' }
    ]
  },
  {
    id: '05_master', name: '夫妻主卧', area: '15.1㎡',
    title: '夫妻主卧 · 意式奶油可可极简风',
    meta: '3780 × 3380 mm · 不对称洞石灯槽 · 悬浮衣柜与水磨石灯光地台',
    x: 2250, y: 5250, initYaw: 6,
    pano: './panoramas/05_master.jpg',
    photo: './photos/06_夫妻主卧.jpg',
    photoDesc: '奶白艺术漆 + 1060mm 浅可可棕哑光半墙护墙 + 不对称洞石 3000K 洗墙灯槽；右侧悬浮奶白衣柜配 220mm 水磨石灯光地台与一体化悬浮梳妆桌。',
    links: [
      { to: '06_master_bath', label: '进入 主卫', yaw: 78, pitch: -20 },
      { to: '01_living', label: '返回 客厅', yaw: 118, pitch: -18 }
    ],
    infos: [
      { yaw: 0, pitch: 4, label: '不对称洞石灯槽', title: '主卧床头立体护墙与洞石灯槽', desc: '1060mm 浅可可哑光护墙 + 300mm 内凹洞石洗墙灯槽，柔和抬升 2550mm 紧凑层高的空间呼吸感。', img: './photos/06_夫妻主卧.jpg' },
      { yaw: 58, pitch: -8, label: '悬浮衣柜+水磨石地台', title: '悬浮奶白衣柜与一体化梳妆桌', desc: '衣柜离地悬空于 220mm 水磨石地台之上并暗藏 3000K 洗地灯带，侧开放格自然延伸出 880mm 悬浮梳妆桌。', img: './photos/06_夫妻主卧.jpg' }
    ]
  },
  {
    id: '06_master_bath', name: '主卫', area: '3.9㎡',
    title: '主卫 · 钻石淋浴房与悬浮浴室柜',
    meta: '1690 × 2280 mm · 仿洞石防滑砖 · 3500K 柔光镜与壁龛灯',
    x: 5450, y: 6250, initYaw: 32,
    pano: './panoramas/06_master_bath.jpg',
    photo: './photos/07_主卫.jpg',
    photoDesc: '墙地通铺暖灰仿洞石防滑哑光砖，右侧悬浮浴室柜配 3500K 柔光背光镜，东北角极窄黑框钻石淋浴房配 3000K 壁龛灯。',
    links: [
      { to: '05_master', label: '返回 夫妻主卧', yaw: -165, pitch: -22 }
    ],
    infos: []
  },
  {
    id: '07_girl', name: '女孩房', area: '11.6㎡',
    title: '女孩房（西南）· 奶杏与自然浅橡木',
    meta: '3880 × 2990 mm · 圆润软包床 · 靠窗独立学习书桌 · 通顶衣柜',
    x: 2450, y: 3350, initYaw: 180,
    pano: './panoramas/07_girl.jpg',
    photo: './photos/08_女孩房.jpg',
    photoDesc: '可可蛋奶主墙 + 柔和奶杏圆润防磕碰软包床 + 靠窗 1.44m 浅橡木书桌学习区 + 600mm 深通顶免拉手大衣柜，陪伴孩子从小学成长到高中。',
    links: [
      { to: '02_dining', label: '返回 餐客厅', yaw: 85, pitch: -20 }
    ],
    infos: []
  },
  {
    id: '08_boy', name: '男孩房', area: '9.8㎡',
    title: '男孩房（东北）· 暖灰雾蓝与胡桃木',
    meta: '3280 × 3000 mm · 靠窗 1.6m 学习书桌 · 2350mm 入口空调下吊',
    x: 12650, y: 5250, initYaw: 12,
    pano: './panoramas/08_boy.jpg',
    photo: './photos/09_男孩房.jpg',
    photoDesc: '暖浅灰墙面 + 静谧雾霾蓝软包床 + 温润木质靠窗学习桌 + 左侧通顶肤感暖灰衣柜，理性沉稳耐看。',
    links: [
      { to: '01_living', label: '返回 客厅', yaw: -125, pitch: -20 }
    ],
    infos: []
  }
];

const roomById = Object.fromEntries(ROOMS.map(r => [r.id, r]));

// =========================================================================
// THREE.JS SPHERICAL 720° VR ENGINE (60fps Mobile & Desktop Smoothness)
// =========================================================================
const canvas = document.getElementById('vrCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 0, 0);

// Inward-facing 360° Panorama Sphere (u=0.5 faces -Z North/Balcony!)
const sphereGeo = new THREE.SphereGeometry(50, 72, 48);
sphereGeo.scale(-1, 1, 1); // Flip inside-out so equirectangular maps cleanly without mirroring!
const sphereMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
// Rotate sphere so equirectangular u=0.5 aligns with -Z (North = yaw 0°)
sphereMesh.rotation.y = Math.PI / 2;
scene.add(sphereMesh);

const texLoader = new THREE.TextureLoader();
const customPanoUrls = {}; // Holds user's live-uploaded D5/Enscape panoramas

let curRoom = ROOMS[0];
let yaw = curRoom.initYaw;   // degrees: 0 = North (-Z), 90 = East (+X), 180 = South (+Z)
let pitch = 0;               // degrees: -80..+80
let targetYaw = yaw;
let targetPitch = 0;
let targetFov = 74;
let autoRotate = false;
let gyroEnabled = false;
let isTransitioning = false;

function yawPitchToVec3(yawDeg, pitchDeg, radius = 40) {
  const lon = THREE.MathUtils.degToRad(yawDeg);
  const lat = THREE.MathUtils.degToRad(pitchDeg);
  return new THREE.Vector3(
    radius * Math.cos(lat) * Math.sin(lon),
    radius * Math.sin(lat),
    -radius * Math.cos(lat) * Math.cos(lon)
  );
}

// =========================================================================
// BUILD MINI-MAP PINS & BOTTOM ROOM CAROUSEL
// =========================================================================
const minimapStage = document.getElementById('minimapStage');
const mapDots = {};
for (const r of ROOMS) {
  const { left, top } = cadToMapPct(r.x, r.y);
  const dot = document.createElement('button');
  dot.className = 'map-dot';
  dot.style.left = left + '%';
  dot.style.top = top + '%';
  dot.innerHTML = `<span>${r.name}</span>`;
  dot.addEventListener('click', e => { e.stopPropagation(); goToRoom(r.id); });
  minimapStage.appendChild(dot);
  mapDots[r.id] = dot;
}

const roomStrip = document.getElementById('roomStrip');
const roomCards = {};
for (const r of ROOMS) {
  const card = document.createElement('div');
  card.className = 'room-card';
  card.innerHTML = `
    <img src="${r.photo}" alt="${r.name}" loading="lazy" />
    <div class="room-card-info"><span>${r.name}</span><span>${r.area}</span></div>
  `;
  card.addEventListener('click', () => goToRoom(r.id));
  roomStrip.appendChild(card);
  roomCards[r.id] = card;
}

// =========================================================================
// 3D PROJECTED HOTSPOTS (FLOOR WALK RINGS + CRAFT INFO PINS)
// =========================================================================
const hotspotLayer = document.getElementById('hotspotLayer');
let activeHotspots = [];

function rebuildHotspots(room) {
  hotspotLayer.innerHTML = '';
  activeHotspots = [];

  for (const lk of room.links) {
    const dest = roomById[lk.to];
    if (!dest) continue;
    const hYaw = typeof lk.yaw === 'number' ? lk.yaw : bearingDeg(room, dest);
    const hPitch = typeof lk.pitch === 'number' ? lk.pitch : -22;

    const el = document.createElement('div');
    el.className = 'walk-pin';
    el.innerHTML = `<div class="walk-label">${lk.label}</div><div class="walk-ring"></div>`;
    el.addEventListener('click', e => { e.stopPropagation(); goToRoom(lk.to, hYaw); });
    hotspotLayer.appendChild(el);
    activeHotspots.push({ el, pos3D: yawPitchToVec3(hYaw, hPitch, 35) });
  }

  for (const inf of room.infos) {
    const el = document.createElement('div');
    el.className = 'info-pin';
    el.innerHTML = `<div class="info-dot">i</div><div class="info-tag">${inf.label}</div>`;
    el.addEventListener('click', e => {
      e.stopPropagation();
      openModal(inf.img, inf.title, inf.desc);
    });
    hotspotLayer.appendChild(el);
    activeHotspots.push({ el, pos3D: yawPitchToVec3(inf.yaw, inf.pitch, 35) });
  }
}

function updateHotspotPositions() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);

  for (const hs of activeHotspots) {
    const dir = hs.pos3D.clone().normalize();
    if (dir.dot(camDir) <= 0.15) {
      hs.el.style.display = 'none';
      continue;
    }
    const p = hs.pos3D.clone().project(camera);
    const sx = (p.x * 0.5 + 0.5) * w;
    const sy = (-p.y * 0.5 + 0.5) * h;
    if (sx < -80 || sx > w + 80 || sy < -80 || sy > h + 80) {
      hs.el.style.display = 'none';
    } else {
      hs.el.style.display = 'flex';
      hs.el.style.left = sx + 'px';
      hs.el.style.top = sy + 'px';
    }
  }
}

function updateRadarCone() {
  const { left: cx, top: cy } = cadToMapPct(curRoom.x, curRoom.y);
  const r = 18;
  const halfFov = Math.min(48, camera.fov * 0.55);
  const a1 = THREE.MathUtils.degToRad(yaw - halfFov - 90);
  const a2 = THREE.MathUtils.degToRad(yaw + halfFov - 90);
  // Adjust y radius for aspect ratio (15770 / 10380 ≈ 1.52)
  const rx = r;
  const ry = r * 1.52;
  const x1 = cx + rx * Math.cos(a1);
  const y1 = cy + ry * Math.sin(a1);
  const x2 = cx + rx * Math.cos(a2);
  const y2 = cy + ry * Math.sin(a2);
  document.getElementById('radarCone').setAttribute(
    'd',
    `M ${cx.toFixed(2)} ${cy.toFixed(2)} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rx} ${ry} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`
  );
}

// =========================================================================
// ROOM TRANSITION (Beike-Style Dolly Zoom + Crossfade)
// =========================================================================
const veil = document.getElementById('veil');

function loadRoomTexture(room, onDone) {
  const url = customPanoUrls[room.id] || room.pano;
  texLoader.load(
    url,
    tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      if (sphereMat.map) sphereMat.map.dispose();
      sphereMat.map = tex;
      sphereMat.needsUpdate = true;
      if (onDone) onDone();
    },
    undefined,
    () => {
      showToast('未找到全景图，请检查 panoramas/ 目录');
      if (onDone) onDone();
    }
  );
}

function goToRoom(roomId, walkYaw = null) {
  const next = roomById[roomId];
  if (!next || isTransitioning) return;
  if (next.id === curRoom.id && sphereMat.map) return;

  isTransitioning = true;
  if (walkYaw !== null) {
    targetYaw = walkYaw;
    targetFov = 54; // Smooth forward walk dolly-in!
  }
  veil.classList.add('on');

  setTimeout(() => {
    curRoom = next;
    targetYaw = next.initYaw;
    yaw = next.initYaw;
    targetPitch = 0;
    pitch = 0;
    targetFov = 74;
    camera.fov = 74;
    camera.updateProjectionMatrix();

    document.getElementById('uiRoomTitle').textContent = next.title;
    document.getElementById('uiRoomMeta').textContent = next.meta;
    Object.entries(mapDots).forEach(([id, el]) => el.classList.toggle('active', id === next.id));
    Object.entries(roomCards).forEach(([id, el]) => el.classList.toggle('active', id === next.id));
    roomCards[next.id]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });

    rebuildHotspots(next);
    loadRoomTexture(next, () => {
      veil.classList.remove('on');
      isTransitioning = false;
    });
  }, 240);
}

// =========================================================================
// POINTER / TOUCH / PINCH-ZOOM / GYROSCOPE INTERACTION
// =========================================================================
let dragging = false;
let lastX = 0, lastY = 0;
let pinchDist0 = 0, fov0 = 74;

canvas.addEventListener('pointerdown', e => {
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
  autoRotate = false;
  document.getElementById('btnAutoRotate').classList.remove('active');
});
window.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  const sens = camera.fov / 480;
  targetYaw -= dx * sens;
  targetPitch = Math.max(-72, Math.min(72, targetPitch + dy * sens));
});
window.addEventListener('pointerup', () => { dragging = false; });

// Scroll wheel zoom
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  targetFov = Math.max(46, Math.min(92, targetFov + e.deltaY * 0.04));
}, { passive: false });

// Mobile two-finger pinch zoom
canvas.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    pinchDist0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    fov0 = targetFov;
  }
}, { passive: true });
canvas.addEventListener('touchmove', e => {
  if (e.touches.length === 2 && pinchDist0 > 0) {
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    targetFov = Math.max(46, Math.min(92, fov0 * (pinchDist0 / d)));
  }
}, { passive: true });

// =========================================================================
// UI CONTROLS
// =========================================================================
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2400);
}

const detailModal = document.getElementById('detailModal');
function openModal(img, title, desc) {
  document.getElementById('modalImg').src = img;
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalSub').textContent = desc;
  detailModal.classList.add('show');
}
document.getElementById('modalClose').addEventListener('click', () => detailModal.classList.remove('show'));
detailModal.addEventListener('click', e => { if (e.target === detailModal) detailModal.classList.remove('show'); });

document.getElementById('btnPhoto').addEventListener('click', () => {
  openModal(curRoom.photo, `照片级写实大片 · ${curRoom.title}`, curRoom.photoDesc);
});

document.getElementById('btnAutoRotate').addEventListener('click', e => {
  autoRotate = !autoRotate;
  e.currentTarget.classList.toggle('active', autoRotate);
  showToast(autoRotate ? '已开启 360° 自动环视' : '已关闭自动环视');
});

document.getElementById('minimapToggle').addEventListener('click', () => {
  const wrap = document.getElementById('minimapWrap');
  const exp = wrap.classList.toggle('expanded');
  document.getElementById('minimapExpandTxt').textContent = exp ? '收起 ⤡' : '放大 ⤢';
});

// Mobile Gyroscope
document.getElementById('btnGyro').addEventListener('click', async e => {
  const btn = e.currentTarget;
  if (!gyroEnabled && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    try {
      const perm = await DeviceOrientationEvent.requestPermission();
      if (perm !== 'granted') { showToast('未获取手机陀螺仪权限'); return; }
    } catch { showToast('当前设备不支持陀螺仪'); return; }
  }
  gyroEnabled = !gyroEnabled;
  btn.classList.toggle('active', gyroEnabled);
  showToast(gyroEnabled ? '已开启手机陀螺仪（转动手机即可看房）' : '已关闭陀螺仪');
});

window.addEventListener('deviceorientation', e => {
  if (!gyroEnabled || e.alpha === null) return;
  targetYaw = -e.alpha;
  if (e.beta !== null) targetPitch = Math.max(-60, Math.min(60, e.beta - 80));
});

// Live Drop-In D5 / Enscape 2:1 Equirectangular Panorama Replacement!
const fileInput = document.getElementById('panoFileInput');
document.getElementById('btnUploadPano').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  customPanoUrls[curRoom.id] = url;
  loadRoomTexture(curRoom, () => {
    showToast(`已替换「${curRoom.name}」为您的 D5/Enscape 全景图！`);
  });
});

// Expose hook for testing
window.__VR__ = { goToRoom, rooms: ROOMS };

// Boot first room
document.getElementById('uiRoomTitle').textContent = curRoom.title;
document.getElementById('uiRoomMeta').textContent = curRoom.meta;
mapDots[curRoom.id].classList.add('active');
roomCards[curRoom.id].classList.add('active');
rebuildHotspots(curRoom);
loadRoomTexture(curRoom);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  if (autoRotate && !dragging) targetYaw += 0.08;

  yaw += (targetYaw - yaw) * 0.12;
  pitch += (targetPitch - pitch) * 0.12;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * 0.12;
    camera.updateProjectionMatrix();
  }

  const lookTarget = yawPitchToVec3(yaw, pitch, 10);
  camera.lookAt(lookTarget);

  renderer.render(scene, camera);
  updateHotspotPositions();
  updateRadarCone();
}
animate();
