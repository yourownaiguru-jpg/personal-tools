import React from "react";
import { Composition, registerRoot } from "remotion";
import { Sport } from "./Sport";
import { Story } from "./Story";

const size = { fps: 30, width: 1080, height: 1920 };
registerRoot(() => (
  <>
    <Composition id="Story" component={Story} durationInFrames={180} {...size} />
    <Composition id="Sport" component={Sport} durationInFrames={390} {...size} />
  </>
));
