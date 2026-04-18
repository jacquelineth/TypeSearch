import { SearchElement } from './SearchElement';
import { SearchEngineEvent, SearchEngineEventType } from './SearchEngineEvent';

describe('SearchEngineEvent', () => {
  test('event construction', () => {
    const element = new SearchElement('test.txt', SearchElement.FILE, []);
    const event = new SearchEngineEvent(SearchEngineEventType.MATCH, element);
    expect(event.type()).toBe(SearchEngineEventType.MATCH);
    expect(event.searchElement()).toBe(element);
  });

  test('event types', () => {
    const element = new SearchElement('test', SearchElement.FOLDER, []);
    expect(new SearchEngineEvent(SearchEngineEventType.START, element).type()).toBe(SearchEngineEventType.START);
    expect(new SearchEngineEvent(SearchEngineEventType.EXPLORING, element).type()).toBe(SearchEngineEventType.EXPLORING);
    expect(new SearchEngineEvent(SearchEngineEventType.END, element).type()).toBe(SearchEngineEventType.END);
  });

  test('toString format', () => {
    const element = new SearchElement('test', SearchElement.FILE, []);
    const event = new SearchEngineEvent(SearchEngineEventType.MATCH, element);
    const value = event.toString();
    expect(value).toContain('SearchEngineEvent');
    expect(value).toContain('MATCH');
  });
});
