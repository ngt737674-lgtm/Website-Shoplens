import { Tabs, TabList, TabTrigger, TabSlot } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1, paddingBottom: 68 }} />
      <TabList asChild>
        <View style={styles.bar}>
          <TabTrigger name="index" href="/" asChild><Pressable style={styles.tab}><ThemedText>⌂  Trang chủ</ThemedText></Pressable></TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild><Pressable style={styles.tab}><ThemedText>⌕  Khám phá</ThemedText></Pressable></TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild><Pressable style={styles.tab}><ThemedText>♙  Cá nhân</ThemedText></Pressable></TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}
const styles = StyleSheet.create({ bar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 64, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#ddd', backgroundColor: '#fff' }, tab: { flex: 1, height: 64, alignItems: 'center', justifyContent: 'center' } });
