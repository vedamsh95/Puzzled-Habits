import * as ImagePicker from 'expo-image-picker';

/**
 * Opens the device image picker and returns the selected image URI.
 * Replaces the previous Gemini AI generation with a local upload.
 */
export const pickVisionImage = async (): Promise<string | null> => {
  try {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Image picker permissions not granted');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      return result.assets[0].uri;
    }

    return null;
  } catch (error) {
    console.error('Image Picker Error:', error);
    return null;
  }
};

/**
 * Returns a random motivational quote.
 * Replaces the previous Gemini-powered motivation generator.
 */
const MOTIVATIONS = [
  "Clear the fog. Reveal the vision.",
  "Every piece placed is a promise kept.",
  "The path forms beneath your feet.",
  "Discipline is the bridge between goals and accomplishment.",
  "Small steps. Big picture.",
  "You are the architect of your transformation.",
  "Consistency compounds. Keep building.",
  "The vision awaits your action.",
  "One day or day one. You decide.",
  "Progress, not perfection.",
];

export const generateMotivation = async (habitTitle: string): Promise<string> => {
  const index = Math.abs(habitTitle.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)) % MOTIVATIONS.length;
  return MOTIVATIONS[index];
};
