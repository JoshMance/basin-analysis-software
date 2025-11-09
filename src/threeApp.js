import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class Geo3DApplet extends HTMLElement {
  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
    this._root.innerHTML = `
      <style>
        :host { display: block; position: relative; width: 100%; height: 100%; }
        canvas { display: block; width: 100%; height: 100%; }
        .controls {
          position: absolute;
          top: 20px;
          right: 20px;
          background: rgba(0,0,0,0.7);
          color: white;
          padding: 15px;
          border-radius: 8px;
          font-family: system-ui;
          font-size: 14px;
        }
        .row { margin: 10px 0; }
        label { display: inline-block; width: 100px; }
        input[type="range"] { width: 120px; }
        button { margin: 5px 2px; padding: 5px 10px; }
      </style>
      <canvas></canvas>
      <div class="controls">
        <div class="row">
          <label>Exposure:</label>
          <input id="exposure" type="range" min="0.2" max="2.5" step="0.01" value="1.0" />
        </div>
        <div class="row">
          <label>Z Scale:</label>
          <input id="zscale" type="range" min="0.1" max="5" step="0.01" value="1" />
        </div>
        <div class="row">
          <button id="reset">Reset Camera</button>
          <button id="wireframe">Wireframe</button>
        </div>
      </div>
    `;

    this._canvas = this._root.querySelector('canvas');
    this._setupThree();
    this._createScene();
    this._setupUI();
    this._onResize = this._onResize.bind(this);
    this._animate = this._animate.bind(this);
  }

  connectedCallback() {
    this._resizeObserver = new ResizeObserver(this._onResize);
    this._resizeObserver.observe(this);
    this._onResize();
    requestAnimationFrame(this._animate);
  }

  disconnectedCallback() {
    this._resizeObserver?.disconnect();
    this._controls?.dispose();
    this._renderer?.dispose();
  }

  _setupThree() {
    this._renderer = new THREE.WebGLRenderer({ 
      canvas: this._canvas, 
      antialias: true 
    });
    this._renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this._renderer.setClearColor(0x222222);

    this._scene = new THREE.Scene();
    this._camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    this._camera.position.set(5, 5, 5);

    this._controls = new OrbitControls(this._camera, this._canvas);
    this._controls.enableDamping = true;
  }

  _createScene() {
    // Add basic lighting
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    this._scene.add(light);
    this._scene.add(new THREE.AmbientLight(0x404040, 0.4));

    // Add a simple grid
    const grid = new THREE.GridHelper(10, 10);
    this._scene.add(grid);

    // Add demo geometry - simple layered boxes
    this._modelGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const geometry = new THREE.BoxGeometry(4, 0.2, 3);
      const material = new THREE.MeshStandardMaterial({ 
        color: new THREE.Color().setHSL(i * 0.1, 0.7, 0.5) 
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = i * 0.3;
      this._modelGroup.add(mesh);
    }
    this._scene.add(this._modelGroup);
  }

  _setupUI() {
    const exposure = this._root.querySelector('#exposure');
    const zscale = this._root.querySelector('#zscale');
    const reset = this._root.querySelector('#reset');
    const wireframe = this._root.querySelector('#wireframe');

    exposure.addEventListener('input', () => {
      this._renderer.toneMappingExposure = parseFloat(exposure.value);
    });

    zscale.addEventListener('input', () => {
      this._modelGroup.scale.setY(parseFloat(zscale.value));
    });

    reset.addEventListener('click', () => {
      this._camera.position.set(5, 5, 5);
      this._controls.target.set(0, 0, 0);
      this._controls.update();
    });

    wireframe.addEventListener('click', () => {
      this._modelGroup.children.forEach(mesh => {
        mesh.material.wireframe = !mesh.material.wireframe;
      });
    });
  }

  _onResize() {
    const rect = this.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    
    this._camera.aspect = width / height;
    this._camera.updateProjectionMatrix();
    this._renderer.setSize(width, height, false);
  }

  _animate() {
    this._controls.update();
    this._renderer.render(this._scene, this._camera);
    requestAnimationFrame(this._animate);
  }
}

customElements.define('geo-3d-applet', Geo3DApplet);
