import React from 'react';
import { FlatList } from 'react-native';
import ChatListItemSkeleton from './ChatListItemSkeleton';

export default function ChatListSkeleton() {
  const data = Array.from({ length: 6 }).map((_, idx) => idx);
  return (
    <FlatList
      data={data}
      renderItem={() => <ChatListItemSkeleton />}
      keyExtractor={(item) => item.toString()}
    />
  );
} 