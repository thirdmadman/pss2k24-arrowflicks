import { screen } from '@testing-library/react';
import { render } from '@/__tests__/test-utils/render';
import { InputNumber } from './InputNumber';

describe('InputNumber component', () => {
  beforeAll(() => {
    vi.mock('next/navigation', async () => {
      const actual = await vi.importActual('next/navigation');
      return {
        ...actual,
        useRouter() {
          return {
            route: '/',
            pathname: '',
            query: '',
            asPath: '',
          };
        },
        usePathname: () => '',
        useSearchParams() {
          return {
            get(value: string) {
              return value;
            },
          };
        },
      };
    });
  });

  it('should render without failing', () => {
    const { container } = render(
      <InputNumber
        value={12345678}
        placeholder="InputNumberPlaceholder"
        min={10}
        max={100000000}
        onChangeAction={vi.fn()}
      />
    );
    expect(container.firstElementChild).not.toBeNull();
  });

  it('should contain given number', () => {
    render(
      <InputNumber
        value={12345678}
        placeholder="InputNumberPlaceholder"
        min={10}
        max={100000000}
        onChangeAction={vi.fn()}
      />
    );
    expect(screen.getByDisplayValue(12345678)).not.toBeNull();
  });
});
