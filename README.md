# Smart Alarm - Wake Up Smart 🎯

A minimalistic Progressive Web App (PWA) alarm that ensures you wake up by requiring you to solve a puzzle before turning it off.

## Features ✨

- **Puzzle-Based Alarm**: Choose from 3 different puzzle types
  - 🧮 Math Challenge - Solve arithmetic problems
  - 🔢 Number Sequence - Complete the pattern
  - 🧠 Memory Game - Remember and repeat patterns

- **Flexible Scheduling**: 
  - Set multiple alarms
  - Choose specific days (daily, weekdays, weekends, custom)
  - Custom labels for each alarm

- **Smart Features**:
  - View time until next alarm
  - Duplicate alarms quickly
  - Enable/disable alarms with a toggle
  - Try puzzles before choosing them

- **PWA Benefits**:
  - Install as a native app on Android
  - Works offline
  - Push notifications
  - Minimal design and fast performance

## Installation 📱

### On Android (Chrome/Edge):
1. Open the app in Chrome browser
2. Tap the menu (⋮) and select "Add to Home screen" or "Install app"
3. Follow the prompts to install
4. The app will appear on your home screen like a native app

### On iOS (Safari):
1. Open the app in Safari
2. Tap the Share button
3. Scroll and tap "Add to Home Screen"
4. Tap "Add"

### Desktop Installation:
1. Open the app in Chrome, Edge, or other supported browser
2. Look for the install icon in the address bar
3. Click to install

## How to Use 🚀

### Setting an Alarm:
1. Tap the **+** button
2. Set your desired time
3. Add a label (optional)
4. Select the days you want the alarm to repeat
5. Choose a puzzle type
6. Tap "Try" to test the puzzle before selecting
7. Tap "Save Alarm"

### Managing Alarms:
- **Toggle**: Tap the switch to enable/disable
- **Edit**: Tap the Edit button to modify alarm settings
- **Duplicate**: Quickly create a copy of an alarm
- **Delete**: Remove alarms you no longer need

### When the Alarm Rings:
1. The alarm screen will appear with your puzzle
2. Solve the puzzle correctly to turn off the alarm
3. Wrong answers won't stop the alarm - you must solve it!

## Puzzle Types 🧩

### Math Challenge
Solve random arithmetic problems:
- Addition (e.g., 23 + 47)
- Subtraction (e.g., 65 - 18)
- Multiplication (e.g., 7 × 9)
- Division (e.g., 48 ÷ 6)

### Number Sequence
Complete the pattern:
- Arithmetic sequences (2, 4, 6, 8, ?)
- Geometric sequences (2, 4, 8, 16, ?)
- Other patterns

### Memory Game
Watch and repeat:
1. A pattern of 4 cells will light up in sequence
2. Memorize the order
3. Tap the cells in the same order
4. Get it right to turn off the alarm

## Technical Details 🔧

- **Storage**: Uses localStorage to save alarms locally
- **Notifications**: Requires notification permission for alarm alerts
- **Vibration**: Uses device vibration for alarm feedback
- **Offline**: Fully functional without internet connection
- **Responsive**: Works on all screen sizes

## Browser Requirements 📋

- Chrome 80+ (recommended)
- Edge 80+
- Safari 13+
- Firefox 75+

## Privacy 🔒

- All data is stored locally on your device
- No data is sent to any server
- No tracking or analytics
- No account required

## Tips for Best Experience 💡

1. **Grant notification permission** for reliable alarm notifications
2. **Keep the app installed** as a PWA for best performance
3. **Test your chosen puzzle** before setting an important alarm
4. **Don't set the volume too low** - you need to wake up!
5. **Charge your device** overnight if using morning alarms

## Development 👨‍💻

### Files:
- `index.html` - Main app structure and UI
- `app.js` - Core functionality and logic
- `sw.js` - Service worker for PWA features
- `manifest.json` - PWA configuration

### Local Development:
1. Clone or download the files
2. Serve using any HTTP server (e.g., `python -m http.server`)
3. Open in browser at `localhost:8000`

### Customization:
You can customize:
- Colors in CSS variables
- Puzzle difficulty in the generator functions
- Number of days to repeat alarms
- Vibration patterns

## Troubleshooting 🔧

**Alarms not ringing?**
- Check notification permissions
- Ensure the app is not closed by battery optimization
- Keep the browser/PWA running in background

**Can't install as PWA?**
- Make sure you're using HTTPS or localhost
- Try a different browser
- Clear cache and try again

**Puzzles too hard/easy?**
- Try different puzzle types
- Test them using the "Try" button before setting

## Future Enhancements 🚀

Potential features to add:
- Custom ringtones
- Snooze with increasing puzzle difficulty
- Statistics and wake-up tracking
- More puzzle types (word puzzles, logic puzzles)
- Backup and restore alarms
- Dark mode

## License 📄

Free to use and modify for personal use.

---

**Made with ❤️ for people who struggle to wake up!**

*Wake up smart. Stay sharp. Start your day right.* 🌅
