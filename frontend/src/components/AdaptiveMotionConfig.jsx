import { MotionConfig } from 'framer-motion';
import { useLowSpecMode } from '../hooks/useLowSpecMode';

export default function AdaptiveMotionConfig({ children }) {
  const { isLowSpec } = useLowSpecMode();
  return (
    <MotionConfig reducedMotion={isLowSpec ? 'always' : 'never'}>
      {children}
    </MotionConfig>
  );
}
