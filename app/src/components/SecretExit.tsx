import { useRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';

/**
 * Invisible hot-zone in the top-left corner. Holding it for 1.5 s exits the
 * prank. Nothing is drawn, so the victim never sees it.
 */
export function SecretExit({ onExit }: { onExit: () => void }) {
  const fired = useRef(false);
  return (
    <Pressable
      accessibilityLabel="Thoát trò troll (giữ 1,5 giây)"
      style={styles.zone}
      delayLongPress={1500}
      onLongPress={() => {
        if (fired.current) return;
        fired.current = true;
        onExit();
      }}
    />
  );
}

const styles = StyleSheet.create({
  zone: { position: 'absolute', top: 0, left: 0, width: 90, height: 90, zIndex: 1000 },
});
