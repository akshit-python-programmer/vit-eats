// @firebase/auth ships this function in its React Native build, but its
// package "exports" list the generic typings first, so TypeScript never sees
// it. Declare it here (signature copied from dist/rn/index.rn.d.ts).
import type { Persistence } from '@firebase/auth';

declare module '@firebase/auth' {
  export function getReactNativePersistence(storage: {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }): Persistence;
}
