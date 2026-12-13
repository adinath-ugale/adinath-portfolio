/**
 * 3D Card Tilt Physics & Specular Glare Effect
 * Supports mouse tracking, perspective depth, and smooth reset.
 */

export function initCardTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // Find all tilt cards
  const cards = document.querySelectorAll('.tilt-card');
  const coarsePointerQuery = window.matchMedia('(hover: none), (pointer: coarse)');

  cards.forEach((card) => {
    if (card.dataset.tiltInitialized === 'true') return;
    card.dataset.tiltInitialized = 'true';

    const isExperienceCard = card.classList.contains('experience-card');
    let bounds;
    let isHovered = false;

    // Create dynamic glare element if not present
    let glare = card.querySelector('.card-glare');
    if (!glare) {
      glare = document.createElement('div');
      glare.className = 'card-glare';
      glare.style.position = 'absolute';
      glare.style.inset = '0';
      glare.style.pointerEvents = 'none';
      glare.style.borderRadius = 'inherit';
      glare.style.opacity = '0';
      glare.style.transition = isExperienceCard ? 'opacity 0.35s ease-out' : 'opacity 0.25s ease';
      glare.style.background = 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.15), transparent 75%)';
      card.appendChild(glare);
    }

    function onMouseEnter() {
      if (isExperienceCard && coarsePointerQuery.matches) return;
      bounds = card.getBoundingClientRect();
      isHovered = true;
      glare.style.opacity = '1';

      if (isExperienceCard) {
        card.style.transition = 'transform 0.18s ease-out, border-color 0.45s ease, box-shadow 0.45s ease';
        card.style.transform = 'perspective(1000px) translateY(-3px) rotateX(0deg) rotateY(0deg)';
      }
    }

    function onMouseMove(e) {
      if (!isHovered || !bounds) return;
      if (isExperienceCard && coarsePointerQuery.matches) return;

      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;

      const halfWidth = bounds.width / 2;
      const halfHeight = bounds.height / 2;

      if (isExperienceCard) {
        // Gentle, damped sensitivity with strict 3deg X / 4deg Y limits
        const rawX = Math.max(-1, Math.min(1, (mouseX - halfWidth) / halfWidth));
        const rawY = Math.max(-1, Math.min(1, (mouseY - halfHeight) / halfHeight));
        const easedX = Math.sign(rawX) * Math.pow(Math.abs(rawX), 1.15);
        const easedY = Math.sign(rawY) * Math.pow(Math.abs(rawY), 1.15);

        const maxRotateX = 3;
        const maxRotateY = 4;
        const tiltX = -easedY * maxRotateX;
        const tiltY = easedX * maxRotateY;

        card.style.transform = `perspective(1000px) translateY(-3px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;

        // Subtle glare position
        const glareX = (mouseX / bounds.width) * 100;
        const glareY = (mouseY / bounds.height) * 100;
        glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 120, 40, 0.09), rgba(255, 255, 255, 0.04) 35%, transparent 70%)`;
      } else {
        // Calculate tilt angles (degrees)
        const maxTilt = 10;
        const tiltX = -((mouseY - halfHeight) / halfHeight) * maxTilt;
        const tiltY = ((mouseX - halfWidth) / halfWidth) * maxTilt;

        card.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

        // Update glare position
        const glareX = (mouseX / bounds.width) * 100;
        const glareY = (mouseY / bounds.height) * 100;
        glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 120, 40, 0.16), rgba(255, 255, 255, 0.08) 35%, transparent 70%)`;
      }
    }

    function onMouseLeave() {
      isHovered = false;
      glare.style.opacity = '0';

      if (isExperienceCard) {
        card.style.transition = 'transform 0.35s ease-out, border-color 0.45s ease, box-shadow 0.45s ease';
        card.style.transform = 'perspective(1000px) translateY(0px) rotateX(0deg) rotateY(0deg)';
      } else {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      }
    }

    function onTransitionEnd(e) {
      if (isExperienceCard && e.propertyName === 'transform' && !isHovered) {
        card.style.transform = '';
        card.style.transition = '';
      }
    }

    card.addEventListener('mouseenter', onMouseEnter);
    card.addEventListener('mousemove', onMouseMove);
    card.addEventListener('mouseleave', onMouseLeave);
    if (isExperienceCard) {
      card.addEventListener('transitionend', onTransitionEnd);
    }
  });
}


