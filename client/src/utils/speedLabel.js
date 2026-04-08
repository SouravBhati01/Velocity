export function getSpeedLabel(wpm) {
  if (wpm <= 50) return { label: 'Beginner', color: '#ef4444' };
  if (wpm <= 100) return { label: 'Slow Reader', color: '#f97316' };
  if (wpm <= 150) return { label: 'Below Average', color: '#eab308' };
  if (wpm <= 200) return { label: 'Average Reader', color: '#a3e635' };
  if (wpm <= 250) return { label: 'Good Reader', color: '#22c55e' };
  if (wpm <= 300) return { label: 'Fast Reader', color: '#3b82f6' };
  if (wpm <= 350) return { label: 'Speed Reader', color: '#8b5cf6' };
  return { label: 'Elite Reader', color: '#d946ef' };
}

export function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  return mins + ':' + String(secs).padStart(2, '0') + '.' + tenths;
}
