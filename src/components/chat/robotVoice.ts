export const ROBOT_VOICE = { rate: 0.86, pitch: 0.62, volume: 1 } as const;

const strongVoiceNames = /prabhat|david|mark|daniel|alex|fred|\bmale\b/i;
const softerVoiceNames = /neerja|zira|samantha|victoria|susan|female/i;

export function selectRobotVoice(voices: SpeechSynthesisVoice[]) {
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
  return [...english].sort((a, b) => score(b) - score(a))[0] ?? null;
}

function score(voice: SpeechSynthesisVoice) {
  let value = 0;
  if (strongVoiceNames.test(voice.name)) value += 6;
  if (softerVoiceNames.test(voice.name)) value -= 4;
  if (voice.lang === "en-IN") value += 3;
  if (voice.lang === "en-GB") value += 2;
  if (voice.localService) value += 1;
  return value;
}
