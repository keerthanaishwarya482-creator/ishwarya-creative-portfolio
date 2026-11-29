// Restrained mechanical motion stays independent of the renderer for deterministic checks.
export const ROBOT_MOTION = { headYaw: 0.18, headPitch: 0.09, jaw: 0.018 };

export function robotPose(x: number, y: number) {
  return {
    headYaw: Math.max(-1, Math.min(1, x)) * ROBOT_MOTION.headYaw,
    headPitch: Math.max(-1, Math.min(1, -y)) * ROBOT_MOTION.headPitch,
  };
}

export function speechJaw(time: number, speaking: boolean, reducedMotion: boolean) {
  if (!speaking || reducedMotion) return 0;
  return (0.5 + 0.5 * Math.sin(time * 18)) * ROBOT_MOTION.jaw;
}
