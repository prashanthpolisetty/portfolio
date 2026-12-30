import {mount} from './neural-network.js';

let update;
self.onmessage = ({data}) => {
  if (data.type === 'init') {
    update = mount(data.canvas, ready => self.postMessage({ready}));
  } else {
    update(data);
    if (data.type === 'dispose') self.close();
  }
};
