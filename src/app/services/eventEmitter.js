class EventEmitter {
    constructor() {
      this.events = {};
    }
  
    on(event, listener) {
      if (!this.events[event]) {
        this.events[event] = [];
      }
      this.events[event].push(listener);
    }
  
    off(event, listener) {
      if (!this.events[event]) {
        return;
      }
      
      this.events[event] = this.events[event].filter(l => l !== listener);
    }
  
    emit(event, data) {
      const listeners = this.events[event];
      if (listeners) {
        listeners.forEach(listener => listener(data));
      }
    }
}

export const eventEmitter = new EventEmitter();
