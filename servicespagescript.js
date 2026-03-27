// Initialize Three.js scene
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.position = 'fixed';
renderer.domElement.style.top = '0';
renderer.domElement.style.left = '0';
renderer.domElement.style.zIndex = '-1';
renderer.domElement.style.pointerEvents = 'none';
document.getElementById('animated-background').appendChild(renderer.domElement);

// Create particles
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 5000;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 50;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// Enhanced particle material
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.005,
    color: 0x00ff00,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});

// Add color variation to particles
const colors = new Float32Array(particlesCount * 3);
for (let i = 0; i < particlesCount; i++) {
    const i3 = i * 3;
    colors[i3] = Math.random();
    colors[i3 + 1] = Math.random();
    colors[i3 + 2] = Math.random();
}
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
particlesMaterial.vertexColors = true;

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Position camera
camera.position.z = 15;

// Mouse movement tracking
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Enhanced animation loop
function animate() {
    requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    particlesMesh.rotation.y = time * 0.1;
    particlesMesh.rotation.x = time * 0.15;

    particlesMesh.position.x = Math.sin(time * 0.3) * 0.1 + mouseX * 0.1;
    particlesMesh.position.y = Math.cos(time * 0.2) * 0.1 + mouseY * 0.1;

    renderer.render(scene, camera);
}

animate();

// Window resize handling
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animate service boxes and info box
document.addEventListener('DOMContentLoaded', () => {
    const serviceBoxes = document.querySelectorAll('.service-box');
    const infoBox = document.querySelector('.info-box');

    serviceBoxes.forEach((box, index) => {
        box.style.opacity = '0';
        box.style.transform = 'translateY(50px)';

        setTimeout(() => {
            box.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            box.style.opacity = '1';
            box.style.transform = 'translateY(0)';
        }, index * 200);

        box.addEventListener('mousemove', (e) => {
            const rect = box.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            box.style.setProperty('--mouse-x', `${x}px`);
            box.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // Animate info box
    if (infoBox) {
        setTimeout(() => {
            infoBox.classList.add('visible');
        }, serviceBoxes.length * 200 + 200); // Appear after service boxes
    }
});

// Add parallax effect to background
document.addEventListener('mousemove', (e) => {
    const mouseX = e.clientX / window.innerWidth - 0.5;
    const mouseY = e.clientY / window.innerHeight - 0.5;

    gsap.to(scene.rotation, {
        x: mouseY * 0.1,
        y: -mouseX * 0.1,
        duration: 1
    });
});

// Add a subtle floating animation to service boxes and info box
function floatingAnimation() {
    const serviceBoxes = document.querySelectorAll('.service-box');
    const infoBox = document.querySelector('.info-box');

    serviceBoxes.forEach((box, index) => {
        gsap.to(box, {
            y: Math.sin(Date.now() / 1000 + index) * 10,
            duration: 2,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut"
        });
    });

    if (infoBox) {
        gsap.to(infoBox, {
            y: Math.sin(Date.now() / 1000) * 5, // Smaller amplitude for subtle effect
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut"
        });
    }
}

floatingAnimation();