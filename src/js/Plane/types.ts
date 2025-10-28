import { Texture } from 'three';
import { Webgl } from '../webgl';

export type TProps = {
  webgl: Webgl;
  map: Texture;
  outlineMap: Texture;
};
