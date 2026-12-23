import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { TrackballControls } from 'three/addons/controls/TrackballControls.js';

document.querySelectorAll('.bottle-viewer').forEach(function (el) {
    const modelUrl = el.dataset.model;
    if (!modelUrl) return;

    // 場景、相機、渲染器
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    // 燈光設定（環境光 + 定向光）
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(3, 5, 4);
    scene.add(light);

    // 軌跡球控制：XYZ 都能轉（停用縮放與平移）
    const controls = new TrackballControls(camera, renderer.domElement);
    controls.noZoom = true;
    controls.noPan = true;
    controls.rotateSpeed = 3;
    controls.staticMoving = false;
    controls.dynamicDampingFactor = 0.1;

    // 讓半徑 1 的球剛好放進框內（以較窄的那邊為準）
    function fitCamera() {
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
        const fov = Math.min(vFov, hFov);
        const dist = (1 / Math.sin(fov / 2)) * 1.1;
        camera.position.setLength(dist);
        camera.updateProjectionMatrix();
    }

    // 載入模型：置中，並用包圍球縮放，轉到任何角度都不會被切掉
    new GLTFLoader().load(
        modelUrl,
        function (gltf) {
            const model = gltf.scene;

            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            model.position.sub(center);

            const sphere = box.getBoundingSphere(new THREE.Sphere());
            const pivot = new THREE.Group();
            pivot.add(model);
            pivot.scale.setScalar(1 / sphere.radius);
            scene.add(pivot);

            fitCamera();
        },
        undefined,
        function (err) {
            console.error('模型載入失敗：', modelUrl, err);
        }
    );

    // 跟著容器大小調整畫布與相機比例
    function resize() {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        controls.handleResize();
        fitCamera();
    }
    new ResizeObserver(resize).observe(el);
    resize();

    // 畫面外就停止繪製，省效能
    let visible = true;
    new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
    }).observe(el);

    // 動畫渲染迴圈
    (function animate() {
        requestAnimationFrame(animate);
        if (!visible) return;
        controls.update();
        renderer.render(scene, camera);
    })();
});

/*
 * bottles.js 功能備註：
 * - 針對每個 .bottle-viewer 建立獨立的 Three.js 場景、相機與透明抗鋸齒渲染器
 * - 載入 data-model 指定的 .glb 3D 模型，自動置中並依包圍球等比縮放
 * - 啟用 TrackballControls 支援自由旋轉，並依容器比例自動調整鏡頭距離
 * - 透過 ResizeObserver 響應尺寸變化、IntersectionObserver 在離開視窗時暫停渲染以節省效能
 */