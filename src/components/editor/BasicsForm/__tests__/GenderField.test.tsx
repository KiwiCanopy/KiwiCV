// @vitest-environment jsdom
import { useState } from 'react';

import { GenderField } from '@/components/editor/BasicsForm/GenderField';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

function Harness() {
  const [value, setValue] = useState('');
  return <GenderField value={value} onChange={setValue} />;
}

it('fills an answer in one tap, clears it with a second, and keeps free text open', async () => {
  const user = userEvent.setup();
  render(<Harness />);
  const field = screen.getByRole<HTMLInputElement>('textbox');
  const female = screen.getByRole('button', { name: /女/ });

  await user.click(female);
  expect(field.value).toBe('女');
  expect(female.getAttribute('aria-pressed')).toBe('true');

  await user.click(female);
  expect(field.value).toBe('');

  await user.type(field, 'ノンバイナリー');
  await user.click(screen.getByRole('button', { name: /男/ }));
  expect(field.value).toBe('男');
});

it('shows a typed answer as chosen before its button is tapped', async () => {
  const user = userEvent.setup();
  render(<Harness />);
  const male = screen.getByRole('button', { name: /男/ });

  await user.type(screen.getByRole('textbox'), '男 ');
  expect(male.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('group', { name: /./ }).contains(male)).toBe(true);
});
