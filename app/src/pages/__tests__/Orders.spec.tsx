import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import OrdersPage from '../Orders';

describe('OrdersPage', () => {
  it('renders without crashing', () => {
    const { getByText } = render(<OrdersPage />);
    expect(getByText(/Pedidos/i)).toBeDefined();
  });
});