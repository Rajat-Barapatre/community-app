import React from 'react';
import { Pressable, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { theme } from '../constants/theme';
import Loading from './Loading';

const Button = ({
  buttonStyle,
  textStyle,
  title = '',
  onPress = () => {},
  loading = false,
  hasShadow = true,
}) => {
  const shadowStyle = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  };

  if (loading) {
    return (
      <View style={[styles.button, buttonStyle, {backgroundColor:'white'}]}>
        <Loading/>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.button,
        buttonStyle,
        hasShadow && shadowStyle,
      ]}
    >
      <Text style={[styles.text, textStyle]}>{title}</Text>
    </Pressable>
  );
};

export default Button;

const styles = StyleSheet.create({
  button: {
    backgroundColor: theme?.colors?.primary || '#00C26F',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: theme?.radius?.md || 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48, // Ensures consistent height
  },
  text: {
    color: '#fff',
    fontWeight: theme?.fonts?.semibold || '600',
    fontSize: 16,
  },
});