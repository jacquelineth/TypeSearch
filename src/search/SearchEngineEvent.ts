import { SearchElement } from './SearchElement';

export enum SearchEngineEventType {
  EXPLORING = 'EXPLORING',
  MATCH = 'MATCH',
  START = 'START',
  END = 'END',
}

export class SearchEngineEvent {
  private readonly eventType: SearchEngineEventType;
  private readonly element: SearchElement;

  constructor(type: SearchEngineEventType, element: SearchElement) {
    this.eventType = type;
    this.element = element;
  }

  type(): SearchEngineEventType {
    return this.eventType;
  }

  searchElement(): SearchElement {
    return this.element;
  }

  toString(): string {
    return `SearchEngineEvent[type=${this.eventType}, elt=${this.element.toString()}]`;
  }
}
