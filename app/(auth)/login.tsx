import { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
  type TextInput as TextInputType,
} from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInputType>(null);

  async function handleLogin() {
    if (!identifier || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    setLoading(true);
    let email = identifier.trim();
    if (!email.includes("@")) {
      try {
        const { data, error } = await supabase.rpc("get_email_by_username", {
          lookup_username: email,
        });
        if (error || !data) {
          setLoading(false);
          Alert.alert("Login Failed", "No account found with that username.");
          return;
        }
        email = data;
      } catch {
        setLoading(false);
        Alert.alert("Login Failed", "Could not look up username.");
        return;
      }
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) Alert.alert("Login Failed", error.message);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-alabaster"
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-7"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Brand */}
        <View className="items-center mb-14">
          <View className="bg-baby-blue/25 w-20 h-20 rounded-full items-center justify-center mb-5">
            <Ionicons name="moon" size={36} color="#92B4C7" />
          </View>
          <Text className="text-4xl font-bold text-charcoal tracking-tight">
            Shlumpt
          </Text>
          <Text className="text-base text-stone mt-1.5 tracking-wide">
            wake up smarter
          </Text>
        </View>

        {/* Form Card */}
        <View className="bg-creme rounded-3xl px-5 py-6 border border-linen">
          <View className="mb-4">
            <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-2 ml-1">
              Email or Username
            </Text>
            <View className="flex-row items-center bg-alabaster rounded-2xl px-4 py-3 border border-linen">
              <Ionicons name="person-outline" size={18} color="#C9C5BE" />
              <TextInput
                className="flex-1 text-charcoal text-base ml-3"
                placeholder="you@email.com or username"
                placeholderTextColor="#C9C5BE"
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardAppearance="light"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                blurOnSubmit={false}
              />
            </View>
          </View>

          <View className="mb-2">
            <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-2 ml-1">
              Password
            </Text>
            <View className="flex-row items-center bg-alabaster rounded-2xl px-4 py-3 border border-linen">
              <Ionicons name="lock-closed-outline" size={18} color="#C9C5BE" />
              <TextInput
                ref={passwordRef}
                className="flex-1 text-charcoal text-base ml-3"
                placeholder="Your password"
                placeholderTextColor="#C9C5BE"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                keyboardAppearance="light"
                returnKeyType="go"
                onSubmitEditing={handleLogin}
              />
            </View>
          </View>
        </View>

        {/* Sign In Button */}
        <TouchableOpacity
          className="bg-baby-blue py-4.5 rounded-2xl mt-6 items-center flex-row justify-center"
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.75}
          style={{
            shadowColor: "#92B4C7",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#3E3E38" />
          ) : (
            <>
              <Text className="text-charcoal text-base font-bold tracking-wide">
                Sign In
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#3E3E38" style={{ marginLeft: 8 }} />
            </>
          )}
        </TouchableOpacity>

        {/* Register Link */}
        <View className="flex-row justify-center mt-8 mb-8">
          <Text className="text-stone text-sm">New here? </Text>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity>
              <Text className="text-dusty-blue text-sm font-bold">Create an account</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
