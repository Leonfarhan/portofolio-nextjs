import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

export const EASE_EDITORIAL = 'editorial';
export const EASE_EXPO_OUT = 'expoOut';

let registered = false;

if (typeof window !== 'undefined' && !registered) {
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText, ScrambleTextPlugin, CustomEase);
  CustomEase.create(EASE_EDITORIAL, '0.76, 0, 0.24, 1');
  CustomEase.create(EASE_EXPO_OUT, '0.16, 1, 0.3, 1');
  registered = true;
}

export { gsap, ScrollTrigger, Flip, SplitText, ScrambleTextPlugin, CustomEase };
