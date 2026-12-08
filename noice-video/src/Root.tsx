import React from 'react';
import {Composition} from 'remotion';
import {NoiceReel} from './NoiceReel';
export const Root: React.FC = () => (
  <>
    <Composition id="NoiceReel" component={NoiceReel} durationInFrames={3600} fps={30} width={1080} height={1920} defaultProps={{captions: true}} />
  </>
);
