# Visual identity animation refinement

Only the icon-symbol module changed. Stages: 牛肉丸 → 單圓 → 四圓 → 魔方.
The existing meatball file, page styling, typography, other scenes and gallery are unchanged.
Single-circle → four-circle uses the original masks, ordering, easing and particle radii.
The new Canvas renderer deforms those same four-circle coordinates into rounded squares, interpolates four colours, assembles a black base and adds shallow extrusion. No new runtime dependencies or generated assets are used.
The final segment uses a reversible 1.2-second traversal. All interactions share one progress value and requestAnimationFrame loop.

Validation: production build; Chrome 1440×900 and 390×844; four controls, colour order, intermediate morph frame, rapid switches, forward/reverse scrolling, resume, presentation and replay. Screenshots in workspace work/cube-refinement. Image assets have no diff.
