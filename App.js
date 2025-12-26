import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DoorPuzzleScreen from './src/screens/DoorPuzzleScreen';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <DoorPuzzleScreen />
    </GestureHandlerRootView>
  );
}

