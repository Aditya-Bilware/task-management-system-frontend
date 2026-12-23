export const getPriorityColor = (priority) => {
  priority = priority.toLowerCase();
  switch (priority) {
    case "critical":
      return {
        color: "#c62222",
        bg: "#fee2e2",
      };

    case "minor":
      return {
        color: "#28702c",
        bg: "#C8E6C9 ",
      };
    case "major":
      return {
        color: "#a9560e  ",
        bg: "#fff9c4  ",
      };
    case "medium":
      return {
        color: "#4A148C ",
        bg: "#E1BEE7 ",
      };

    default:
      return {
        color: "#616161 ",
        bg: "#F5F5F5 ",
      };
  }
};
