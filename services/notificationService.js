import { supabase } from "../lib/supabase";

export const createNotification = async (notification) => {
  try {
   

    const { data, error } = await supabase
      .from("notifications")
      .insert(notification)
      .select()
      .single();

    if (error) {
      console.log("💥 Notification error:", error);
      return { success: false, msg: "something webt wrong" };
    }

    return { success: true, data };
  } catch (err) {
    console.log("💥 notification:", err);
    return { success: false, msg: "something webt wrong" };
  }
};


export const fetchNotifications = async (receiverid) => {
  try {
   const {data, error} = await supabase
   .from('notifications')
   .select(`*,
    sender: senderid(id, name, image)`)
    .eq('receiverid',receiverid)
    .order("created_at",{ascending:false});
  

   if (error){
     console.log("💥 fetchnotification error:", error);
    return { success: false, msg: "could not fetch notificayion" };
  }
  return {success:true, data : data};
  } catch (error) {
    console.log("💥 fetchnotification error:", error);
    return { success: false, msg: "could not fetch notificayion" };
  }
};