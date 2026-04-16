import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { usePermissions } from "@/hooks/usePermissions";
import { useSettingsStore } from "@/stores/useSettingsStore";

export default function PermissionsScreen() {
  const router = useRouter();
  const { notifications, calendar, requestNotifications, requestCalendar } = usePermissions();
  const setHasOnboarded = useSettingsStore((s) => s.setHasOnboarded);

  function handleFinish() {
    setHasOnboarded(true);
    router.replace("/(tabs)");
  }

  return (
    <View className="flex-1 bg-alabaster px-7 pt-20 pb-12 justify-between">
      <View>
        <Text className="text-sm text-dusty-blue font-semibold uppercase tracking-widest mb-2">
          Step 3 of 3
        </Text>
        <Text className="text-3xl font-bold text-charcoal tracking-tight">
          Almost there!
        </Text>
        <Text className="text-base text-stone mt-2 mb-8">
          Just a couple of permissions so your alarms work perfectly.
        </Text>

        <PermCard
          icon="notifications-outline"
          title="Notifications"
          desc="Required — your alarms need this to wake you up"
          granted={notifications}
          required
          color="#B8D4E3"
          bgColor="bg-baby-blue/15"
          onRequest={requestNotifications}
        />

        <PermCard
          icon="calendar-outline"
          title="Calendar"
          desc="Optional — auto-detect off days from your calendar"
          granted={calendar}
          required={false}
          color="#C4CEBB"
          bgColor="bg-sage/15"
          onRequest={requestCalendar}
        />
      </View>

      <TouchableOpacity
        className={`py-4.5 rounded-2xl items-center flex-row justify-center ${
          notifications ? "bg-baby-blue" : "bg-linen"
        }`}
        onPress={handleFinish}
        disabled={!notifications}
        activeOpacity={0.75}
        style={notifications ? {
          shadowColor: "#92B4C7",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 12,
          elevation: 6,
        } : undefined}
      >
        <Text className={`text-base font-bold tracking-wide ${notifications ? "text-charcoal" : "text-pebble"}`}>
          {notifications ? "Let's Go!" : "Enable Notifications to Continue"}
        </Text>
        {notifications && <Ionicons name="sparkles" size={16} color="#3E3E38" style={{ marginLeft: 8 }} />}
      </TouchableOpacity>
    </View>
  );
}

function PermCard({
  icon, title, desc, granted, required, color, bgColor, onRequest,
}: {
  icon: keyof typeof Ionicons.glyphMap; title: string; desc: string;
  granted: boolean; required: boolean; color: string; bgColor: string;
  onRequest: () => Promise<boolean>;
}) {
  return (
    <View className="bg-creme rounded-2xl p-4 mb-3 flex-row items-center border border-linen">
      <View className={`w-12 h-12 rounded-xl items-center justify-center mr-3.5 ${
        granted ? "bg-sage/20" : bgColor
      }`}>
        <Ionicons
          name={granted ? "checkmark-circle" : icon}
          size={24}
          color={granted ? "#C4CEBB" : color}
        />
      </View>
      <View className="flex-1">
        <View className="flex-row items-center">
          <Text className="text-charcoal font-semibold">{title}</Text>
          {required && !granted && (
            <View className="bg-dusty-rose/20 rounded-full px-2 py-0.5 ml-2">
              <Text className="text-dusty-rose text-[10px] font-bold">REQUIRED</Text>
            </View>
          )}
        </View>
        <Text className="text-stone text-xs mt-0.5 leading-4">{desc}</Text>
      </View>
      {!granted && (
        <TouchableOpacity className="bg-alabaster px-4 py-2.5 rounded-xl border border-linen" onPress={onRequest}>
          <Text className="text-charcoal text-xs font-bold">Allow</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
