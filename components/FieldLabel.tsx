import { Text } from "react-native";

export default function FieldLabel({ label }: any) {
  return (
    <Text style={{ fontSize: 14, fontWeight: "600", marginTop: 10 }}>
      {label}
    </Text>
  );
}