import { TextInput } from "react-native";

export default function StyledInput(props: any) {
  return (
    <TextInput
      {...props}
      style={{
        borderWidth: 1,
        borderColor: "#ddd",
        padding: 12,
        borderRadius: 10,
        marginTop: 6,
      }}
    />
  );
}