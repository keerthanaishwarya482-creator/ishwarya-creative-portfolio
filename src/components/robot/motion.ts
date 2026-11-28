// Mechanical motion stays independent of the renderer for deterministic checks.
export const ROBOT_MOTION = { headYaw: 0.3, headPitch: 0.14, waveLift: 1.85, breath: 0.006 };

export function robotPose(time: number, x: number, y: number, greeting: number, wave: number) {
  const blinkPhase = time % 5.2;
  return {
    headYaw: Math.max(-1, Math.min(1, x)) * ROBOT_MOTION.headYaw,
    headPitch: Math.max(-1, Math.min(1, -y)) * ROBOT_MOTION.headPitch,
    headRoll: Math.sin(time * 0.55) * 0.014,
    breath: Math.sin(time * 1.3) * ROBOT_MOTION.breath,
    blink: blinkPhase > 4.9 ? Math.min(1, Math.max(0.06, Math.abs(blinkPhase - 5.04) / 0.14)) : 1,
    shoulder: 0.08 + greeting * ROBOT_MOTION.waveLift + Math.sin(time * 0.7) * 0.012 * (1 - greeting),
    elbow: -0.13 - greeting * 0.95,
    wrist: greeting * Math.sin(wave * Math.PI * 6) * 0.26,
  };
}