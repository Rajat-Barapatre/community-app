import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { createComment, fetchPostsDetails, removeComment } from '../../services/postService';
import { theme } from '../../constants/theme';
import { hp, wp } from '../../helpers/common';
import { GestureHandlerRootView, ScrollView } from 'react-native-gesture-handler';
import PostCard from '../../components/PostCard';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading';
import Input from '../../components/Input';
import Icon from '../../assets/icons';
import { Alert } from 'react-native';
import CommentItem from '../../components/CommentItem';
import { supabase } from '../../lib/supabase';
import { getUserData } from '../../services/userService';
import { createNotification } from '../../services/notificationService';

const PostDetails = () => {
    const { postId, commentId } = useLocalSearchParams();
    const { user, auth } = useAuth();
    const router = useRouter();
    const [startloading, setStartloading] = useState(true);
    const inputRef = useRef(null);
    const commentRef = useRef("");
    const [loading, setloading] = useState(false);
    const [post, setPost] = useState(null);
    // console.log('post details:', post);
   
    const handleNewComment = async (payload) => {
//   console.log('got new comment', payload.new);

  if (payload.new) {
    let newComment = { ...payload.new };

    // Fetch user details for this comment
    let res = await getUserData(newComment.userId);

    newComment.user = res.success ? res.data : {};

    // Update state immutably
    setPost((prevPost) => {
      return {
        ...prevPost,
        comments: [newComment, ...(prevPost?.comments || [])],
      };
    });
  }
};

useEffect(() => {
    const commentChannel = supabase
      .channel('comments')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'comments',filter:`postId=eq.${postId}` },
        handleNewComment
        
      )
      .subscribe();
getPostDetails();
    

    return () => {
      supabase.removeChannel(commentChannel);
    };
  }, []);

    const getPostDetails = async () => {
        let res = await fetchPostsDetails(postId);
        if (res.success) setPost(res.data);
        setStartloading(false);
    };
    const onNewComment = async () => {
        if (!commentRef.current) return null;
        let data = {
            userId: user?.id || auth?.user?.id,
            postId: post?.id,
            text: commentRef.current
        }

        setloading(true);
        let res = await createComment(data);
        setloading(false);
        if (res.success) {
            if(user.id!=post.userId){
                let notify = {
                    senderid:user.id,
                    receiverid:post.userId,
                    title:'commented on your post',
                    data: JSON.stringify({postId: post.id, commentId: res?.data?.id})
                }
                // console.log(notify);
                createNotification(notify);
            }
            inputRef?.current?.clear();
            commentRef.current = "";
        } else {
            Alert.alert('comment', res.msg);
        }
    }

    const onDeleteComment = async(comment) =>
    {
        console.log('coment deleteing',comment);
        let res = await  removeComment(comment?.id);
        if (res.success){
        setPost(prevPost=>{
            let updatedPost = {...prevPost};
            updatedPost.comments= updatedPost.comments.filter(c=>c.id != comment.id);
            return updatedPost;
        })
        }else{
            Alert.alert('comment',res.msg)
        }
    }
    if (startloading) {
        return (
            <View style={styles.center}>
                <Loading />
            </View>
        );
    }
    if (!post) {
        return (
            <View style={[styles.center, { justifyContent: 'flex-start', marginTop: 100 }]}>
                <Text style={styles.notFound}>Post not Found</Text>
            </View>
        )
    }
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={styles.container}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
                    <PostCard
                        item={{ ...post, comments: [{ count: post?.comments?.length }] }}
                        currentUser={user}
                        router={router}
                        hasShadow={false}
                        showMoreIcon={false}
                    />
                    <View>
                        <Input
                            ref={inputRef}
                            placeholder="Type comment..."
                            onChangeText={(value) => (commentRef.current = value)}
                            placeholderTextColor={theme.colors.textLight}
                            inputContainerStyle={{
                                borderBottomWidth: 0, // remove underline
                                backgroundColor: theme.colors.gray, // light bg for input
                                borderRadius: theme.radius.xl,
                                paddingHorizontal: wp(4),
                                height: hp(6.2),
                                flex: 1,
                                flexDirection: 'row'
                            }}
                            inputStyle={{
                                color: theme.colors.text, // text color
                                fontSize: hp(1.9),
                            }}
                        />
                        {
                            loading ? (
                                <View style={styles.loading}>
                                    <Loading size="small" />
                                </View>
                            ) : (
                                <View style={styles.center}>
                                    <TouchableOpacity style={styles.sendIcon} onPress={onNewComment}>
                                        <Icon name="send" color={theme.colors.primaryDark} />
                                    </TouchableOpacity>
                                </View>
                            )
                        }

                    </View>
                    <View style={{ marginVertical: 15, gap: 17 }}>
                        {
                            post?.comments?.map(comment =>
                                <CommentItem

                                    key={comment?.id.toString()}
                                    item={comment}
                                    onDelete={onDeleteComment}
                                    highlight = {comment.id == commentId}
                                    canDelete={user?.id == comment.userId || user?.id == post.userId}
                                />
                            )
                        }
                        {
                            post?.comment?.length == 0 && (
                                <Text style={{ color: theme.colors.text, marginLeft: 5 }

                                }>
                                    Be first to comment on this post
                                </Text>
                            )
                        }
                    </View>
                </ScrollView>
            </View>
        </GestureHandlerRootView>
    );
};

export default PostDetails;

const styles = StyleSheet.create({
    sendIcon: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 0.8,
        borderColor: theme.colors.primary,
        borderRadius: theme.radius.lg,
        borderCurve: 'continuous',
        height: hp(5.8),
        width: hp(5.8),
        paddingHorizontal: wp(10),
        marginVertical: wp(5)

    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    notFound: {
        fontSize: hp(2.5),
        color: theme.colors.text,
        fontWeight: theme.fonts.medium,
    },
    loading: {
        height: hp(5.8),
        width: hp(5.8),
        justifyContent: 'center',
        alignItems: 'center',
        transform: [{ scale: 1.3 }],
    },
    container: {
        flex: 1,
        backgroundColor: 'white',
        paddingVertical: wp(20),
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
        paddingHorizontal: wp(4),
    },
});
