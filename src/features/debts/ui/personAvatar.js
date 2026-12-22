import avatar from '../../../shared/ui/avatar.js';

const TONES = 3;

const personAvatar = ({ name }, className = '') => {
  const tone = [...name].reduce((sum, char) => sum + char.codePointAt(0), 0) % TONES;

  return avatar({ name }, `person-avatar person-avatar--${tone} ${className}`);
};

export default personAvatar;
