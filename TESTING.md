# Testing Guide - Updated Alarms App

## ✅ What's New

### 1. **iOS-Style Time Picker** 
- Swipe up/down to select time
- Smooth scrolling experience
- Auto-snaps to nearest value
- No more arrow buttons!

### 2. **Background Notifications** ⚡ CRITICAL FEATURE
- Alarms now trigger even when app is locked
- Push notifications with action buttons
- "Turn Off" button - Opens app to solve puzzle
- "Snooze 5min" button - Delays alarm for 5 minutes
- Continuous vibration until dismissed

### 3. **Updated Branding**
- Changed from "Smart Alarm" to "Alarms"
- Cleaner, simpler messaging throughout

## 🧪 How to Test

### Test 1: iOS Time Picker
1. Tap the + button to add new alarm
2. In the time picker section:
   - **Swipe up** on the hour wheel to decrease
   - **Swipe down** on the hour wheel to increase
   - Same for minutes and AM/PM
3. Notice how it smoothly snaps to the nearest value
4. Selected value should be bold and larger

**Expected Result:** Smooth scrolling, iOS-like feel, no arrows

### Test 2: Background Notifications (MOST IMPORTANT)
1. **Setup:**
   - Create an alarm for 1-2 minutes from now
   - Select any puzzle type
   - Choose today's day
   - Save the alarm

2. **Lock Your Phone:**
   - Close the browser/app
   - Lock your device screen
   - Wait for the alarm time

3. **Expected Behavior:**
   - ⏰ Notification appears on lock screen
   - Notification title: "⏰ [Your alarm label]"
   - Body text: "Tap to solve puzzle and turn off alarm"
   - Two action buttons visible:
     - **Turn Off** 
     - **Snooze 5min**
   - Device vibrates continuously

4. **Test "Turn Off" Button:**
   - Tap "Turn Off" on the notification
   - App should open
   - Puzzle screen should appear
   - Must solve puzzle to stop alarm

5. **Test "Snooze" Button:**
   - Tap "Snooze 5min" on the notification
   - Notification dismisses
   - Wait 5 minutes
   - New notification should appear

### Test 3: Edit Alarm with New Picker
1. Create an alarm
2. Tap "Edit" button
3. Time picker should show current alarm time
4. Swipe to change time
5. Save changes

**Expected Result:** Time picker loads with correct values, changes save properly

### Test 4: App While Locked
1. Set alarm for 1 minute from now
2. Lock your phone but keep the app running in background
3. When alarm triggers:
   - Notification appears
   - If you tap the notification body (not buttons), app opens
   - Puzzle screen appears

### Test 5: Multiple Alarms
1. Create 3 alarms
2. All should show in list
3. Toggle each on/off
4. Next alarm countdown should update
5. Delete one alarm

**Expected Result:** All operations work smoothly with new time picker

## 📱 Platform-Specific Testing

### Android (Chrome)
1. Install as PWA (Add to Home Screen)
2. Grant notification permission
3. Set alarm and lock phone
4. **Critical:** Disable battery optimization for Chrome/the app
   - Settings > Apps > Chrome > Battery > Unrestricted
5. Notification should still appear when locked

### iOS (Safari)
1. Add to Home Screen
2. Grant notification permission
3. Note: iOS has limitations with background notifications
4. For best results, keep app in background (not fully closed)

## 🔧 Troubleshooting

### Notifications Not Showing When Locked?

**Android:**
1. Check notification permission: Settings > Apps > Chrome > Notifications
2. Disable battery optimization: Settings > Apps > Chrome > Battery > Unrestricted
3. Keep app running in background (swipe up recent apps, but don't swipe it away)
4. Some phones (Xiaomi, Huawei) have aggressive battery savers - disable them

**iOS:**
1. Grant notification permission when prompted
2. Keep app in background (don't fully close it)
3. iOS PWAs have limited background capabilities
4. For best results, keep the PWA in recent apps

### Time Picker Not Scrolling Smoothly?
- Clear browser cache
- Make sure you're using a modern browser (Chrome 80+, Safari 13+)
- Try using touch instead of mouse (if on touch device)

### Snooze Not Working?
- Check browser console for errors
- Make sure service worker is registered
- Try reinstalling the PWA

## ⚠️ Known Limitations

1. **Background Limitations:**
   - Browser-based PWAs have limited background capabilities
   - For 100% reliable alarms, native apps are better
   - This PWA does its best within browser constraints

2. **iOS Restrictions:**
   - iOS limits background processes for PWAs
   - Notifications work best when app is in background (not closed)
   - Some features may not work if app is fully closed

3. **Battery Savers:**
   - Aggressive battery savers may kill background processes
   - Disable battery optimization for best results

## ✨ Success Criteria

The app is working correctly if:
- ✅ Time picker uses swipe gestures (no arrows)
- ✅ Notifications appear when phone is locked
- ✅ "Turn Off" button opens app with puzzle
- ✅ "Snooze" button delays alarm for 5 minutes
- ✅ Continuous vibration until alarm is dismissed
- ✅ All mentions say "Alarms" not "Smart Alarm"
- ✅ Puzzle must be solved to stop alarm

## 📊 Test Checklist

Before deployment, verify:
- [ ] iOS time picker works on mobile
- [ ] Notifications appear when app is locked
- [ ] Notification action buttons work
- [ ] Turn Off opens app and shows puzzle
- [ ] Snooze delays alarm correctly
- [ ] Vibration works
- [ ] Edit alarm loads correct time
- [ ] Multiple alarms work
- [ ] Next alarm countdown accurate
- [ ] Works on Android (Chrome)
- [ ] Works on iOS (Safari)
- [ ] PWA installs correctly
- [ ] Service worker registers
- [ ] Offline functionality works

## 🚀 Deployment Notes

When deploying:
1. Make sure HTTPS is enabled (required for notifications)
2. Test on actual devices (not just desktop)
3. Verify notification permissions are requested
4. Check service worker registration in DevTools
5. Test with phone locked before going live

---

**Priority Testing:** Focus on Test 2 (Background Notifications) - this is the core feature!
