function catalogPhotoStyle(frame) {
  if (!frame) return undefined;
  const position = `${frame.x}% ${frame.y}%`;
  return { objectFit: frame.fit, objectPosition: position, transformOrigin: position, transform: `scale(${frame.zoom})` };
}

export { catalogPhotoStyle };
