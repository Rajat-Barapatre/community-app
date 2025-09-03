import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { theme } from '../constants/theme'

const Loading = ({ size = "large", color = theme.colors.primary, text = "Loading..." }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
     
    </View>
  )
}

export default Loading

const styles = StyleSheet.create({
 
})