import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ProfilePhoto } from './ProfilePhoto';

it('shows a fallback when the photo fails to load', () => {
  render(<ProfilePhoto url="https://example.com/avatar.png" name="Alex" />);
  fireEvent.error(screen.getByRole('img', { name: 'Profile photo of Alex' }));
  expect(screen.getByText('No profile photo')).toBeInTheDocument();
});
