import { defineStory } from '@/lib/story'
import { Slider } from '@/core/ui/slider'

export const story = defineStory({
  file: import.meta.url,
  Component: Slider,
  args: {
    initial: {
      mode: 'slider',
      label: 'Volume',
      defaultValue: 40,
      showValue: true,
      min: 0,
      max: 100,
      step: 1,
      state: 'default',
      size: 'md',
      radius: 'none',
      disabled: false,
      className: 'max-w-sm',
    },
  },
  examples: {
    // one handle: drag it, click the track, or use the arrow keys
    Basic: () => <Slider label='Volume' defaultValue={40} showValue className='max-w-sm' />,
    // two handles: a span between them
    Range: () => <Slider mode='range' label='Price' defaultValue={[200, 800]} min={0} max={1000} step={10} minDistance={50} showValue format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} className='max-w-sm' />,
    // read-only: how far a task has come
    Progress: () => (
      <div className='flex w-full max-w-sm flex-col gap-6'>
        <Slider mode='progress' label='Uploading report.pdf' value={64} showValue />
        <Slider mode='progress' label='Storage' value={7.2} max={10} showValue format={{ style: 'unit', unit: 'gigabyte', maximumFractionDigits: 1 }} state='warning' />
      </div>
    ),
    // no value: the bar sweeps across until the work is done
    Indeterminate: () => <Slider mode='progress' label='Preparing your export' className='max-w-sm' />,
    // marks show the steps that matter; captions go under them
    Marks: () => <Slider label='Quality' defaultValue={50} step={25} marks={[{ value: 0, label: 'Low' }, { value: 25 }, { value: 50, label: 'Medium' }, { value: 75 }, { value: 100, label: 'Best' }]} className='max-w-sm' />,
    States: () => (
      <div className='flex w-full max-w-sm flex-col gap-5'>
        <Slider aria-label='Default' state='default' defaultValue={70} />
        <Slider aria-label='Brand' state='brand' defaultValue={60} />
        <Slider aria-label='Info' state='info' defaultValue={50} />
        <Slider aria-label='Success' state='success' defaultValue={40} />
        <Slider aria-label='Warning' mode='progress' state='warning' value={30} />
        <Slider aria-label='Error' mode='progress' state='error' value={20} />
      </div>
    ),
    Sizes: () => (
      <div className='flex w-full max-w-sm flex-col gap-6'>
        <Slider label='Small' size='sm' defaultValue={30} showValue />
        <Slider label='Medium' size='md' defaultValue={50} showValue />
        <Slider label='Large' size='lg' defaultValue={70} showValue />
      </div>
    ),
    // `rounded` makes a pill track and round handles
    Radius: () => (
      <div className='flex w-full max-w-sm flex-col gap-5'>
        <Slider aria-label='None' radius='none' mode='range' defaultValue={[20, 60]} />
        <Slider aria-label='Medium' radius='md' mode='range' defaultValue={[20, 60]} />
        <Slider aria-label='Rounded' radius='rounded' mode='range' defaultValue={[20, 60]} />
        <Slider aria-label='Rounded progress' radius='rounded' mode='progress' value={60} />
      </div>
    ),
    Disabled: () => <Slider label='Brightness' defaultValue={60} disabled showValue className='max-w-sm' />,
    // `name` sends the value with a form; a range sends two fields of the same name
    Form: () => (
      <form method='dialog' className='flex w-full max-w-sm flex-col gap-4'>
        <Slider label='Budget' name='budget' mode='range' defaultValue={[2, 8]} min={0} max={10} showValue format={{ style: 'currency', currency: 'USD', notation: 'compact' }} />
      </form>
    ),
    // a hint under the slider, or an error in its place
    Description: () => (
      <div className='flex w-full max-w-sm flex-col gap-6'>
        <Slider label='Daily budget' defaultValue={40} showValue description='Spending stops for the day when it is reached.' format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} />
        <Slider label='Team seats' defaultValue={3} min={1} max={20} showValue error='Your plan includes 2 seats.' />
      </div>
    ),
  },
})
