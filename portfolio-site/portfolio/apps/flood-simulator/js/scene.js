/* Renderer, camera and orbit controls */
const cv = $('#gl'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 5, 3000);
cam.position.set(190, 230, 390);
const ctl = new THREE.OrbitControls(cam, cv);
ctl.target.set(0, 20, 0);
ctl.enableDamping = true;
ctl.dampingFactor = .07;
ctl.maxPolarAngle = 1.5;
ctl.minDistance = 60;
ctl.maxDistance = 1100;
ctl.autoRotateSpeed = .6;
