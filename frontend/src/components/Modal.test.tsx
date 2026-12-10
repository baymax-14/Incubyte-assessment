import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from './Modal';

function setup() {
  const onClose = vi.fn();
  const { container } = render(
    <Modal title="New event" onClose={onClose}>
      <input aria-label="Venue" />
    </Modal>,
  );
  const dialog = container.querySelector('dialog')!; // jsdom can't open a <dialog>, so query it directly
  return { onClose, dialog, input: screen.getByLabelText('Venue') };
}

describe('Modal', () => {
  it('closes on a backdrop click', () => {
    const { onClose, dialog } = setup();
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('stays open when a text selection drag ends on the backdrop', () => {
    const { onClose, dialog, input } = setup();
    fireEvent.pointerDown(input);
    fireEvent.click(dialog); // the browser reports the drag's click on the shared ancestor
    expect(onClose).not.toHaveBeenCalled();
  });
});
