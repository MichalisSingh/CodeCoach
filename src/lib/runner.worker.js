import { judge } from './judge.js';

self.onmessage = (event) => {
  self.postMessage(judge(event.data));
};
