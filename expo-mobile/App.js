import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

const WEB_URL = 'http://192.168.100.79:3001';

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <WebView source={{ uri: WEB_URL }} />
      <StatusBar style="auto" />
    </View>
  );
}
