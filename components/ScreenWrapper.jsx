import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ScreenWrapper = ({ children, bg }) => {
  const { top } = useSafeAreaInsets();

  // If top > 0 (device has a notch/status bar), add padding
  const paddingTop = top > 0 ? top + 5 : 30;

return (
  <View style={{ flex: 1, paddingTop, backgroundColor: bg }}>
    {children}
  </View>
);

};

export default ScreenWrapper;
