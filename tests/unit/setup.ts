import '@testing-library/jest-dom';

if (!global.crypto?.randomUUID) {
  (global.crypto as Crypto).randomUUID = () => 'test-id';
}
