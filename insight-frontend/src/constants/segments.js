// Customer Segment Constants
export const SEGMENTS = {
  PREMIUM_LOYALIST: {
    id: 'premium-loyalist',
    label: 'Premium Loyalist',
    description: 'High-value customers with frequent purchases',
    color: '#10b981', // emerald
    icon: '👑'
  },
  RISING_STARS: {
    id: 'rising-stars',
    label: 'Rising Stars',
    description: 'Growing customers with increasing purchase frequency',
    color: '#3b82f6', // blue
    icon: '⭐'
  },
  SLEEPING_REGULARS: {
    id: 'sleeping-regulars',
    label: 'Sleeping Regulars',
    description: 'Previously active customers who need re-engagement',
    color: '#f59e0b', // amber
    icon: '😴'
  },
  PRICE_SENSITIVE: {
    id: 'price-sensitive-one-timers',
    label: 'Price-Sensitive One-Timers',
    description: 'Cost-conscious customers with single purchases',
    color: '#ef4444', // red
    icon: '💰'
  }
};

// Get all segments as array
export const SEGMENT_LIST = Object.values(SEGMENTS);

// Get segment by ID
export const getSegmentById = (id) => {
  return SEGMENT_LIST.find(segment => segment.id === id) || null;
};

// Get segment color by ID
export const getSegmentColor = (id) => {
  const segment = getSegmentById(id);
  return segment ? segment.color : '#6b7280'; // gray as default
};

// Get segment label by ID
export const getSegmentLabel = (id) => {
  const segment = getSegmentById(id);
  return segment ? segment.label : 'Unknown Segment';
};
