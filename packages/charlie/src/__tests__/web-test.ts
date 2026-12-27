import { Platform } from 'react-native';

import { ariaOnWeb } from '../components/web';

// React Native's own Pressable folds these into accessibilityState, so what reaches the page is checked in a browser, on the docs site.
describe('ariaOnWeb', () => {
  const was = Platform.OS;
  afterEach(() => { Platform.OS = was; });

  it('gives a browser the state react-native-web would drop, on and off alike', () => {
    Platform.OS = 'web';
    expect(ariaOnWeb({ checked: true })).toMatchObject({ 'aria-checked': true });
    expect(ariaOnWeb({ checked: false })).toMatchObject({ 'aria-checked': false });
    expect(ariaOnWeb({ selected: true, expanded: false })).toMatchObject({ 'aria-selected': true, 'aria-expanded': false });
  });

  it('adds nothing on a phone', () => {
    expect(ariaOnWeb({ checked: true, pressed: true })).toEqual({});
  });
});
