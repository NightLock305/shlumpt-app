import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  type TouchableOpacityProps,
} from "react-native";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const variantClasses = {
  primary: "bg-primary-600",
  secondary: "bg-surface-card",
  danger: "bg-accent-coral/10",
  ghost: "bg-transparent",
};

const variantTextClasses = {
  primary: "text-white",
  secondary: "text-gray-300",
  danger: "text-accent-coral",
  ghost: "text-primary-400",
};

const sizeClasses = {
  sm: "py-2 px-4 rounded-lg",
  md: "py-3 px-6 rounded-xl",
  lg: "py-4 px-8 rounded-xl",
};

const sizeTextClasses = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export default function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className: extraClass,
  ...props
}: ButtonProps) {
  return (
    <TouchableOpacity
      className={`items-center ${variantClasses[variant]} ${sizeClasses[size]} ${
        disabled || loading ? "opacity-50" : ""
      } ${extraClass ?? ""}`}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? "white" : "#818cf8"}
        />
      ) : (
        <Text
          className={`font-semibold ${variantTextClasses[variant]} ${sizeTextClasses[size]}`}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
