const root = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

let latest: ViewTransition;

/** Runs `update` inside a view transition named by a class on <html>, or directly when motion is unwanted. */
export async function transition(name: 'theming' | 'filtering', update: () => void) {
  if (calm.matches || !document.startViewTransition) return update();
  root.classList.add(name);
  const running = (latest = document.startViewTransition(update));
  running.ready.catch(() => {}); // rejects when a newer transition replaces this one
  await running.finished;
  if (running === latest) root.classList.remove('theming', 'filtering');
}

document.querySelector<HTMLButtonElement>('.theme')!.addEventListener('click', ({ currentTarget }) => {
  const { left, top, width, height } = (currentTarget as HTMLElement).getBoundingClientRect();
  root.style.setProperty('--drop', `${left + width / 2}px ${top + height / 2}px`);
  transition('theming', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
  });
});

/** Links that leave the site, and the resume, open in a new tab. */
for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="http"], a[href^="/files/"]')) link.target = '_blank';

/** Shows the time in New Delhi, for anyone deciding whether to message now. */
const clock = document.querySelector('[data-clock]');
if (clock) {
  const format = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tick = () => (clock.textContent = `, ${format.format(new Date()).toLowerCase()}`);
  tick();
  setInterval(tick, 10_000);
}

/** Any `<button data-copy="text">` copies its text and says so, in its .label if it has one. */
document.addEventListener('click', async ({ target }) => {
  const button = (target as Element).closest<HTMLButtonElement>('[data-copy]');
  if (!button || button.dataset.label) return;
  await navigator.clipboard.writeText(button.dataset.copy!);
  const label = button.querySelector('.label') ?? button;
  button.dataset.label = label.textContent!;
  label.textContent = 'Copied';
  setTimeout(() => {
    label.textContent = button.dataset.label!;
    delete button.dataset.label;
  }, 1600);
});
