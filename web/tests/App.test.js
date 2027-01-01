import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import App from '../src/App.svelte';

describe('App', () => {
  it('renders a level-1 heading "Address book"', () => {
    render(App);

    expect(screen.getByRole('heading', { level: 1, name: 'Address book' })).toBeDefined();
  });
});
