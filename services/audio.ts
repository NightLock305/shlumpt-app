import { Audio } from "expo-av";

let currentSound: Audio.Sound | null = null;

export async function configureAudio(): Promise<void> {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    staysActiveInBackground: true,
    playsInSilentModeIOS: true,
    shouldDuckAndroid: false,
    playThroughEarpieceAndroid: false,
  });
}

export async function playAlarmSound(soundId: string = "default"): Promise<void> {
  await stopAlarmSound();

  // For now use the system default; custom sounds will be bundled assets
  const { sound } = await Audio.Sound.createAsync(
    require("@/assets/sounds/alarm-default.mp3"),
    {
      isLooping: true,
      volume: 1.0,
      shouldPlay: true,
    }
  );

  currentSound = sound;
}

export async function stopAlarmSound(): Promise<void> {
  if (currentSound) {
    try {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
    } catch {
      // Sound may already be unloaded
    }
    currentSound = null;
  }
}
