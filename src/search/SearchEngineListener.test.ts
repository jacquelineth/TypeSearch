import { SearchElement } from './SearchElement';
import { SearchEngineEvent, SearchEngineEventType } from './SearchEngineEvent';

describe('SearchEngineListener', () => {
  class TestSearchEngineListener {
    messageCount = 0;
    lastEvent: SearchEngineEvent | null = null;

    newMessage(event: SearchEngineEvent): void {
      this.messageCount += 1;
      this.lastEvent = event;
    }
  }

  test('listener creation', () => {
    const listener = new TestSearchEngineListener();
    expect(listener.messageCount).toBe(0);
  });

  test('newMessage match', () => {
    const listener = new TestSearchEngineListener();
    const element = new SearchElement('test.java', SearchElement.FILE, []);
    listener.newMessage(new SearchEngineEvent(SearchEngineEventType.MATCH, element));
    expect(listener.messageCount).toBe(1);
    expect(listener.lastEvent?.type()).toBe(SearchEngineEventType.MATCH);
  });

  test('multiple messages', () => {
    const listener = new TestSearchEngineListener();
    const element = new SearchElement('test.java', SearchElement.FILE, []);
    for (const type of Object.values(SearchEngineEventType)) {
      listener.newMessage(new SearchEngineEvent(type, element));
    }
    expect(listener.messageCount).toBe(Object.values(SearchEngineEventType).length);
  });
});
