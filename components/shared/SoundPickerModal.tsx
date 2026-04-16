import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ALARM_SOUNDS } from "@/utils/constants";
import { playPreview, stopPreview } from "@/services/audio";

interface SoundPickerModalProps {
  visible: boolean;
  currentSoundId: string;
  onSelect: (soundId: string) => void;
  onClose: () => void;
}

export function SoundPickerModal({
  visible,
  currentSoundId,
  onSelect,
  onClose,
}: SoundPickerModalProps) {
  const [selectedId, setSelectedId] = useState(currentSoundId);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedId(currentSoundId);
      setIsPlaying(false);
    } else {
      stopPreview();
      setIsPlaying(false);
    }
  }, [visible, currentSoundId]);

  useEffect(() => {
    return () => { stopPreview(); };
  }, []);

  async function handleTapSound(soundId: string) {
    setSelectedId(soundId);

    if (soundId === "none") {
      await stopPreview();
      setIsPlaying(false);
      return;
    }

    await playPreview(soundId);
    setIsPlaying(true);
    setTimeout(() => setIsPlaying(false), 3000);
  }

  function handleSave() {
    stopPreview();
    setIsPlaying(false);
    onSelect(selectedId);
    onClose();
  }

  function handleCancel() {
    stopPreview();
    setIsPlaying(false);
    setSelectedId(currentSoundId);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <TouchableOpacity
        className="flex-1 bg-black/40 justify-center px-8"
        activeOpacity={1}
        onPress={handleCancel}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {}}
          className="bg-creme rounded-3xl overflow-hidden border border-linen"
        >
          <View className="px-6 pt-6 pb-3">
            <Text className="text-charcoal text-lg font-bold">
              Alarm Sound
            </Text>
            <Text className="text-stone text-sm mt-1">
              Tap to preview, then save
            </Text>
          </View>

          <View className="px-4 pb-2">
            {ALARM_SOUNDS.map((sound) => {
              const isSelected = sound.id === selectedId;
              return (
                <TouchableOpacity
                  key={sound.id}
                  className={`flex-row items-center px-4 py-3.5 rounded-2xl mb-1.5 ${
                    isSelected
                      ? "bg-baby-blue/20 border border-dusty-blue"
                      : "bg-alabaster border border-transparent"
                  }`}
                  onPress={() => handleTapSound(sound.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={
                      sound.id === "none"
                        ? "volume-mute-outline"
                        : isSelected && isPlaying
                        ? "volume-high"
                        : "musical-note-outline"
                    }
                    size={18}
                    color={isSelected ? "#92B4C7" : "#8A8680"}
                  />
                  <Text
                    className={`flex-1 ml-3 text-sm ${
                      isSelected
                        ? "text-charcoal font-semibold"
                        : "text-stone"
                    }`}
                  >
                    {sound.name}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark" size={18} color="#92B4C7" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View className="flex-row px-4 pb-5 pt-2 gap-3">
            <TouchableOpacity
              className="flex-1 py-3.5 rounded-2xl items-center bg-alabaster border border-linen"
              onPress={handleCancel}
            >
              <Text className="text-stone font-semibold text-sm">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 py-3.5 rounded-2xl items-center bg-baby-blue"
              onPress={handleSave}
            >
              <Text className="text-charcoal font-bold text-sm">Save</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
