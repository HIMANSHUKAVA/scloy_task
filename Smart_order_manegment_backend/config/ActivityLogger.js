import logger from "./logger.js";

export const logUserActivity = ({
  level = "info",
  activity,
  userId = null,
  username = null,
  role = null,
  email = null,
  description,
  recordId = null,
}) => {
  try {
    const activityData = {
      activity,
      userId: userId ? String(userId) : null,
      username,
      role,
      email,
      description,
      recordId: recordId ? String(recordId) : null,
    };

    if (level === "error") {
      logger.error("USER_ACTIVITY", activityData);
    } else {
      logger.info("USER_ACTIVITY", activityData);
    }
  } catch (error) {
    // Logging failure should not affect application
  }
};