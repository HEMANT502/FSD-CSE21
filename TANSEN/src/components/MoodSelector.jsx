import { Smile, CloudDrizzle, Heart, Feather, Brain, Zap, Check } from 'lucide-react';
import { MOODS } from '../data/moodData.js';
import { useApp } from '../context/AppContext.jsx';

const ICON_MAP = { Smile, CloudDrizzle, Heart, Feather, Brain, Zap };

export default function MoodSelector({ compact = false }) {
  const { selectedMood, setMood } = useApp();

  if (compact) {
    return (
      <div className="row" role="radiogroup" aria-label="Select your mood">
        {MOODS.map((mood) => {
          const Icon = ICON_MAP[mood.icon] || Smile;
          const active = selectedMood === mood.id;
          return (
            <button
              key={mood.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`pill-btn ${active ? 'active' : ''}`}
              style={active ? { borderColor: mood.color, boxShadow: `0 0 16px ${mood.color}33` } : undefined}
              onClick={() => setMood(mood.id)}
            >
              <Icon size={14} style={{ color: mood.color }} />
              {mood.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mood-grid" role="radiogroup" aria-label="Select your current mood">
      {MOODS.map((mood) => {
        const Icon = ICON_MAP[mood.icon] || Smile;
        const active = selectedMood === mood.id;
        return (
          <button
            key={mood.id}
            type="button"
            role="radio"
            aria-checked={active}
            className={`mood-card ${active ? 'active' : ''}`}
            style={{ '--mood-color': mood.color }}
            onClick={() => setMood(mood.id)}
          >
            <div className="row-between" style={{ width: '100%' }}>
              <div className="mood-icon-wrap">
                <Icon size={19} />
              </div>
              {active && (
                <span className="chip" style={{ borderColor: mood.color, color: mood.color, padding: '2px 7px' }}>
                  <Check size={11} /> Active
                </span>
              )}
            </div>
            <div>
              <div className="mood-card-name">{mood.label}</div>
              <div className="mood-card-desc">{mood.tagline}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
