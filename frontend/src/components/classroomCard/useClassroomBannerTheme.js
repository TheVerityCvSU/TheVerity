import { useState, useEffect } from 'react';
import { getClassroomTheme, doesClassroomMatchThemeEvent } from '../../data/classroomTheme';

export function useClassroomBannerTheme(classroom) {
  const classroomKey = `${classroom?.id ?? ''}|${classroom?.code ?? ''}|${classroom?.section ?? ''}|${classroom?.name ?? ''}|${typeof classroom?.theme === 'string' ? classroom.theme : JSON.stringify(classroom?.theme || null)}`;
  const [prevKey, setPrevKey] = useState(classroomKey);
  const [theme, setTheme] = useState(() => getClassroomTheme(classroom));

  if (classroomKey !== prevKey) {
    setPrevKey(classroomKey);
    setTheme(getClassroomTheme(classroom));
  }

  useEffect(() => {
    const handleBannerUpdate = (e) => {
      const detail = e.detail;
      if (!detail) return;
      const matches = doesClassroomMatchThemeEvent(classroom, detail);

      if (matches && detail.theme) {
        setTheme(detail.theme);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setTheme(getClassroomTheme(classroom));
      }
    };

    window.addEventListener('verity:banner-updated', handleBannerUpdate);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('verity:banner-updated', handleBannerUpdate);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [classroom]);

  return theme;
}

