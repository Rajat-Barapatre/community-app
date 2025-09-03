import { Alert, FlatList, Pressable, StyleSheet, Text, View, RefreshControl, useWindowDimensions } from 'react-native';
import React, { useEffect, useState } from 'react';
import ScreenWrapper from '../../components/ScreenWrapper';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { hp, wp } from '../../helpers/common';
import { theme } from '../../constants/theme';
import Icon from '../../assets/icons';
import { useRouter } from 'expo-router';
import Avatar from '../../components/Avatar';
import User from '../../assets/icons/User';
import { fetchPosts } from '../../services/postService';
import PostCard from '../../components/PostCard';
import Loading from '../../components/Loading';
import { Dimensions } from "react-native";
const { width } = Dimensions.get("window");
const isDesktop = width >= 1024; // breakpoint for desktop
import { LogBox } from "react-native";


const Home = () => {
  const { setAuth, user } = useAuth();
  const router = useRouter();
  const auth = null;

  // ✅ responsive: recomputes on window resize
  const { width } = useWindowDimensions();
  const numColumns = width >= 1024 ? 2 : 1;

  const [posts, setPosts] = useState([]);
  const [limit, setLimit] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Logout function
  const onLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Sign Out', 'Error signing out!');
    } else {
      setAuth(null);
      router.replace('/login');
    }
  };

  // Fetch user data helper
  const getUserData = async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return { success: false, data: {} };
    return { success: true, data };
  };

  // Handle real-time post events
  const handlePostEvent = async (payload) => {
    if (payload.eventType === 'INSERT' && payload?.new?.id) {
      let newPost = { ...payload.new };
      let res = await getUserData(newPost.userId);
      newPost.user = res.success ? res.data : {};
      setPosts((prevPosts) => [newPost, ...prevPosts]);
    }
  };

  // Subscribe to real-time updates
  useEffect(() => {
    const postChannel = supabase
      .channel('posts')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'posts' },
        handlePostEvent
      )
      .subscribe();

    loadPosts(true);

    return () => {
      supabase.removeChannel(postChannel);
    };
  }, []);

  // Fetch posts
  const loadPosts = async (reset = false) => {
    if (loading || (!hasMore && !reset)) return;

    setLoading(true);
    const newLimit = reset ? 4 : limit + 4;
    const res = await fetchPosts(newLimit);

    if (res.success) {
      if (reset) {
        setPosts(res.data);
      } else {
        setPosts(res.data); // fetchPosts returns all posts up to limit
      }

      // If fetched posts are fewer than requested, no more posts
      if (res.data.length < newLimit) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }

      setLimit(newLimit);
    }
    setLoading(false);
  };

  // Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadPosts(true);
    setRefreshing(false);
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Community App</Text>
          <View style={styles.icons}>
            <Pressable onPress={() => router.push('/notifications')}>
              <Icon name="heart" size={hp(3.2)} strokeWidth={2} color={theme.colors.text} />
            </Pressable>
            <Pressable onPress={() => router.push('/newPost')}>
              <Icon name="plus" size={hp(3.2)} strokeWidth={2} color={theme.colors.text} />
            </Pressable>
            <Pressable onPress={() => router.push('/profile')}>
              <Avatar
                uri={auth?.user?.image || User?.image}
                size={hp(4.3)}
                rounded={theme.radius.sm}
                style={{ borderWidth: 2 }}
              />
            </Pressable>
          </View>
        </View>

        {/* Posts List */}
        <FlatList
  data={posts}
  key={isDesktop ? "h" : "v"} // force re-render when numColumns changes
  showsHorizontalScrollIndicator={false}
  contentContainerStyle={styles.listStyle}
  keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
  numColumns={isDesktop ? 2 : 1}
  columnWrapperStyle={isDesktop ? { justifyContent: "space-between" } : null}
  renderItem={({ item }) => (
    <View style={isDesktop ? { width: "48%" } : { width: "100%" }}>
      <PostCard item={item} currentUser={user} router={router} />
    </View>
  )}
  onEndReached={() => loadPosts()}
  onEndReachedThreshold={0.5}
  refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  }
  ListFooterComponent={
    <View
      style={{
        marginVertical: posts.length === 0 ? 200 : 30,
        alignItems: "center",
      }}
    >
      {loading && <Loading />}
      {!hasMore && posts.length > 0 && (
        <Text style={{ color: theme.colors.textLight, marginTop: 10 }}>
          No more posts
        </Text>
      )}
    </View>
  }
  ListEmptyComponent={
    !loading && (
      <View style={{ marginTop: 50, alignItems: "center" }}>
        <Text>No posts yet.</Text>
      </View>
    )
  }
/>


        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <Pressable style={styles.navButton} onPress={() => router.push('/home')}>
            <Icon name="home" size={hp(3)} color={theme.colors.text} />
            <Text style={styles.navText}>Home</Text>
          </Pressable>

          <Pressable style={styles.navButton} onPress={() => router.push('/newPost')}>
            <Icon name="plus" size={hp(3)} color={theme.colors.text} />
            <Text style={styles.navText}>Post</Text>
          </Pressable>

          <Pressable style={styles.navButton} onPress={() => router.push('/notifications')}>
            <Icon name="heart" size={hp(3)} color={theme.colors.text} />
            <Text style={styles.navText}>Likes</Text>
          </Pressable>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
    alignItems: 'center',
  },
  title: {
    fontSize: hp(2.4),
    fontWeight: '700',
    color: theme.colors.textDark,
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: hp(8),
    backgroundColor: 'white',
    borderTopWidth: 0.5,
    borderTopColor: theme.colors.grayLight,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: hp(1),
  },
  navButton: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  navText: {
    fontSize: hp(1.4),
    color: theme.colors.textLight,
  },
  listStyle: {
    paddingBottom: hp(10),
    paddingHorizontal: wp(4),
  },

  // ✅ two-column layout helpers (desktop only)
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  itemTwoCol: {
    width: '48%',           // two cards per row with space-between
    marginBottom: 8,
  },
});
