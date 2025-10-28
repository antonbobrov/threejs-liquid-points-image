import { Color, TextureLoader } from 'three';
import { Plane } from './Plane';
import { Webgl } from './webgl';

export function setup() {
  const container = document.getElementById('scene');
  if (!container) {
    return;
  }

  const webgl = new Webgl(container, { far: 999000 });
  webgl.play();

  webgl.scene.background = new Color(0x323);

  const loader = new TextureLoader();
  const map = loader.load('map.jpg');
  const outlineMap = loader.load('outline.jpg');

  const plane = new Plane({
    webgl,
    map,
    outlineMap,
  });

  console.log(plane);
}
