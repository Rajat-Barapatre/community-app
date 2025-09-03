import { Dimensions } from "react-native";

const { width: deviceWidth, height: deviceHeight } = Dimensions.get("window");

// Height Percentage
export const hp = (percentage) => {
  return (percentage * deviceHeight) / 100;
};

// Width Percentage
export const wp = (percentage) => {
  return (percentage * deviceWidth) / 100;
};
