import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { ConversationLog, Reminder, UserProfile } from '@elderly-companion/shared/types';
import { ConversationEngine } from '../services/conversation/conversationEngine';
import { MockVoiceProvider } from '../services/voice/MockVoiceProvider';
import { loadSessionState, saveSessionState } from '../storage/localStore';
import type { MobileSessionState } from '../types';

type Action =
  | { type: 'COMPLETE_ONBOARDING'; profile: UserProfile }
  | { type: 'SET_SCREEN'; screen: MobileSessionState['currentScreen'] }
  | { type: 'SET_STATUS'; status: MobileSessionState['status'] }
  | { type: 'SET_NETWORK'; networkAvailable: boolean }
  | { type: 'UPDATE_SESSION'; latestResponse: string; transcript: string; riskLabel: MobileSessionState['riskLabel']; lonelinessScore: number; reminders: Reminder[]; conversation: ConversationLog }
  | { type: 'SAVE_CAREGIVER'; caregiverName: string; caregiverPhone: string };

const initialState: MobileSessionState = {
  onboardingCompleted: false,
  currentScreen: 'home',
  status: 'idle',
  profile: {
    id: 'local-user',
    name: '',
    preferredTimesToTalk: ['09:00'],
    notes: []
  },
  reminders: [],
  conversations: [],
  currentTranscript: '',
  latestResponse: '',
  riskLabel: 'LOW',
  lonelinessScore: 0,
  networkAvailable: true
};

function reducer(state: MobileSessionState, action: Action): MobileSessionState {
  switch (action.type) {
    case 'COMPLETE_ONBOARDING':
      return { ...state, onboardingCompleted: true, profile: action.profile };
    case 'SET_SCREEN':
      return { ...state, currentScreen: action.screen };
    case 'SET_STATUS':
      return { ...state, status: action.status };
    case 'SET_NETWORK':
      return { ...state, networkAvailable: action.networkAvailable };
    case 'UPDATE_SESSION':
      return {
        ...state,
        currentTranscript: action.transcript,
        latestResponse: action.latestResponse,
        riskLabel: action.riskLabel,
        lonelinessScore: action.lonelinessScore,
        reminders: action.reminders,
        conversations: [action.conversation, ...state.conversations].slice(0, 20)
      };
    case 'SAVE_CAREGIVER':
      return {
        ...state,
        profile: {
          ...state.profile,
          caregiverName: action.caregiverName,
          caregiverPhone: action.caregiverPhone
        },
        currentScreen: 'home'
      };
    default:
      return state;
  }
}

const AppStateContext = createContext<{
  state: MobileSessionState;
  engine: ConversationEngine;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const engine = useMemo(() => new ConversationEngine(new MockVoiceProvider()), []);

  useEffect(() => {
    loadSessionState().then((stored) => {
      if (stored) {
        dispatch({ type: 'COMPLETE_ONBOARDING', profile: stored.profile });
      }
    });
  }, []);

  useEffect(() => {
    if (state.onboardingCompleted) {
      saveSessionState(state).catch(() => undefined);
    }
  }, [state]);

  return (
    <AppStateContext.Provider value={{ state, engine, dispatch }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return value;
}
