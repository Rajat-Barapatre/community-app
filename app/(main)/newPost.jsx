import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  Alert,
} from "react-native";
import React, { useRef, useState } from "react";
import ScreenWrapper from "../../components/ScreenWrapper";
import Header from "../../components/Header";
import { hp } from "../../helpers/common";
import { theme } from "../../constants/theme";
import Avatar from "../../components/Avatar";
import { useAuth } from "../../context/AuthContext";
import RichTextEditor from "../../components/RichTextEditor";
import { useRouter } from "expo-router";
import Icon from "../../assets/icons";
import Button from "../../components/Button";
import * as ImagePicker from "expo-image-picker";
import { createOrUpdatePost } from "../../services/postService";
import { getSupabaseFileUrl } from "../../services/imageService";
import { Video } from 'expo-av';

const NewPost = () => {
  const { user,auth } = useAuth();
  console.log(user.email);
  const bodyRef = useRef("");
  const editorRef = useRef(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

 const onPick = async (isImage)=>{

  let mediaConfig = {
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
  }
  if(!isImage){
    mediaConfig = {
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true
    }
  }
  let result = await ImagePicker.launchImageLibraryAsync(mediaConfig);

  if(!result.canceled){
    setFile(result.assets[0]);
  }

}

const isLocalFile = file=>{
  if(!file) return null;
  if(typeof file == 'object') return true;

  return false;
}

// const getFileType = file =>{
//   if(!file) return null;
//   if(isLocalFile(file)){
//     return file.type;
//   }
//   if(file.includes('postImage')){
//     return'image';
//   }
//   return'video';
// }

const getFileType = file =>{
  if(!file) return null;
  if(isLocalFile(file)){
    return file.type;
  }
  if(file.includes('postImage')){
    return 'image';
  }
  return 'video';
}
   const getFileUri = file=>{
    if(!file) return null;
    if(isLocalFile(file)){
        return file.uri;
    }
     return getSupabaseFileUrl(file)?.uri;
   }
  const onSubmit = async () => {
    if(!bodyRef.current && !file){
        Alert.alert('post',"please select an image");
        return;
    }
    let data = {
        file,
        body:bodyRef.current,
        userId:user?.id,
    }
    console.log("🔎 user from context:", user?.id);
    setLoading(true);
    let res= await createOrUpdatePost(data);
    setLoading(false);
    // console.log('post res:',res);
    if(res.success){
        setFile(null);
        bodyRef.current = '';
        editorRef.current?.setContentHTML('');
        router.back();
    }
    else{
        Alert.alert('post',res.msg);
    }
  };
// console.log('file uri',getFileUri(file));
  return (
    <ScreenWrapper bg="white">
      <View style={styles.container}>
        <Header title="Create Post" />

        <ScrollView contentContainerStyle={{ gap: 20 }}>
          {/* User info */}
          <View style={styles.header}>
            <Avatar uri={user?.image} size={hp(6.6)} rounded={theme.radius.xl} />
            <View style={{ gap: 3 }}>
              <Text style={styles.username}>{user?.email || "Guest User"}</Text>
              <Text style={styles.publicText}>🌍 Public</Text>
            </View>
          </View>

          {/* Text Editor */}
          <View style={styles.textEditor}>
            <RichTextEditor
              editorRef={editorRef}
              onChange={(body) => (bodyRef.current = body)}
            />
          </View>

          {/* Add Media */}
          <View style={styles.media}>
            <Text style={styles.addImagetext}>Add to Your Post</Text>
            <View style={styles.mediaIcons}>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => onPick(true)}
              >
                <Icon name="image" size={24} color={theme.colors.primary} />
                <Text style={styles.iconLabel}>Choose Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => onPick(false)}
              >
                <Icon name="video" size={24} color={theme.colors.primary} />
                <Text style={styles.iconLabel}>Choose Video</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
               onPress={()=>setFile(null)}
              >
                <Icon name="delete" size={24} color={theme.colors.primary}  />
                <Text style={styles.iconLabel}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Preview */}
          {file && (
  <View style={styles.previewBox}>
    {getFileType(file) === "video" ? (
      <Video 
      source={{ uri: getFileUri(file) }}
        style={{ width: "100%", height: "100%" }}
        useNativeControls
        resizeMode='cover'
        isLooping/>
    ) : (
      <Image
        source={{ uri: getFileUri(file) }}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    )}
  </View>
)}
        </ScrollView>

        {/* Post Button */}
        <Button
          buttonStyle={styles.postButton}
          title="Post"
          loading={loading}
          onPress={onSubmit}
        />
      </View>
    </ScreenWrapper>
  );
};

export default NewPost;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 10,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f1f1",
  },

  username: {
    fontSize: hp(2.1),
    fontWeight: theme.fonts.semibold,
    color: theme.colors.text,
  },

  publicText: {
    fontSize: hp(1.6),
    color: theme.colors.textLight,
  },

  textEditor: {
    minHeight: 160,
    backgroundColor: "#fafafa",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e5e5e5",
  },

  media: {
    marginTop: 15,
  },

  addImagetext: {
    fontSize: hp(2),
    fontWeight: theme.fonts.medium,
    color: theme.colors.text,
    marginBottom: 8,
  },

  mediaIcons: {
    flexDirection: "row",
    gap: 25,
  },

  iconButton: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ececec",
    width: 80,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },

  iconLabel: {
    fontSize: hp(1.6),
    color: theme.colors.text,
    marginTop: 4,
  },

  previewBox: {
    marginTop: 15,
    height: 200,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",
    overflow: "hidden",
  },

  imagePreview: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
  },

  postButton: {
    height: hp(6.2),
    marginTop: 10,
    borderRadius: 12,
  },
});
