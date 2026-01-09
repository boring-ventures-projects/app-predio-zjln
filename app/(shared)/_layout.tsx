import { Stack } from 'expo-router';

export default function SharedLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="what-do-you-want"
      />
      <Stack.Screen 
        name="where-are-you-looking"
      />
      <Stack.Screen 
        name="profile/index"
      />
      <Stack.Screen 
        name="chat/[id]"
      />
      <Stack.Screen 
        name="chats/index"
      />
      <Stack.Screen 
        name="user-info/[id]"
      />
      <Stack.Screen 
        name="role-switcher/index"
      />
      <Stack.Screen 
        name="role-loading/index"
      />
    </Stack>
  );
} 