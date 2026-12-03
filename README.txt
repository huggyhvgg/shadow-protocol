SHADOW PROTOCOL — Prototype 0.1
================================

This is an early, playable, mobile-friendly 3D browser prototype and a foundation
for future Android packaging. It is NOT a finished console-quality game or APK.
This fixed build loads Three.js as a classic script, which is more compatible with
opening the extracted project in mobile browsers than the earlier ES-module build.

CONTENTS
- index.html: start screen and touch UI
- src/game.js: Three.js scene, player, camera, hotel lobby, patrol placeholders,
  collectible objective, keyboard and touch controls
- manifest.json: basic installable-web-app metadata

HOW TO RUN
1. Extract the ZIP completely; do not preview index.html inside the ZIP viewer.
2. Upload the complete extracted folder to a static web host, preserving the src folder.
3. Open the hosted index.html URL in Chrome on Android.
4. An internet connection is required to download Three.js from jsDelivr or its fallback CDN.
5. If the start screen shows COULD NOT START, follow the message and reload after checking the connection.

CONTROLS
- Phone: left virtual joystick to move; drag the right side to rotate camera;
  INTERACT collects the data drive when close.
- Keyboard: WASD to move; drag the right half of the screen / pointer to look.

NEXT DEVELOPMENT STEPS
- Replace placeholder character with optimized rigged 3D model and animations.
- Add collision, walls/doors, navigation, mission triggers and save system.
- Add proper stealth visibility/hearing AI (non-combat design).
- Optimize shadows, geometry, textures and draw calls for the target Android device.
- Wrap the web prototype in an Android app shell or port gameplay to a native engine.

TECH NOTES
- Built with Three.js 0.149.0 loaded as a browser script from jsDelivr, with an unpkg fallback.
- The prototype intentionally uses simple geometry so it loads on mid-range phones.
- Performance depends on browser, thermal state, memory and graphics settings.
