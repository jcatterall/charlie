import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';

import { useButtonsWaitFor } from '../components/afterTyping';
import { Button, Chip, SearchField, TextField } from '../components/primitives';

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

function Form({ onSave }: { onSave: (height: string) => void }) {
  const [height, setHeight] = useState('');
  return <><TextField title="Height" value={height} onChange={setHeight} onSubmit={() => onSave(height)} /><Button label="Save" onPress={() => onSave(height)} /></>;
}
function Search({ onSearch }: { onSearch: (words: string) => void }) {
  const [words, setWords] = useState('');
  return <SearchField label="Search plants" value={words} onChange={setWords} onSubmit={() => onSearch(words)} />;
}
const box = (name: string) => screen.getByLabelText(name);

// A busy phone hands the letters and the tap over together, so both reach the page as it was drawn before them.
describe('letters typed just before a press', () => {
  it('are in what the button saves, once', async () => {
    const onSave = jest.fn();
    await render(<Form onSave={onSave} />);
    await fireEvent.changeText(box('Height'), '6');
    const typed = box('Height').props.onChangeText, tapped = screen.getByRole('button', { name: 'Save' }).props.onClick;
    await act(async () => {
      typed('6.25');
      tapped({ persist: () => {}, stopPropagation: () => {} });
    });
    expect(onSave.mock.calls).toEqual([['6.25']]);
  });

  it('are in what the return key saves, on a field and on a search box', async () => {
    const onSave = jest.fn();
    await render(<><Form onSave={onSave} /><Search onSearch={onSave} /></>);
    for (const [name, words] of [['Height', '6.25'], ['Search plants', 'fern']] as const) {
      const { onChangeText, onSubmitEditing } = box(name).props;
      await act(async () => {
        onChangeText(words);
        onSubmitEditing({});
      });
    }
    expect(onSave.mock.calls).toEqual([['6.25'], ['fern']]);
  });

  it('hold nothing up once they are drawn', async () => {
    const onSave = jest.fn();
    await render(<Form onSave={onSave} />);
    await fireEvent.changeText(box('Height'), '7');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave.mock.calls).toEqual([['7']]);
  });
});

describe('a choice tapped just before a press', () => {
  function Watering({ onSave }: { onSave: (plant: string) => void }) {
    const [plant, setPlant] = useState('Basil');
    return (
      <>
        <Chip label="Fern" selected={plant === 'Fern'} onPress={() => setPlant('Fern')} />
        <Button label="Save" onPress={() => onSave(plant)} />
      </>
    );
  }
  it('is in what the button saves, when a busy phone hands both taps over together', async () => {
    const onSave = jest.fn();
    await render(<Watering onSave={onSave} />);
    const taps = ['Fern', 'Save'].map((name) => screen.getByRole('button', { name }).props.onClick);
    await act(async () => {
      for (const tap of taps) tap({ persist: () => {}, stopPropagation: () => {} });
    });
    expect(onSave.mock.calls).toEqual([['Fern']]);
  });
});

describe('a wheel that is still turning', () => {
  it('holds a button until it has stopped, and saves what it stopped on', async () => {
    const onSave = jest.fn();
    let stop = (_hour: string) => {};
    function Wheel({ onChange }: { onChange: (hour: string) => void }) {
      useButtonsWaitFor((done) => { stop = (hour) => { onChange(hour); done(); }; });
      return null;
    }
    function Page({ wheel }: { wheel: boolean }) {
      const [hour, setHour] = useState('08');
      return <>{wheel ? <Wheel onChange={setHour} /> : null}<Button label="Save" onPress={() => onSave(hour)} /></>;
    }
    await render(<Page wheel />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).not.toHaveBeenCalled();
    await act(async () => stop('10'));
    expect(onSave.mock.calls).toEqual([['10']]);
    await screen.rerender(<Page wheel={false} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledTimes(2);
  });
});
