import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  };
}

export default function Header({
  title,
  showBack = false,
  rightAction,
}: HeaderProps) {
  const router = useRouter();

  return (
    <View className="flex-row items-center justify-between px-6 pt-14 pb-4 bg-alabaster">
      {showBack ? (
        <TouchableOpacity onPress={() => router.back()} className="p-1">
          <Ionicons name="chevron-back" size={24} color="#3E3E38" />
        </TouchableOpacity>
      ) : (
        <View className="w-8" />
      )}

      <Text className="text-charcoal text-lg font-semibold">{title}</Text>

      {rightAction ? (
        <TouchableOpacity onPress={rightAction.onPress} className="p-1">
          <Ionicons name={rightAction.icon} size={24} color="#3E3E38" />
        </TouchableOpacity>
      ) : (
        <View className="w-8" />
      )}
    </View>
  );
}
