import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import ScreenWrapper from '../../components/ScreenWrapper';
import Header from '../../components/Header';
import { hp, wp } from '../../helpers/common';
import { theme } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { Image } from 'expo-image';
import { getUserImageSrc } from '../../services/imageService';
import Icon from '../../assets/icons';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Loading from '../../components/Loading';
import { updateUser } from '../../services/userService';
import { useRouter } from 'expo-router';

const EditProfile = () => {
  const { user:currentUser, setUserData } = useAuth();
  const [loading,setLoading]= useState(false);
  const router = useRouter();
  const [user, setUser] =  useState({
      name:'',
      phoneNumber:'',
      image:null,
      bio:'',
      address:''
    });
    
    console.log('user currnet',user);
useEffect(() => {
  if (currentUser) {
    setUser({
      name: currentUser.name ?? '',
      phoneNumber: currentUser.phoneNumber ?? '',
      image: currentUser.image ?? null,
      address: currentUser.address ?? '',
      bio: currentUser.bio ?? '',
    });
  }
}, [currentUser]);
// console.log('user currnet',currentUser);



  
  const onPickImage = async ()=>{

  }

  const onSubmit =async()=>
  {
    let userData = {...user};
    let {name, phoneNumber, address, image, bio} = userData;
    if(!name || !phoneNumber || !address || !bio){
        Alert.alert('profile',"please fill all the fields");
        return;
    }
    setLoading(true);

    const res = await updateUser (currentUser?.sub,userData);
    setLoading(false);
if(res.success){
    setUserData({...currentUser,...userData});
    router.back();
}
  }
  const imageSource = getUserImageSrc(user.image);

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <ScrollView style={{ flex: 1 }}>
          <Header title="Edit Profile" />

          <View style={styles.form}>
            <View style={styles.avatarContainer}>
              <Image source={imageSource} style={styles.avatar} />
              <Pressable style={styles.cameraIcon} onPress={onPickImage}>
                <Icon name="camera" size={20} strokeWidth={2.5} />
              </Pressable>
              
            </View>
            <Text style={{fontSize:hp(1.5),color:theme.colors.text}}>
                Please fill your profile details
              </Text>
              <Input
              
              icon={<Icon name="user"/>}
              placeholder = "enter your Name"
              value = {user.name}
              onChangeText = {value=> setUser({...user,name: value})}
              />

              <Input
              
              icon={<Icon name="call"/>}
              placeholder = "enter your phone Number"
              value = {user.phoneNumber}
              onChangeText = {value=> setUser({...user,phoneNumber: value})}
              />


              <Input
              
              icon={<Icon name="location"/>}
              placeholder = "enter your address"
              value = {user.address}
              onChangeText = {value=> setUser({...user,address: value})}
              />


              <Input
              
              
              placeholder = "enter your Bio"
              value = {user.bio}
              multiline={true}
              onChangeText = {value=> setUser({...user,bio: value})}
              />

              <Button title='Update' loading={loading} onPress={onSubmit}/>
          </View>
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: wp(4),
  },
  avatarContainer: {
    height: hp(14),
    width: hp(14),
    alignSelf: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: theme.radius.xxl * 1.8,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: theme.colors.darkLight,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: -10,
    padding: 8,
    borderRadius: 50,
    backgroundColor: 'white',
    shadowColor: theme.colors.textLight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 7,
  },
  Input:{
    flexDirection:'row',
    borderWidth:0.4,
    borderColor:theme.colors.text,
    borderRadius:theme.radius.xl,
    borderCurve:'continuous',
    padding: 17,
    paddingHorizontal: 20,
    gap: 15
  },
  bio:{

  }
});
