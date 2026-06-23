import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function SimpleTestScreen() {
  const [count, setCount] = useState(0);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Count: {count}</Text>
      <Pressable 
        style={{ padding: 20, backgroundColor: 'blue', borderRadius: 10 }}
        onPress={() => setCount(c => c + 1)}
      >
        <Text style={{ color: 'white' }}>Increment</Text>
      </Pressable>
    </View>
  );
}
