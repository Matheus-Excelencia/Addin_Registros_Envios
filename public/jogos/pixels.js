'use strict';
function pixelSprite(index, label = '') {
  const sprite = document.createElement('span');
  sprite.className = 'pixel-sprite';
  sprite.style.backgroundPosition = (index % 8 * 100 / 7) + '% ' + (Math.floor(index / 8) * 50) + '%';
  if (label) { sprite.setAttribute('role','img'); sprite.setAttribute('aria-label',label); }
  else sprite.setAttribute('aria-hidden','true');
  return sprite;
}
