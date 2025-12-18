// 3D Robot Implementation using Three.js
// Premium Visuals: Dark Neutral + White/Ice-Blue Glow

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

class Robot {
    constructor() {
        this.container = document.getElementById('robot-container');
        if (!this.container) return;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.robotGroup = null;
        this.headGroup = null;
        this.glowElements = []; // To update intensity

        this.mouseX = 0;
        this.mouseY = 0;

        this.windowHalfX = window.innerWidth / 2;
        this.windowHalfY = window.innerHeight / 2;

        this.init();
        this.animate();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();

        // Camera setup
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
        this.camera.position.z = 6;
        this.camera.position.y = 0.5;

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        this.container.appendChild(this.renderer.domElement);

        // --- LIGHTING (Selective, High Contrast) ---

        // 1. Key Light (Cool White) - Top Right
        // Main illumination for the face/body
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
        keyLight.position.set(5, 5, 5);
        this.scene.add(keyLight);

        // 2. Rim Light (White/Ice) - Back Left
        // Outlines the silhouette against the black background
        const rimLight = new THREE.SpotLight(0xe0f0ff, 5.0);
        rimLight.position.set(-5, 5, -5);
        rimLight.lookAt(0, 0, 0);
        this.scene.add(rimLight);

        // Ambient Light (Increased for color visibility)
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        // Robot Geometry
        this.createRobot();

        // Event Listeners
        document.addEventListener('mousemove', this.onDocumentMouseMove.bind(this));
        window.addEventListener('resize', this.onWindowResize.bind(this));
    }

    createRobot() {
        this.robotGroup = new THREE.Group();
        this.robotGroup.position.y = 0.2;
        // Scale up by another 15% (Total ~30% larger than original)
        this.robotGroup.scale.set(1.3, 1.3, 1.3);
        this.scene.add(this.robotGroup);

        // --- MATERIALS (Wall-E Aesthetic) ---

        // Bright Wall-E Yellow/Orange
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xffae00, // Vibrant Orange-Yellow
            roughness: 0.6, // Painted metal look
            metalness: 0.4,
        });

        // Grey Metal (Details)
        const detailMaterial = new THREE.MeshStandardMaterial({
            color: 0x888888, // Lighter grey
            roughness: 0.5,
            metalness: 0.7,
        });

        // Tracks (Dark Rubber)
        const trackMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.9,
            metalness: 0.2,
        });

        // Glow Material (White/Ice-Blue Emissive - Kept for eyes)
        const glowMaterial = new THREE.MeshStandardMaterial({
            color: 0x000000,
            emissive: 0xe0f0ff, // Ice Blue / White
            emissiveIntensity: 2.0,
            roughness: 0.0,
            metalness: 0.0
        });

        // Lens Material (Black Glass)
        const lensMaterial = new THREE.MeshStandardMaterial({
            color: 0x000000,
            roughness: 0.0,
            metalness: 1.0,
        });

        // --- BODY ---
        const bodyGroup = new THREE.Group();
        this.robotGroup.add(bodyGroup);

        // Main Cube Body
        const bodyGeo = new THREE.BoxGeometry(1.2, 1.0, 1.0);
        const body = new THREE.Mesh(bodyGeo, bodyMaterial);
        body.position.y = -0.5;
        bodyGroup.add(body);

        // Chest Panel (Glow - Dim White)
        const chestGeo = new THREE.BoxGeometry(0.6, 0.4, 0.05);
        const chest = new THREE.Mesh(chestGeo, glowMaterial);
        chest.position.set(0, -0.5, 0.5);
        bodyGroup.add(chest);
        this.glowElements.push(chest);

        // Front Plate Frame
        const plateGeo = new THREE.BoxGeometry(0.8, 0.6, 0.1);
        const plate = new THREE.Mesh(plateGeo, detailMaterial);
        plate.position.set(0, -0.5, 0.48);
        bodyGroup.add(plate);

        // --- TRACKS ---
        const createTrack = (xOffset) => {
            const trackGroup = new THREE.Group();
            trackGroup.position.x = xOffset;
            trackGroup.position.y = -1.0;

            const trackGeo = new THREE.BoxGeometry(0.4, 0.6, 1.4);
            const track = new THREE.Mesh(trackGeo, trackMaterial);
            trackGroup.add(track);

            // Wheels
            const wheelGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.42, 16);
            wheelGeo.rotateZ(Math.PI / 2);

            const wheel1 = new THREE.Mesh(wheelGeo, detailMaterial);
            wheel1.position.z = 0.4;
            wheel1.position.y = -0.2;
            trackGroup.add(wheel1);

            const wheel2 = new THREE.Mesh(wheelGeo, detailMaterial);
            wheel2.position.z = -0.4;
            wheel2.position.y = -0.2;
            trackGroup.add(wheel2);

            return trackGroup;
        };

        bodyGroup.add(createTrack(-0.8));
        bodyGroup.add(createTrack(0.8));

        // --- NECK ---
        const neckGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 16);
        const neck = new THREE.Mesh(neckGeo, detailMaterial);
        neck.position.y = 0.3;
        bodyGroup.add(neck);

        // --- HEAD GROUP (Rotates) ---
        this.headGroup = new THREE.Group();
        this.headGroup.position.y = 0.6;
        this.robotGroup.add(this.headGroup);

        // Wall-E Style Eyes (Binoculars)
        const eyeSpacing = 0.65;

        const createEyeUnit = (xOffset) => {
            const unitGroup = new THREE.Group();
            unitGroup.position.x = xOffset;

            // Housing
            const housingGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.8, 32);
            housingGeo.rotateX(Math.PI / 2);
            const housing = new THREE.Mesh(housingGeo, bodyMaterial);
            unitGroup.add(housing);

            // Back Box
            const backGeo = new THREE.BoxGeometry(1, 0.8, 1);
            const back = new THREE.Mesh(backGeo, bodyMaterial);
            back.position.z = -0.4;
            back.scale.set(0.9, 0.9, 1);
            unitGroup.add(back);

            // Lens
            const lensGeo = new THREE.SphereGeometry(0.4, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.2);
            lensGeo.rotateX(-Math.PI / 2);
            const lens = new THREE.Mesh(lensGeo, lensMaterial);
            lens.position.z = 0.35;
            unitGroup.add(lens);

            // Iris/Glow (Bright White)
            const irisGeo = new THREE.CircleGeometry(0.18, 32);
            const iris = new THREE.Mesh(irisGeo, glowMaterial);
            iris.position.z = 0.46;
            unitGroup.add(iris);
            this.glowElements.push(iris);

            // Brow
            const browGeo = new THREE.BoxGeometry(1.1, 0.1, 1.2);
            const brow = new THREE.Mesh(browGeo, detailMaterial);
            brow.position.y = 0.45;
            brow.position.z = -0.1;
            brow.rotation.z = xOffset > 0 ? 0.1 : -0.1;
            unitGroup.add(brow);

            return unitGroup;
        };

        this.headGroup.add(createEyeUnit(-eyeSpacing / 2));
        this.headGroup.add(createEyeUnit(eyeSpacing / 2));

        // Bridge
        const bridgeGeo = new THREE.BoxGeometry(0.5, 0.2, 0.5);
        const bridge = new THREE.Mesh(bridgeGeo, detailMaterial);
        bridge.position.y = -0.4;
        this.headGroup.add(bridge);
    }

    onDocumentMouseMove(event) {
        this.mouseX = (event.clientX - this.windowHalfX) / 2;
        this.mouseY = (event.clientY - this.windowHalfY) / 2;
    }

    onWindowResize() {
        if (!this.container) return;
        this.windowHalfX = window.innerWidth / 2;
        this.windowHalfY = window.innerHeight / 2;

        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.aspect = aspect;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        this.render();
    }

    render() {
        const now = Date.now();

        // 1. Breathing Animation (Idle)
        const breathingSpeed = 0.002;
        const breathingAmp = 0.05;
        this.robotGroup.position.y = 0.2 + Math.sin(now * breathingSpeed) * breathingAmp;

        // 2. Target Rotation Calculation
        const limitX = Math.PI / 4;
        const limitY = Math.PI / 3;

        const normX = this.mouseX / this.windowHalfX;
        const normY = this.mouseY / this.windowHalfY;

        const targetY = normX * limitY;
        const targetX = normY * limitX;

        // 3. Motion: Smooth Tracking
        // Responsiveness increases when cursor is near (bottom-right)
        let lerpFactor = 0.04; // Default slow/heavy
        let targetIntensity = 2.0; // Base glow

        // Check proximity to bottom-right (positive X, positive Y)
        if (normX > 0 && normY > 0) {
            const proximity = normX * normY; // 0 to 1
            lerpFactor = 0.04 + (proximity * 0.06); // Up to 0.1 (faster)
            targetIntensity = 2.0 + (proximity * 3.0); // Up to 5.0 (very bright)
        }

        if (this.headGroup) {
            this.headGroup.rotation.y += (targetY - this.headGroup.rotation.y) * lerpFactor;
            this.headGroup.rotation.x += (targetX - this.headGroup.rotation.x) * lerpFactor;

            // Micro-stabilization
            this.headGroup.rotation.y += Math.sin(now * 0.003) * 0.002;
        }

        // 4. Interaction: Glow Intensity
        this.glowElements.forEach(mesh => {
            if (mesh.material.emissiveIntensity !== undefined) {
                mesh.material.emissiveIntensity += (targetIntensity - mesh.material.emissiveIntensity) * 0.05;
            }
        });

        this.renderer.render(this.scene, this.camera);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Robot();
});
