import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { ROBOT_VOICE, selectRobotVoice } from "./robotVoice";
import { useRobotVoice } from "./useRobotVoice";
import { ROBOT_INTRODUCTION } from "@/data/robot";

afterEach(() => vi.unstubAllGlobals());

const voice = (name: string, lang: string) => ({ name, lang, localService: true }) as SpeechSynthesisVoice;

describe("robot introduction", () => {
  it("uses a full-volume, deeper and measured speaking voice", () => {
    expect(ROBOT_VOICE).toEqual({ rate: 0.86, pitch: 0.62, volume: 1 });
  });
  it("prefers an available stronger English voice", () => {
    expect(selectRobotVoice([voice("Microsoft Neerja", "en-IN"), voice("Google UK English Male", "en-GB")])?.name).toBe("Google UK English Male");
  });
  it("includes the owner's education, projects, certifications and distinction", () => {
    expect(ROBOT_INTRODUCTION).toContain("second year");
    expect(ROBOT_INTRODUCTION).toContain("Bon Secours College for Women, Autonomous, Thanjavur");
    expect(ROBOT_INTRODUCTION).toContain("fifth project");
    expect(ROBOT_INTRODUCTION).toContain("several certifications");
    expect(ROBOT_INTRODUCTION).toContain("first class with distinction");
  });
  it("starts and stops audible speech state through the voice controls", () => {
    class MockUtterance {
      text: string; lang = ""; rate = 1; pitch = 1; volume = 1; voice: SpeechSynthesisVoice | null = null;
      onstart: SpeechSynthesisUtterance["onstart"] = null;
      onend: SpeechSynthesisUtterance["onend"] = null;
      onerror: SpeechSynthesisUtterance["onerror"] = null;
      constructor(text: string) { this.text = text; }
    }
    const speak = vi.fn((utterance: SpeechSynthesisUtterance) => utterance.onstart?.call(utterance, {} as SpeechSynthesisEvent));
    const cancel = vi.fn();
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("speechSynthesis", { getVoices: () => [], speak, cancel, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const { result, unmount } = renderHook(() => useRobotVoice());
    act(() => result.current.speak("Hi. This is IV."));
    expect(speak).toHaveBeenCalledTimes(2);
    expect(result.current.speaking).toBe(true);
    act(() => result.current.stop());
    expect(cancel).toHaveBeenCalled();
    expect(result.current.speaking).toBe(false);
    unmount();
  });
});
