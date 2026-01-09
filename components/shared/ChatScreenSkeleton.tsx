import React from 'react';
import { FlatList } from 'react-native';
import ChatMessageSkeleton from './ChatMessageSkeleton';

export default function ChatScreenSkeleton() {
  const data = Array.from({ length: 10 }).map((_, i) => i);
  return (
    <FlatList
      data={data}
      renderItem={({ item }) => (
        <ChatMessageSkeleton isMine={item % 2 === 0} />
      )}
      keyExtractor={(item) => item.toString()}
    />
  );
} 