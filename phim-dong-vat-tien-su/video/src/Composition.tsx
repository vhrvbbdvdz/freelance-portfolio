import { Composition } from "remotion";
import { CayThuocDa, DURATION, FPS } from "./CayThuocDa";
import { HanhTrinh, HANH_TRINH_DURATION } from "./HanhTrinh";
import { VoiMaMut, WRANGEL_DURATION } from "./VoiMaMut";

export const MyComposition = () => (
  <>
    <Composition id="CayThuocDa" component={CayThuocDa} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="VoiMaMut" component={VoiMaMut} durationInFrames={WRANGEL_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="HanhTrinh" component={HanhTrinh} durationInFrames={HANH_TRINH_DURATION} fps={FPS} width={1920} height={1080} />
  </>
);
