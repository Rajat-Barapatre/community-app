import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { supabase } from '../lib/supabase';
import { supabaseUrl } from '../constants';

export const getUserImageSrc = imagePath => {
  if(imagePath){
    return {uri: imagePath}
  }else{
    return require('../assets/images/defaultUser.png');
  }
}

export const getSupabaseFileUrl = filePath=>{
    if(filePath){
        return {
            // uri:`${supabaseUrl}/storage/v1/object/sign/uploads/${filePath}`
            uri :`https://btsyinqslafayzwxmlfb.supabase.co/storage/v1/object/public/uploads/${filePath}`
        }
    }
    return null;
}
export const uploadFile = async (folderName, fileUri, isImage=true)=>{
  try{
    let fileName = getFilePath(folderName, isImage);
    const fileBase64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64
    });
    let imageData = decode(fileBase64); // array buffer
    let {data, error} = await supabase
      .storage
      .from('uploads')
      .upload(fileName, imageData, {
        cacheControl: '3600',
        upsert: false,
        contentType: isImage? 'image/*': 'video/*'
      });
    if(error){
      console.log('file upload error: ', error);
      return {success: false, msg: 'Could not upload media'};
    }
    
    // Move the success return here, inside the try block
    return {success: true, data: data.path};
    
  }catch(error){
    console.log('file upload error: ', error);
    return {success: false, msg: 'Could not upload media'};
  }
  // Remove this line since it's unreachable and data might not exist
}

export const getFilePath = (folderName, isImage)=>{
  return `/${folderName}/${new Date().getTime()}${isImage? '.png' : '.mp4'}`;
}