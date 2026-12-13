import { Composition } from "remotion";
import { CayThuocDa, DURATION, FPS } from "./CayThuocDa";

export const MyComposition = () => (
  <Composition id="CayThuocDa" component={CayThuocDa} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
);
