import { StyleSheet, Image, Text, TouchableOpacity, View, Alert } from 'react-native';
import React, { useEffect, useState } from 'react';
import { hp, wp } from '../helpers/common';
import { theme } from '../constants/theme';
import moment from 'moment';
import Avatar from './Avatar';
import RenderHTML from 'react-native-render-html';
import Icon from '../assets/icons';
import { getSupabaseFileUrl } from '../services/imageService';
import { createPostLike, removePostLike } from '../services/postService';

const PostCard = ({ item, currentUser, router, hasShadow = true,showMoreIcon=true }) => {
  const shadowStyles = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  };
  const [likes,setLikes]= useState([]);
useEffect(()=>{
setLikes(item?.postLikes);
},[])

  const createdAt = moment(item?.created_at).format('MMM D');

  const liked = likes.filter(like=> like.userId==currentUser?.id)[0] ? true:false;

  const openPostDetails = () => {
    if(!showMoreIcon) return null;
    router.push(
        {
            pathname: '/postDetails',params: {postId:item?.id}
        }
    )
  };
  const onLike = async ()=>
  {
    if(liked){
 let updatedLikes = likes.filter(like => like.userId != currentUser?.id);
      setLikes([...updatedLikes]);
      let res = await removePostLike(item?.id, currentUser?.id);
    //   console.log('removed like: ', res);
      
    }else{
        let data = {
        userId:currentUser?.id,
        postId:item?.id
        
    }
    
    setLikes([...likes,data]);
    let res = await createPostLike(data);
    // console.log('res:',res);
    if(!res.success){
        Alert.alert('post','something went wrong');
    }

    }
    
  }

  return (
    <View style={[styles.container, hasShadow && shadowStyles]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Avatar size={hp(5)} uri={item?.user?.image} rounded={theme.radius.md} />
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.username}>{item?.user?.name}</Text>
            <Text style={styles.postTime}>{createdAt}</Text>
          </View>
          {
            showMoreIcon && (
<TouchableOpacity onPress={openPostDetails}>
          <Icon name="threeDotsHorizontal" size={hp(3.4)} strokeWidth={3} color={theme.colors.textDark} />
        </TouchableOpacity>
            )
          }
        </View>
        
      </View>

      {/* Post Body */}
      <View style={styles.content}>
        {item?.body && (
          <RenderHTML contentWidth={wp(100)} source={{ html: item?.body }} />
        )}

        {item?.file && item?.file?.includes('postImages') && (
          <Image
            source={getSupabaseFileUrl(item?.file)}
            style={styles.postMedia}
            resizeMode="cover"
          />
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={onLike} style={styles.footerButton}>
          <Icon
            name="heart"
            size={24}
            fill={liked ? theme.colors.rose : 'transparent'}
            color={liked ? theme.colors.rose : theme.colors.textDark}
          />
          <Text style={styles.count}>{likes?.length || 0}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={openPostDetails} style={styles.footerButton}>
          <Icon name="comment" size={24} color={theme.colors.textDark} />
          <Text style={styles.count}>{
            item?.comments[0]?.count
            }</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerButton}>
          <Icon name="share" size={24} color={theme.colors.textDark} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PostCard;

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: theme.radius.xxl,
    padding: 15,
    marginBottom: 15,
    borderWidth: 0.5,
    borderColor: theme.colors.grayLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  username: {
    fontSize: hp(1.8),
    fontWeight: '600',
    color: theme.colors.textDark,
  },
  postTime: {
    fontSize: hp(1.4),
    color: theme.colors.textLight,
  },
  content: {
    marginTop: 12,
    marginBottom: 12,
    gap: 10,
  },
  postMedia: {
    width: '100%',
    height: hp(35),
    borderRadius: theme.radius.lg,
    marginTop: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: theme.colors.grayLight,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  count: {
    fontSize: hp(1.6),
    color: theme.colors.textDark,
  },
});
