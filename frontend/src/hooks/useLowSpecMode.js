import { useState, useEffect } from 'react';
import {
  getLowSpecState,
  lowSpecListeners,
  setLowSpecPreference,
} from '../data/lowSpecMode';

export function useLowSpecMode() {
  const [state, setState] = useState(getLowSpecState);

  useEffect(() => {
    const handleChange = (nextState) => setState(nextState);
    lowSpecListeners.add(handleChange);
    return () => {
      lowSpecListeners.delete(handleChange);
    };
  }, []);

  const toggleLowSpec = () => {
    const next = state.isLowSpec ? 'off' : 'on';
    return setLowSpecPreference(next);
  };

  return {
    ...state,
    setPreference: setLowSpecPreference,
    toggleLowSpec,
  };
}

export default useLowSpecMode;
