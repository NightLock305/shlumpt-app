import { AudioModule, createAudioPlayer, AudioPlayer } from "expo-audio";
import { Asset } from "expo-asset";

// Pre-resolve assets to local URIs at module load time
const previewAsset = Asset.fromModule(require("@/assets/sounds/alarm-default.mp3"));
const alarmAsset = Asset.fromModule(require("@/assets/sounds/alarm-loop-30s.caf"));

let previewPlayer: AudioPlayer | null = null;
let previewTimeout: ReturnType<typeof setTimeout> | null = null;
let assetsReady = false;

/**
 * Download audio assets to local storage so AVPlayer can access them.
 * Called once at app startup.
 */
export async function initAudioAssets(): Promise<void> {
  if (assetsReady) return;
  try {
    await Promise.all([
      previewAsset.downloadAsync(),
      alarmAsset.downloadAsync(),
    ]);
    assetsReady = true;
  } catch (err) {
    console.warn("Failed to download audio assets:", err);
  }
}

function getPreviewSource(): { uri: string } | null {
  const uri = previewAsset.localUri ?? previewAsset.uri;
  return uri ? { uri } : null;
}

function getAlarmSource(): { uri: string } | null {
  const uri = alarmAsset.localUri ?? alarmAsset.uri;
  return uri ? { uri } : null;
}

/**
 * Play a 3-second preview of the alarm sound.
 * Stops any currently playing preview first.
 */
export async function playPreview(soundId?: string): Promise<void> {
  await stopPreview();
  if (soundId === "none") return;

  try {
    await AudioModule.setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: "mixWithOthers",
      shouldPlayInBackground: false,
    });

    // Ensure assets are downloaded
    if (!assetsReady) await initAudioAssets();

    const source = getPreviewSource();
    if (!source) {
      console.warn("Preview audio source not available");
      return;
    }

    const player = createAudioPlayer(source);
    previewPlayer = player;
    player.volume = 1.0;
    player.loop = false;
    player.play();

    previewTimeout = setTimeout(() => {
      stopPreview();
    }, 3000);
  } catch (err) {
    console.warn("Sound preview failed:", err);
  }
}

/**
 * Stop any currently playing preview.
 */
export async function stopPreview(): Promise<void> {
  if (previewTimeout) {
    clearTimeout(previewTimeout);
    previewTimeout = null;
  }
  if (previewPlayer) {
    try {
      previewPlayer.pause();
      previewPlayer.remove();
    } catch {}
    previewPlayer = null;
  }
}

/**
 * Create and start a looping alarm player.
 * Returns the player so the caller can stop it on dismiss/snooze.
 */
export async function createAlarmPlayer(): Promise<AudioPlayer> {
  await AudioModule.setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: "doNotMix",
    shouldPlayInBackground: true,
  });

  // Ensure assets are downloaded
  if (!assetsReady) await initAudioAssets();

  const source = getAlarmSource();
  if (!source) throw new Error("Alarm audio source not available");

  const player = createAudioPlayer(source);
  player.volume = 1.0;
  player.loop = true;
  player.play();
  return player;
}
