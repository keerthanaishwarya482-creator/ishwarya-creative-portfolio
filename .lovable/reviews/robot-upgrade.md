# Robot portfolio upgrade

## Existing site
The active portfolio uses React 19, TanStack Start, Three.js, and a shared CSS design system. Its public page contains the owner’s introduction, portrait, four projects, skills, five certificate images, services, and contact form. Lovable Cloud already provides contact-message storage and a private admin inbox. The uploaded ZIP is a static older reference, not a replacement for the active site.

## Implementation
1. Add a full-bleed laboratory hero with an original silver-and-white articulated humanoid. Preserve the introduction and buttons; retain the portrait alongside About.
2. Animate separate head, eyes, chest, shoulder, elbow, and hand groups. Add idle motion, blinking, welcome waves, damped pointer tracking, and tap/keyboard greetings.
3. Provide predefined, dismissible companion messages, including skills, projects, and contact responses. No AI service is used.
4. Reuse existing sections and content with holographic borders, restrained tilt, section reveals, and certificate zoom.
5. Lazy-load the scene in the browser, use shared geometry/materials, limit particles, adapt pixel ratio, pause offscreen, and support reduced motion and WebGL fallback.
6. Verify rendering, controls, mobile layout, content, navigation, and the public contact form. Do not change authentication or data permissions.

## Model and licensing
Quaternius’s CC0 Animated Robot pack was checked, but it is explicitly a cute character and only offers FBX/OBJ/Blend. Kenney’s character page was unavailable. Use original procedural geometry instead of an unsuitable or unlicensed model. Keep model construction separate from scene and interaction code so a compatible licensed model can replace it later.