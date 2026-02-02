// src/services/notificationService.js
import PushNotification from 'react-native-push-notification';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import {Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class NotificationService {
  constructor() {
    this.configure();
    this.createDefaultChannels();
  }

  configure() {
    PushNotification.configure({
      onRegister: function (token) {
        console.log('TOKEN:', token);
      },

      onNotification: function (notification) {
        console.log('NOTIFICATION:', notification);
        notification.finish(PushNotificationIOS.FetchResult.NoData);
      },

      onAction: function (notification) {
        console.log('ACTION:', notification.action);
        console.log('NOTIFICATION:', notification);
      },

      onRegistrationError: function (err) {
        console.error(err.message, err);
      },

      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },

      popInitialNotification: true,
      requestPermissions: Platform.OS === 'ios',
    });
  }

  createDefaultChannels() {
    PushNotification.createChannel(
      {
        channelId: 'aqua-focus-reminders',
        channelName: 'Aqua Focus Reminders',
        channelDescription: 'Notifications to remind you to stay focused',
        playSound: true,
        soundName: 'default',
        importance: 4,
        vibrate: true,
      },
      (created) => console.log(`createChannel returned '${created}'`)
    );
  }

  // Notification messages pool
  notificationMessages = [
    {
      title: '🎣 Time to Fish!',
      message: "Don't forget to study and catch some fish today!",
    },
    {
      title: '📚 Focus Time!',
      message: 'Ready to level up? Start a focus session and reel in rewards!',
    },
    {
      title: '🐟 Your Aquarium Awaits!',
      message: 'New fish are waiting! Start fishing and expand your collection.',
    },
  ];

  // Get a random message
  getRandomMessage() {
    const randomIndex = Math.floor(Math.random() * this.notificationMessages.length);
    return this.notificationMessages[randomIndex];
  }

  // Get random hours between 12-24 hours
  getRandomHours() {
    return Math.floor(Math.random() * (24 - 12 + 1)) + 12;
  }

  // Schedule a random notification
  async scheduleRandomNotification() {
    try {
      // Cancel any existing notifications first
      await this.cancelAllNotifications();

      const randomHours = this.getRandomHours();
      const randomMessage = this.getRandomMessage();
      const scheduleDate = new Date();
      scheduleDate.setHours(scheduleDate.getHours() + randomHours);

      console.log(`Scheduling notification in ${randomHours} hours at ${scheduleDate}`);

      PushNotification.localNotificationSchedule({
        channelId: 'aqua-focus-reminders',
        id: '1', // Unique ID for this notification
        title: randomMessage.title,
        message: randomMessage.message,
        date: scheduleDate,
        allowWhileIdle: true,
        playSound: true,
        soundName: 'default',
        importance: 'high',
        vibrate: true,
        vibration: 300,
        userInfo: {
          id: '1',
          type: 'reminder',
        },
      });

      // Save scheduled time to AsyncStorage
      await AsyncStorage.setItem(
        'lastScheduledNotification',
        JSON.stringify({
          scheduledTime: scheduleDate.toISOString(),
          hoursFromNow: randomHours,
          message: randomMessage,
        })
      );

      return {
        success: true,
        scheduledTime: scheduleDate,
        hoursFromNow: randomHours,
        message: randomMessage,
      };
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return {success: false, error};
    }
  }

  // Cancel all scheduled notifications
  async cancelAllNotifications() {
    try {
      PushNotification.cancelAllLocalNotifications();
      await AsyncStorage.removeItem('lastScheduledNotification');
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling notifications:', error);
    }
  }

  // Check and reschedule if needed
  async checkAndReschedule() {
    try {
      const lastScheduled = await AsyncStorage.getItem('lastScheduledNotification');
      
      if (lastScheduled) {
        const {scheduledTime} = JSON.parse(lastScheduled);
        const scheduledDate = new Date(scheduledTime);
        const now = new Date();

        // If the scheduled time has passed, schedule a new one
        if (scheduledDate <= now) {
          console.log('Scheduled notification time has passed, rescheduling...');
          await this.scheduleRandomNotification();
        } else {
          console.log('Notification still scheduled for:', scheduledDate);
        }
      } else {
        // No notification scheduled, create one
        console.log('No notification found, scheduling new one...');
        await this.scheduleRandomNotification();
      }
    } catch (error) {
      console.error('Error checking scheduled notifications:', error);
    }
  }

  // Request notification permissions (iOS)
  async requestPermissions() {
    if (Platform.OS === 'ios') {
      return await PushNotification.requestPermissions();
    }
    return true;
  }

  // Check if notifications are enabled
  async areNotificationsEnabled() {
    try {
      const enabled = await AsyncStorage.getItem('notificationEnabled');
      return enabled === null ? true : JSON.parse(enabled);
    } catch (error) {
      console.error('Error checking notification status:', error);
      return true;
    }
  }

  // Enable notifications
  async enableNotifications() {
    try {
      await AsyncStorage.setItem('notificationEnabled', JSON.stringify(true));
      await this.requestPermissions();
      await this.scheduleRandomNotification();
      console.log('Notifications enabled and scheduled');
    } catch (error) {
      console.error('Error enabling notifications:', error);
    }
  }

  // Disable notifications
  async disableNotifications() {
    try {
      await AsyncStorage.setItem('notificationEnabled', JSON.stringify(false));
      await this.cancelAllNotifications();
      console.log('Notifications disabled and cancelled');
    } catch (error) {
      console.error('Error disabling notifications:', error);
    }
  }
}

const notificationService = new NotificationService();
export default notificationService;