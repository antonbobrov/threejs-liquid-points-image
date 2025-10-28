import { PlaneGeometry, Points, ShaderMaterial, Vector2 } from 'three';
import { TProps } from './types';
import { Brush } from './Brush';

import noiseShader from './shaders/simplexNoise.glsl';
import vertexShader from './shaders/vertex.glsl';
import fragmentShader from './shaders/fragment.glsl';

export class Plane {
  private get webgl() {
    return this._props.webgl;
  }

  private _initWidth: number;

  private _initHeight: number;

  private _mesh: Points;

  private _brush: Brush;

  private _geometry: PlaneGeometry;

  private _material: ShaderMaterial;

  private _destructors: (() => void)[] = [];

  constructor(private _props: TProps) {
    const { webgl, map, outlineMap } = _props;

    // Save initial sizes
    this._initWidth = webgl.width;
    this._initHeight = webgl.height;

    // Create geometry
    this._geometry = new PlaneGeometry(
      this._initWidth,
      this._initHeight,
      300,
      300,
    );

    // Create shader material
    this._material = new ShaderMaterial({
      vertexShader: noiseShader + vertexShader,
      fragmentShader,
      transparent: true,
      uniforms: {
        u_time: { value: 0 },
        u_resolution: { value: new Vector2(this._initWidth, this._initHeight) },
        u_mapSize: { value: new Vector2(1, 1) },
        u_map: { value: map },
        u_outlineMap: { value: outlineMap },
        u_brushMap: { value: null },
      },
    });

    this._brush = new Brush((brushTexture) => {
      this._material.uniforms.u_brushMap.value = brushTexture;
    });

    // create mesh
    this._mesh = new Points(this._geometry, this._material);
    webgl.scene.add(this._mesh);

    // Resize
    this._destructors.push(webgl.callbacks.on('resize', () => this._resize()));

    // Render
    this._destructors.push(webgl.callbacks.on('render', () => this._render()));
  }

  /** Resize the scene */
  private _resize() {
    const { width, height } = this.webgl;

    // calculate mesh scale
    const widthScale = width / this._initWidth;
    const heightScale = height / this._initHeight;

    // set mesh scale
    this._mesh.scale.set(widthScale, heightScale, 1);

    // uniforms
    this._material.uniforms.u_resolution.value = new Vector2(width, height);
  }

  /** Render the scene */
  private _render() {
    const { uniforms } = this._material;
    const mapImage = this._props.map.image;

    this._brush.render();

    uniforms.u_time.value += 0.1;

    if (mapImage) {
      uniforms.u_mapSize.value = new Vector2(mapImage.width, mapImage.height);
    }
  }

  /** Destroy the scene */
  public destroy() {
    this.webgl.scene.remove(this._mesh);
    this._material.dispose();
    this._geometry.dispose();

    this._brush.destroy();

    this._destructors.forEach((destruct) => destruct());
  }
}
