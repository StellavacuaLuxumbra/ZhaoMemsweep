import * as THREE from 'three';

// Global variables
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let configModule: any = null;
let startTime: number = 0;

// Camera state
const cameraState = {
  position: new THREE.Vector3(0, 5, 10),
  pitch: -0.3,
  yaw: 0,
  fov: 75,
};

// MIDI track visualization groups
const midiGroups: THREE.Group[] = [];

/**
 * Initialize the 3D scene
 */
function init(): void {
  // Create scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a0a);

  // Create camera
  camera = new THREE.PerspectiveCamera(
    cameraState.fov,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  updateCameraTransform();

  // Create renderer
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);

  // Add lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(10, 20, 10);
  scene.add(directionalLight);

  // Create grid helper
  const gridHelper = new THREE.GridHelper(50, 50, 0x444444, 0x222222);
  scene.add(gridHelper);

  // Add axes helper
  const axesHelper = new THREE.AxesHelper(5);
  scene.add(axesHelper);

  // Create sample MIDI-like tracks (colored boxes representing notes)
  createSampleMIDITracks();

  // Handle window resize
  window.addEventListener('resize', onWindowResize);

  // Start animation loop
  startTime = performance.now();
  animate();
}

/**
 * Create sample MIDI track visualization
 */
function createSampleMIDITracks(): void {
  const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff];
  
  for (let track = 0; track < 5; track++) {
    const group = new THREE.Group();
    
    // Create notes for this track
    for (let note = 0; note < 20; note++) {
      const geometry = new THREE.BoxGeometry(0.8, 0.3, 0.5);
      const material = new THREE.MeshPhongMaterial({ 
        color: colors[track % colors.length],
        emissive: colors[track % colors.length],
        emissiveIntensity: 0.3,
      });
      const cube = new THREE.Mesh(geometry, material);
      
      // Position notes in a pattern
      cube.position.set(
        track * 2 - 4,
        note * 0.5 + 1,
        Math.sin(note * 0.5) * 3
      );
      
      group.add(cube);
    }
    
    scene.add(group);
    midiGroups.push(group);
  }
}

/**
 * Update camera transform based on current state
 */
function updateCameraTransform(): void {
  // Apply FOV
  camera.fov = cameraState.fov;
  camera.updateProjectionMatrix();

  // Calculate position from spherical coordinates
  const radius = cameraState.position.length();
  const theta = cameraState.yaw;
  const phi = Math.PI / 2 + cameraState.pitch;

  cameraState.position.x = radius * Math.sin(phi) * Math.cos(theta);
  cameraState.position.y = radius * Math.cos(phi);
  cameraState.position.z = radius * Math.sin(phi) * Math.sin(theta);

  camera.position.copy(cameraState.position);
  camera.lookAt(0, 0, 0);
}

/**
 * Apply configuration from loaded TypeScript module
 */
function applyConfig(config: any): void {
  if (!config) return;

  // Apply position
  if (Array.isArray(config.position) && config.position.length === 3) {
    cameraState.position.set(config.position[0], config.position[1], config.position[2]);
  }
  
  // Apply individual coordinates
  if (typeof config.x === 'number') cameraState.position.x = config.x;
  if (typeof config.y === 'number') cameraState.position.y = config.y;
  if (typeof config.z === 'number') cameraState.position.z = config.z;

  // Apply rotations
  if (typeof config.pitch === 'number') cameraState.pitch = config.pitch;
  if (typeof config.yaw === 'number') cameraState.yaw = config.yaw;

  // Apply FOV
  if (typeof config.fov === 'number') cameraState.fov = config.fov;

  updateCameraTransform();
}

/**
 * Load and execute TypeScript/JavaScript configuration file
 */
async function loadConfigFile(file: File): Promise<void> {
  const statusDiv = document.getElementById('status') as HTMLElement;
  const infoDiv = document.getElementById('info') as HTMLElement;

  try {
    statusDiv.textContent = 'Loading...';
    
    const text = await file.text();
    
    // Create a blob URL for the module
    const blob = new Blob([text], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    
    // Import the module
    configModule = await import(url);
    
    // Get initial config
    const config = configModule.defaultConfig || configModule;
    applyConfig(config);
    
    statusDiv.textContent = `✓ ${file.name}`;
    infoDiv.textContent = `Loaded: ${file.name}\nPosition: [${cameraState.position.x.toFixed(2)}, ${cameraState.position.y.toFixed(2)}, ${cameraState.position.z.toFixed(2)}]\nPitch: ${cameraState.pitch.toFixed(3)} rad\nYaw: ${cameraState.yaw.toFixed(3)} rad\nFOV: ${cameraState.fov}°`;
    
    // Clean up blob URL
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    
  } catch (error) {
    console.error('Error loading config:', error);
    statusDiv.textContent = '✗ Error loading file';
    infoDiv.textContent = `Error: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/**
 * Handle window resize
 */
function onWindowResize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Animation loop
 */
function animate(): void {
  requestAnimationFrame(animate);

  const time = (performance.now() - startTime) / 1000;

  // Check if config has updateCamera function
  if (configModule && typeof configModule.updateCamera === 'function') {
    try {
      const newConfig = configModule.updateCamera(time);
      applyConfig(newConfig);
    } catch (error) {
      console.error('Error in updateCamera:', error);
    }
  }

  // Rotate MIDI groups slightly for visual effect
  midiGroups.forEach((group, index) => {
    group.rotation.y = time * 0.1 + index * 0.2;
  });

  renderer.render(scene, camera);
}

/**
 * Setup file input handler
 */
function setupFileInput(): void {
  const loadBtn = document.getElementById('loadBtn') as HTMLButtonElement;
  const fileInput = document.getElementById('fileInput') as HTMLInputElement;

  loadBtn.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      loadConfigFile(target.files[0]);
      // Reset input so same file can be selected again
      target.value = '';
    }
  });
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  init();
  setupFileInput();
});
