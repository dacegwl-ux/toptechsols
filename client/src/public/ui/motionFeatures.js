// Animation features for motion's <LazyMotion>, loaded as a separate chunk after the page is
// interactive so the main bundle stays small (the `m` components render normally meanwhile).
import { domMax } from 'motion/react';

export default domMax;
