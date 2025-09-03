import { supabase } from "../lib/supabase";
import { uploadFile } from "./imageService";

export const createOrUpdatePost = async (post) => {
  try {
    // console.log("📤 Incoming post data:", post);

    if (post.file && typeof post.file === "object") {
      let isImage = post?.file?.type === "image";
      let folderName = isImage ? "postImages" : "postVideos";
    //   console.log("📁 Uploading file to:", folderName, " | URI:", post?.file?.uri);

      let fileResult = await uploadFile(folderName, post?.file?.uri, isImage);

    //   console.log("📥 File upload result:", fileResult);

      if (fileResult.success) {
        post.file = fileResult.data;
      } else {
        return fileResult;
      }
    }

    // console.log("📝 Final post before saving:", post);

    const { data, error } = await supabase
      .from("posts")
      .upsert(post)
      .select()
      .single();

    if (error) {
    //   console.log("❌ createPost error:", error);
      return { success: false, msg: "could not create your post" };
    }

    // console.log("✅ Post created successfully:", data);
    return { success: true, data: data };
  } catch (error) {
    // console.log("💥 createPost exception:", error);
    return { success: false, msg: "could not create your post" };
  }
};


export const fetchPosts = async (Limit) => {
  try {
   const {data, error} = await supabase
   .from('posts')
   .select(`*,
    user:users (id, name, image),
    postLikes(*),
    comments (count)`)
   .order('created_at',{ascending:false})
   .limit(Limit)

   if (error){
     console.log("💥 fetchPost error:", error);
    return { success: false, msg: "could not create your post" };
  }
  return {success:true, data : data};
  } catch (error) {
    console.log("💥 fetchPost error:", error);
    return { success: false, msg: "could not create your post" };
  }
};

export const createPostLike = async ({ postId, userId }) => {
  try {
    if (!userId) throw new Error("UserId missing");

    const { data, error } = await supabase
      .from("postLikes")
      .insert([{ postId, userId }])
      .select()
      .single();

    if (error) {
      console.log("💥 createPostLike error:", error);
      return { success: false, msg: "Could not like post" };
    }

    return { success: true, data };
  } catch (err) {
    console.log("💥 createPostLike exception:", err);
    return { success: false, msg: "Could not like post" };
  }
};

export const removePostLike = async (postId, userId) => {
  try {
    if (!userId) throw new Error("UserId missing");

    const { data, error } = await supabase
      .from("postLikes")
      .delete()
      .eq("postId", postId)
      .eq("userId", userId);

    if (error) {
      console.log("💥 removePostLike error:", error);
      return { success: false, msg: "Could not remove like" };
    }

    if (!data || data.length === 0) {
      return { success: false, msg: "No like found" };
    }

    return { success: true };
  } catch (err) {
    console.log("💥 removePostLike exception:", err);
    return { success: false, msg: "Could not remove like" };
  }
};


export const fetchPostsDetails = async (postId) => {
  try {
   const {data, error} = await supabase
   .from('posts')
   .select(`*,
    user:users (id, name, image),
    postLikes(*)
    ,comments(*,user: users(id, name, image))`)
   .eq('id',postId)
   .order("created_at",{ascending: false, forignTables: 'comments'})
   .single();

   if (error){
    //  console.log("💥 fetchPostDetails error:", error);
    return { success: false, msg: "could not fetch post" };
  }
  return {success:true, data : data};
  } catch (error) {
    console.log("💥 fetchPostDetails error:", error);
    return { success: false, msg: "could not fetch post" };
  }
};

export const createComment = async (comment) => {
  try {
   

    const { data, error } = await supabase
      .from("comments")
      .insert(comment)
      .select()
      .single();

    if (error) {
      console.log("💥 comment error:", error);
      return { success: false, msg: "Could not create comment" };
    }

    return { success: true, data };
  } catch (err) {
    console.log("💥 comment exception:", err);
    return { success: false, msg: "Could not create comment" };
  }
};


export const removeComment = async (commentId) => {
  try {
    

    const { data, error } = await supabase
      .from("comments")
      .delete()
      
      .eq("id", commentId);

    if (error) {
      console.log("💥 remove comment error:", error);
      return { success: false, msg: "Could not remove comment" };
    }

    

    return { success: true , data : {commentId}};
  } catch (err) {
    console.log("💥 remove comment exception:", err);
    return { success: false, msg: "Could not remove commentt" };
  }
};