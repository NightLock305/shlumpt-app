import { View, type ViewProps } from "react-native";

interface CardProps extends ViewProps {
  variant?: "default" | "elevated";
}

export default function Card({
  variant = "default",
  className: extraClass,
  children,
  ...props
}: CardProps) {
  const bg = variant === "elevated" ? "bg-surface-elevated" : "bg-surface-card";

  return (
    <View className={`${bg} rounded-2xl p-4 ${extraClass ?? ""}`} {...props}>
      {children}
    </View>
  );
}
