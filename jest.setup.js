// The real swipe row runs on the animation thread, which tests do not have. This stand-in draws the row over its strip and
// keeps the props, so a test lets go of a swiped row by calling `onSwipeableOpen`.
jest.mock('react-native-gesture-handler/ReanimatedSwipeable', () => {
  const React = require('react');
  const { View } = require('react-native');
  const close = jest.fn();
  function Swipeable({ children, renderRightActions, testID, onSwipeableOpen, onSwipeableOpenStartDrag, ref }) {
    React.useImperativeHandle(ref, () => ({ close }));
    return React.createElement(View, { testID, onSwipeableOpen, onSwipeableOpenStartDrag }, renderRightActions ? renderRightActions() : null, children);
  }
  return { __esModule: true, default: Swipeable, close };
});
