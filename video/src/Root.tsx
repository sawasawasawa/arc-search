// ABOUTME: Root component defining all video compositions
// ABOUTME: Sets up Arc Search promo as a 25-second square video for X/Twitter

import { Composition } from "remotion";
import { ArcSearchPromo } from "./ArcSearchPromo";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="ArcSearchPromo"
        component={ArcSearchPromo}
        durationInFrames={30 * 30}
        fps={30}
        width={1080}
        height={1080}
      />
    </>
  );
};
