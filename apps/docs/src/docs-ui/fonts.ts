import { Platform } from 'react-native';

/** The monospace face for code: the phone's own. */
export const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' });
