import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import OtpBoxInput from '../features/auth/components/OtpBoxInput';
import {
  createInitialGameState,
  applyCatchResult,
  computeFallSpeed,
} from '../features/offline/sliceCatchEngine';

describe('OtpBoxInput', () => {
  it('renders 6 numeric boxes and handles paste of full 6-digit OTP', () => {
    const onChange = vi.fn();
    render(<OtpBoxInput value="" onChange={onChange} />);

    const boxes = screen.getAllByRole('textbox');
    expect(boxes).toHaveLength(6);

    fireEvent.paste(boxes[0], {
      clipboardData: { getData: () => '482910' },
    });
    expect(onChange).toHaveBeenCalledWith('482910');
  });
});

describe('Slice Catch Game Engine', () => {
  it('increments score with combo multiplier and decrements lives on hazards', () => {
    let state = createInitialGameState(480);
    expect(state.lives).toBe(3);

    state = applyCatchResult(state, 'pizza'); // +2
    state = applyCatchResult(state, 'pizza'); // +2
    state = applyCatchResult(state, 'pizza'); // combo 3 -> 2x => +4
    expect(state.score).toBe(8);
    expect(state.combo).toBe(3);

    state = applyCatchResult(state, 'hazard');
    expect(state.combo).toBe(0);
    expect(state.lives).toBe(2);
    expect(state.gameOver).toBe(false);

    state = applyCatchResult(state, 'hazard');
    state = applyCatchResult(state, 'hazard');
    expect(state.lives).toBe(0);
    expect(state.gameOver).toBe(true);
  });

  it('increases speed every 10 points and slows down under reduced motion', () => {
    const base = computeFallSpeed(0, false);
    const faster = computeFallSpeed(20, false);
    const reduced = computeFallSpeed(20, true);
    expect(faster).toBeGreaterThan(base);
    expect(reduced).toBeLessThan(faster);
  });
});
