export const isModifiedClick = (event: Event): boolean => {
  const mouseEvent = event as MouseEvent;

  return (
    mouseEvent.button !== 0 ||
    mouseEvent.metaKey ||
    mouseEvent.ctrlKey ||
    mouseEvent.shiftKey ||
    mouseEvent.altKey
  );
};
