/**
 * Runs `action` when the button is activated, including after a long press.
 * Used by the buttons a child may rest a finger on: "Reveal", "−" and "+".
 *
 * On touch screens a finger held on a button turns the tap into a long press:
 * the browser opens its context menu or selects text, and on release it sends
 * no click. A child who rests a finger on the button while thinking expects it
 * to work when lifting it, so a long press released over the button counts too.
 * Keyboard and mouse keep using the ordinary click.
 */
export function onPress(button: HTMLButtonElement, action: () => void): void {
  let longPress = false;
  let pointerType = '';
  /** When a long press last acted, to ignore a click the browser may add right after. */
  let handledAt = -Infinity;

  button.addEventListener('pointerdown', (event) => {
    longPress = false;
    pointerType = event.pointerType;
  });
  button.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    // A mouse's right button is not a long press: it must not activate.
    longPress = pointerType !== 'mouse';
  });
  button.addEventListener('pointerup', (event) => {
    if (!longPress) return;
    longPress = false;
    const box = button.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right
      && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) return;
    handledAt = performance.now();
    action();
  });
  button.addEventListener('click', () => {
    // Some browsers do send a click after a long press: never act twice.
    if (performance.now() - handledAt < 500) return;
    action();
  });
}
