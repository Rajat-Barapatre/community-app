import React from 'react'
import { Platform, StyleSheet, View, TextInput, Text } from 'react-native'
import { theme } from '../constants/theme'

let RichEditor, RichToolbar, actions
if (Platform.OS !== 'web') {
  const Pell = require('react-native-pell-rich-editor')
  RichEditor = Pell.RichEditor
  RichToolbar = Pell.RichToolbar
  actions = Pell.actions
}

const RichTextEditor = ({ editorRef, onChange }) => {
  if (Platform.OS === 'web') {
    // Fallback for web/Windows
    return (
      <View style={{ minHeight: 285 }}>
        <TextInput
          multiline
          placeholder="Type here..."
          style={styles.webInput}
          onChangeText={onChange}
        />
      </View>
    )
  }

  // Native editor + toolbar
  return (
    <View style={{ flex: 1, minHeight: 285 }}>
      {/* Editor itself */}
      

      {/* Formatting toolbar */}
      <RichToolbar
        editor={editorRef}
        style={styles.richbar}
        disabled={false}
        actions={[
          actions.setBold,
          actions.setItalic,
          actions.setUnderline,
          actions.insertBulletsList,
          actions.insertOrderedList,
          actions.insertLink,
          actions.setStrikethrough,
          actions.removeFormat,
          actions.insertImage,
          actions.insertVideo,
          actions.checkboxList,
          actions.undo,
          actions.redo,
          actions.heading1,
          actions.heading4,
        ]}
        iconMap={{
          [actions.heading1]: ({ tintColor }) => (
            <Text style={{ color: tintColor, fontWeight: 'bold' }}>H1</Text>
          ),
          [actions.heading4]: ({ tintColor }) => (
            <Text style={{ color: tintColor, fontWeight: 'bold' }}>H4</Text>
          ),
        }}
        
        
      />
      <RichEditor
        ref={editorRef}
        placeholder="Write something..."
        style={styles.editor}
        initialHeight={200}
        onChange={onChange}
      />

      
    </View>
  )
}

export default RichTextEditor

const styles = StyleSheet.create({
  editor: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 10,
    borderRadius: 6,
  },
  richbar: {
    borderTopRightRadius: theme.radius.xl,
    borderTopLeftRadius: theme.radius.xl,
    backgroundColor: theme.colors.gray
  },
  webInput: {
    minHeight: 285,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
  },
})
