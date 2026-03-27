// Set up the scene, camera, and renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({alpha: true});
const container = document.getElementById('3d-model');

// Function to update renderer size
function updateRendererSize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
}

// Initial setup
renderer.setPixelRatio(window.devicePixelRatio); // Fix for high-DPI displays
renderer.setSize(300, 300); // Set an initial size
container.appendChild(renderer.domElement);

// Create a rounded double-pointed arrow geometry
function createRoundedDoubleArrowGeometry() {
    const shape = new THREE.Shape();

    // Start at the top point
    shape.moveTo(0, 2);

    // Right side of the top arrow
    shape.quadraticCurveTo(0.7, 1.3, 1, 1);
    shape.lineTo(0.5, 1);

    // Right side of the shaft
    shape.lineTo(0.5, -1);

    // Right side of the bottom arrow
    shape.lineTo(1, -1);
    shape.quadraticCurveTo(0.7, -1.3, 0, -2);

    // Left side of the bottom arrow
    shape.quadraticCurveTo(-0.7, -1.3, -1, -1);
    shape.lineTo(-0.5, -1);

    // Left side of the shaft
    shape.lineTo(-0.5, 1);

    // Left side of the top arrow
    shape.lineTo(-1, 1);
    shape.quadraticCurveTo(-0.7, 1.3, 0, 2);

    const extrudeSettings = {
        steps: 2,
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.1,
        bevelSegments: 3
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
}

// Create displacement map for ripple effect
const displacementMap = new THREE.TextureLoader().load('https://threejs.org/examples/textures/water.jpg');
displacementMap.wrapS = displacementMap.wrapT = THREE.RepeatWrapping;

// Create a material with ripple effect
const arrowMaterial = new THREE.MeshPhongMaterial({
    color: 0x000000,
    side: THREE.DoubleSide,
    displacementMap: displacementMap,
    displacementScale: 0,
    displacementBias: 0
});

const arrowGeometry = createRoundedDoubleArrowGeometry();
const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial);
scene.add(arrow);

// Scale up the arrow to make it 3 times bigger
arrow.scale.set(3, 3, 3);

// Add lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0xffffff, 0.5);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

camera.position.z = 12;

// Variables for interaction
let isHovered = false;
let mouseX = 0, mouseY = 0;
let isSpinning = false;
let spinningTime = 0;
let spinVelocity = {x: 0, y: 0, z: 0};
let rippleIntensity = 0;

// Create particle system
const particlesCount = 1000;
const particles = new THREE.BufferGeometry();
const positions = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 20;
    positions[i + 1] = (Math.random() - 0.5) * 20;
    positions[i + 2] = (Math.random() - 0.5) * 20;
}

particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMaterial = new THREE.PointsMaterial({
    color: 0xaaaaaa,
    size: 0.05,
    transparent: true,
    opacity: 0.8
});

const particleSystem = new THREE.Points(particles, particleMaterial);
scene.add(particleSystem);

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    if (isSpinning) {
        // Erratic spinning animation
        arrow.rotation.x += spinVelocity.x;
        arrow.rotation.y += spinVelocity.y;
        arrow.rotation.z += spinVelocity.z;

        spinningTime += 0.016; // Assuming 60fps
        if (spinningTime > 2) { // Spin for 2 seconds
            isSpinning = false;
            spinningTime = 0;
        } else {
            // Gradually slow down the spin
            spinVelocity.x *= 0.98;
            spinVelocity.y *= 0.98;
            spinVelocity.z *= 0.98;
        }
    } else if (!isHovered) {
        // Normal rotation when not hovered
        arrow.rotation.x += 0.01;
        arrow.rotation.y += 0.01;
    } else {
        // Tilt towards cursor when hovered
        const halfWidth = container.clientWidth / 2;
        const halfHeight = container.clientHeight / 2;
        arrow.rotation.x += (mouseY - halfHeight) / halfHeight * 0.1 - arrow.rotation.x * 0.1;
        arrow.rotation.y += (mouseX - halfWidth) / halfWidth * 0.1 - arrow.rotation.y * 0.1;
    }

    // Update ripple effect
    if (isHovered) {
        rippleIntensity = Math.min(rippleIntensity + 0.05, 1);
    } else {
        rippleIntensity = Math.max(rippleIntensity - 0.05, 0);
    }
    arrowMaterial.displacementScale = rippleIntensity * 0.3;
    displacementMap.offset.x += 0.01;
    displacementMap.offset.y += 0.01;

    // Animate particles
    const positions = particleSystem.geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += 0.01; // Move particles upward
        if (positions[i + 1] > 10) positions[i + 1] = -10; // Reset position when out of view
    }
    particleSystem.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
}

animate();

// Event listeners for interactivity
container.addEventListener('mousemove', onMouseMove);
container.addEventListener('mouseenter', () => isHovered = true);
container.addEventListener('mouseleave', () => {
    isHovered = false;
});
container.addEventListener('click', onArrowClick);

function onMouseMove(event) {
    const rect = container.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
}

function onArrowClick() {
    if (!isSpinning) {
        isSpinning = true;
        spinVelocity = {
            x: (Math.random() - 0.5) * 0.5,
            y: (Math.random() - 0.5) * 0.5,
            z: (Math.random() - 0.5) * 0.5
        };
    }
}

// Handle window resizing
window.addEventListener('resize', onWindowResize, false);

function onWindowResize() {
    updateRendererSize();
}

// Initial call to set the correct size
onWindowResize();