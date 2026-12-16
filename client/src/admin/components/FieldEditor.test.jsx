import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FieldEditor } from './FieldEditor.jsx';
import { SECTION_TYPES } from '../../../../shared/sections.js';

function Harness({ fields, initial, onChange }) {
  const [value, setValue] = useState(initial);
  return (
    <FieldEditor
      fields={fields}
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
    />
  );
}

describe('FieldEditor (schema-driven admin forms)', () => {
  it('renders labelled controls for a section type and reports edits', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        fields={SECTION_TYPES.process.fields}
        initial={{ eyebrow: 'My process', heading: 'How I Work', intro: '', steps: [{ icon: 'messages', title: 'Discuss', text: 'Understand goals.' }] }}
        onChange={onChange}
      />,
    );
    const heading = screen.getByLabelText('Heading');
    expect(heading).toHaveValue('How I Work');
    await user.clear(heading);
    await user.type(heading, 'My Process');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ heading: 'My Process' }));

    await user.click(screen.getByRole('button', { name: 'Add step' }));
    expect(onChange.mock.lastCall[0].steps).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Move Step 2 up' }));
    expect(onChange.mock.lastCall[0].steps[1].title).toBe('Discuss');
    await user.click(screen.getByRole('button', { name: 'Remove Step 1' }));
    expect(onChange.mock.lastCall[0].steps).toEqual([{ icon: 'messages', title: 'Discuss', text: 'Understand goals.' }]);
  });

  it('shows field errors and supports toggles, selects and string lists', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const fields = [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'on', label: 'Enabled', type: 'toggle' },
      {
        key: 'mode',
        label: 'Mode',
        type: 'select',
        options: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ],
      },
      { key: 'items', label: 'Options', type: 'stringlist' },
    ];
    render(<FieldEditor fields={fields} value={{ name: '', on: false, mode: 'a', items: ['One'] }} errors={{ name: 'The name is required.' }} onChange={onChange} />);
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('The name is required.');
    await user.click(screen.getByLabelText('Enabled'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ on: true }));
    await user.selectOptions(screen.getByLabelText('Mode'), 'b');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'b' }));
    expect(screen.getByLabelText('Options')).toHaveValue('One');
  });
});
