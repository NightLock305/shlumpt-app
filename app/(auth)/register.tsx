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

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const usernameRef = useRef<TextInputType>(null);
  const displayNameRef = useRef<TextInputType>(null);
  const passwordRef = useRef<TextInputType>(null);
  const confirmRef = useRef<TextInputType>(null);

  async function handleRegister() {
    if (!email || !username || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      Alert.alert("Error", "Username must be 3-20 characters (letters, numbers, underscores only)");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords don't match");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          username: username.trim().toLowerCase(),
          display_name: displayName.trim() || username.trim(),
        },
      },
    });
    setLoading(false);
    if (error) {
      Alert.alert("Registration Failed", error.message);
    } else {
      Alert.alert("Check Your Email", "We sent you a confirmation link. Please verify your email to continue.");
    }
  }

  function InputRow({
    icon,
    label,
    required,
    hint,
    children,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    required?: boolean;
    hint?: string;
    children: React.ReactNode;
  }) {
    return (
      <View className="mb-4">
        <Text className="text-charcoal text-xs font-semibold uppercase tracking-widest mb-2 ml-1">
          {label}{required && <Text className="text-dusty-rose"> *</Text>}
        </Text>
        <View className="flex-row items-center bg-alabaster rounded-2xl px-4 py-3 border border-linen">
          <Ionicons name={icon} size={18} color="#C9C5BE" />
          {children}
        </View>
        {hint && (
          <Text className="text-pebble text-xs ml-1 mt-1.5">{hint}</Text>
        )}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-alabaster"
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-7 py-12"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Brand */}
        <View className="items-center mb-10">
          <Text className="text-3xl font-bold text-charcoal tracking-tight">
            Join Shlumpt
          </Text>
          <Text className="text-base text-stone mt-1">
            Set up your account in seconds
          </Text>
        </View>

        {/* Form Card */}
        <View className="bg-creme rounded-3xl px-5 py-6 border border-linen">
          <InputRow icon="mail-outline" label="Email" required>
            <TextInput
              className="flex-1 text-charcoal text-base ml-3"
              placeholder="you@example.com"
              placeholderTextColor="#C9C5BE"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              keyboardAppearance="light"
              returnKeyType="next"
              onSubmitEditing={() => usernameRef.current?.focus()}
              blurOnSubmit={false}
            />
          </InputRow>

          <InputRow icon="at" label="Username" required hint="3-20 characters. Letters, numbers, underscores.">
            <TextInput
              ref={usernameRef}
              className="flex-1 text-charcoal text-base ml-3"
              placeholder="coolstudent42"
              placeholderTextColor="#C9C5BE"
              value={username}
              onChangeText={(t) => setUsername(t.replace(/[^a-zA-Z0-9_]/g, ""))}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardAppearance="light"
              returnKeyType="next"
              onSubmitEditing={() => displayNameRef.current?.focus()}
              blurOnSubmit={false}
            />
          </InputRow>

          <InputRow icon="person-outline" label="Display Name">
            <TextInput
              ref={displayNameRef}
              className="flex-1 text-charcoal text-base ml-3"
              placeholder="Your Name (optional)"
              placeholderTextColor="#C9C5BE"
              value={displayName}
              onChangeText={setDisplayName}
              keyboardAppearance="light"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              blurOnSubmit={false}
            />
          </InputRow>

          <InputRow icon="lock-closed-outline" label="Password" required>
            <TextInput
              ref={passwordRef}
              className="flex-1 text-charcoal text-base ml-3"
              placeholder="Min 6 characters"
              placeholderTextColor="#C9C5BE"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              keyboardAppearance="light"
              returnKeyType="next"
              onSubmitEditing={() => confirmRef.current?.focus()}
              blurOnSubmit={false}
            />
          </InputRow>

          <InputRow icon="shield-checkmark-outline" label="Confirm Password" required>
            <TextInput
              ref={confirmRef}
              className="flex-1 text-charcoal text-base ml-3"
              placeholder="Re-enter password"
              placeholderTextColor="#C9C5BE"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              keyboardAppearance="light"
              returnKeyType="go"
              onSubmitEditing={handleRegister}
            />
          </InputRow>
        </View>

        {/* Create Account */}
        <TouchableOpacity
          className="bg-baby-blue py-4.5 rounded-2xl mt-6 items-center flex-row justify-center"
          onPress={handleRegister}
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
                Create Account
              </Text>
              <Ionicons name="sparkles" size={16} color="#3E3E38" style={{ marginLeft: 8 }} />
            </>
          )}
        </TouchableOpacity>

        <View className="flex-row justify-center mt-6 mb-8">
          <Text className="text-stone text-sm">Already have an account? </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text className="text-dusty-blue text-sm font-bold">Sign In</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
