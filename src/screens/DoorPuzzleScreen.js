import React, { useState, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Alert,
  Dimensions,
  Text,
} from 'react-native';
import { TapGestureHandler, PanGestureHandler, State } from 'react-native-gesture-handler';

const { width, height } = Dimensions.get('window');

// Correct sequence: Sun -> Water -> Earth -> Fire -> Hand
const CORRECT_SEQUENCE = ['sun', 'water', 'earth', 'fire', 'hand'];

const DoorPuzzleScreen = () => {
  const [sequence, setSequence] = useState([]);
  const [isSolved, setIsSolved] = useState(false);
  const [touchedElements, setTouchedElements] = useState(new Set());
  const [imageLayout, setImageLayout] = useState({ width: 0, height: 0, x: 0, y: 0 });
  const panRef = useRef(null);
  const tapRef = useRef(null);

  // Element positions (normalized coordinates 0-1)
  // These should be adjusted based on your door.png image
  const elementPositions = {
    sun: { x: 0.19, y: 0.35, width: 0.15, height: 0.15 },
    water: { x: 0.35, y: 0.35, width: 0.15, height: 0.15 },
    earth: { x: 0.51, y: 0.35, width: 0.15, height: 0.15 },
    fire: { x: 0.67, y: 0.35, width: 0.15, height: 0.15 },
    hand: { x: 0.40, y: 0.50, width: 0.2, height: 0.1 },
  };

  const getElementAtPosition = (x, y) => {
    if (imageLayout.width === 0 || imageLayout.height === 0) return null;

    // Convert screen coordinates to image coordinates
    const relativeX = x - imageLayout.x;
    const relativeY = y - imageLayout.y;

    for (const [elementName, element] of Object.entries(elementPositions)) {
      const elementX = element.x * imageLayout.width;
      const elementY = element.y * imageLayout.height;
      const elementWidth = element.width * imageLayout.width;
      const elementHeight = element.height * imageLayout.height;

      if (
        relativeX >= elementX &&
        relativeX <= elementX + elementWidth &&
        relativeY >= elementY &&
        relativeY <= elementY + elementHeight
      ) {
        return elementName;
      }
    }
    return null;
  };

  const handleElementInteraction = (elementName) => {
    if (isSolved || !elementName) return;

    // Avoid adding the same element multiple times in quick succession
    if (touchedElements.has(elementName)) return;

    const newTouchedElements = new Set(touchedElements);
    newTouchedElements.add(elementName);
    setTouchedElements(newTouchedElements);

    const newSequence = [...sequence, elementName];
    setSequence(newSequence);

    // Check if sequence is correct
    if (newSequence.length === CORRECT_SEQUENCE.length) {
      const isCorrect = newSequence.every(
        (elem, index) => elem === CORRECT_SEQUENCE[index]
      );

      if (isCorrect) {
        setIsSolved(true);
        Alert.alert('Success!', 'The door opens! You have solved the puzzle!');
      } else {
        setSequence([]);
        setTouchedElements(new Set());
        Alert.alert('Failure', 'The sequence is incorrect. Try again!');
      }
    } else {
      // Check if current sequence matches so far
      const matchesSoFar = newSequence.every(
        (elem, index) => elem === CORRECT_SEQUENCE[index]
      );
      if (!matchesSoFar) {
        setSequence([]);
        setTouchedElements(new Set());
        Alert.alert('Failure', 'The sequence is incorrect. Try again!');
      }
    }

    // Clear touched elements after a short delay
    setTimeout(() => {
      setTouchedElements(new Set());
    }, 300);
  };

  const handleTap = (event) => {
    if (event.nativeEvent.state === State.END) {
      const { x, y } = event.nativeEvent;
      const elementName = getElementAtPosition(x, y);
      handleElementInteraction(elementName);
    }
  };

  const handlePanStateChange = (event) => {
    const { x, y, state } = event.nativeEvent;
    
    if (state === State.ACTIVE) {
      const elementName = getElementAtPosition(x, y);
      if (elementName) {
        handleElementInteraction(elementName);
      }
    } else if (state === State.END) {
      setTouchedElements(new Set());
    }
  };

  const handlePanGesture = (event) => {
    const { x, y } = event.nativeEvent;
    const elementName = getElementAtPosition(x, y);
    if (elementName) {
      handleElementInteraction(elementName);
    }
  };

  return (
    <View style={styles.container}>
        <View style={styles.imageContainer}>
          <TapGestureHandler
            ref={tapRef}
            onHandlerStateChange={handleTap}
            simultaneousHandlers={panRef}
          >
            <PanGestureHandler
              ref={panRef}
              onGestureEvent={handlePanGesture}
              onHandlerStateChange={handlePanStateChange}
              minPointers={1}
              maxPointers={1}
              simultaneousHandlers={tapRef}
            >
              <View 
                style={styles.imageWrapper}
                onLayout={(event) => {
                  const { width, height, x, y } = event.nativeEvent.layout;
                  setImageLayout({ width, height, x, y });
                }}
              >
                <Image
                  source={isSolved ? require('../../assets/door2.png') : require('../../assets/door.png')}
                  style={styles.doorImage}
                  resizeMode="contain"
                  onLayout={(event) => {
                    const { width, height, x, y } = event.nativeEvent.layout;
                    setImageLayout({ width, height, x, y });
                  }}
                />
                {/* Overlay elements for visual feedback */}
                {!isSolved && (
                  <>
                    {imageLayout.width > 0 && imageLayout.height > 0 && (
                      <>
                        <View
                          style={[
                            styles.elementOverlay,
                            {
                              left: elementPositions.sun.x * imageLayout.width,
                              top: elementPositions.sun.y * imageLayout.height,
                              width: elementPositions.sun.width * imageLayout.width,
                              height: elementPositions.sun.height * imageLayout.height,
                            },
                          ]}
                        />
                        <View
                          style={[
                            styles.elementOverlay,
                            {
                              left: elementPositions.water.x * imageLayout.width,
                              top: elementPositions.water.y * imageLayout.height,
                              width: elementPositions.water.width * imageLayout.width,
                              height: elementPositions.water.height * imageLayout.height,
                            },
                          ]}
                        />
                        <View
                          style={[
                            styles.elementOverlay,
                            {
                              left: elementPositions.earth.x * imageLayout.width,
                              top: elementPositions.earth.y * imageLayout.height,
                              width: elementPositions.earth.width * imageLayout.width,
                              height: elementPositions.earth.height * imageLayout.height,
                            },
                          ]}
                        />
                        <View
                          style={[
                            styles.elementOverlay,
                            {
                              left: elementPositions.fire.x * imageLayout.width,
                              top: elementPositions.fire.y * imageLayout.height,
                              width: elementPositions.fire.width * imageLayout.width,
                              height: elementPositions.fire.height * imageLayout.height,
                            },
                          ]}
                        />
                        <View
                          style={[
                            styles.elementOverlay,
                            {
                              left: elementPositions.hand.x * imageLayout.width,
                              top: elementPositions.hand.y * imageLayout.height,
                              width: elementPositions.hand.width * imageLayout.width,
                              height: elementPositions.hand.height * imageLayout.height,
                            },
                          ]}
                        />
                      </>
                    )}
                  </>
                )}
              </View>
            </PanGestureHandler>
          </TapGestureHandler>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.instructionText}>
            Tap or drag over the elements in the correct sequence to open the door
          </Text>
          <Text style={styles.sequenceText}>
            Sequence: {sequence.length > 0 ? sequence.join(' → ') : 'None'}
          </Text>
          {isSolved && (
            <Text style={styles.successText}>Puzzle Solved! 🎉</Text>
          )}
        </View>
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  doorImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  elementOverlay: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(0, 150, 255, 0.3)',
    backgroundColor: 'rgba(0, 150, 255, 0.1)',
  },
  infoContainer: {
    padding: 20,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
  },
  instructionText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  sequenceText: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 5,
  },
  successText: {
    color: '#4CAF50',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
  },
});

export default DoorPuzzleScreen;

