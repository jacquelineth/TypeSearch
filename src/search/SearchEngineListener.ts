import { SearchEngineEvent } from './SearchEngineEvent';

export interface SearchEngineListener {
  newMessage(event: SearchEngineEvent): void;
}
