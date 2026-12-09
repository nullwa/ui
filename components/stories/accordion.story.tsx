import { defineStory } from '@/lib/story'
import { Accordion, AccordionItem } from '@/core/ui/accordion'
import { Badge } from '@/core/ui/badge'

const Truck = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinejoin='round' aria-hidden='true' className='size-4'>
    <path d='M1.5 4h8v7h-8zM9.5 6.5h3l2 2.5v2h-5z' />
    <circle cx='4.5' cy='12' r='1.25' fill='var(--color-surface)' />
    <circle cx='11.5' cy='12' r='1.25' fill='var(--color-surface)' />
  </svg>
)

const Refund = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true' className='size-4'>
    <path d='M3 8a5 5 0 1 0 1.5-3.5M3 2.5v2.5h2.5' />
  </svg>
)

const Lock = () => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinejoin='round' aria-hidden='true' className='size-4'>
    <rect x='3' y='7' width='10' height='7' rx='1' />
    <path d='M5.5 7V5a2.5 2.5 0 0 1 5 0v2' />
  </svg>
)

const faq = (
  <>
    <AccordionItem value='shipping' title='How long does shipping take?'>
      Orders leave our warehouse within two working days. Delivery takes 3 to 5 days in Europe and up to 10 days elsewhere.
    </AccordionItem>
    <AccordionItem value='returns' title='Can I return an item?'>
      Yes, within 30 days of delivery. Send it back unused in its box, and we refund you within a week of receiving it.
    </AccordionItem>
    <AccordionItem value='payment' title='Which payment methods do you accept?'>
      Visa, Mastercard, American Express, PayPal and bank transfer.
    </AccordionItem>
  </>
)

export const story = defineStory({
  file: import.meta.url,
  Component: Accordion,
  args: {
    initial: {
      type: 'single',
      defaultValue: 'shipping',
      collapsible: true,
      variant: 'default',
      size: 'md',
      radius: 'none',
      placement: 'end',
      indicator: 'chevron',
      className: 'max-w-lg',
      children: faq,
    },
    fixed: { children: faq },
  },
  examples: {
    Basic: () => (
      <Accordion className='max-w-lg'>
        <AccordionItem value='shipping' title='How long does shipping take?'>
          Orders leave our warehouse within two working days. Delivery takes 3 to 5 days in Europe and up to 10 days elsewhere.
        </AccordionItem>
        <AccordionItem value='returns' title='Can I return an item?'>
          Yes, within 30 days of delivery. Send it back unused in its box, and we refund you within a week of receiving it.
        </AccordionItem>
        <AccordionItem value='payment' title='Which payment methods do you accept?'>
          Visa, Mastercard, American Express, PayPal and bank transfer.
        </AccordionItem>
      </Accordion>
    ),
    // `multiple` lets several items stay open, to compare their content
    Multiple: () => (
      <Accordion type='multiple' defaultValue={['shipping', 'returns']} className='max-w-lg'>
        <AccordionItem value='shipping' title='Shipping'>
          Free in Europe on orders over €50. Elsewhere, the price is shown at checkout.
        </AccordionItem>
        <AccordionItem value='returns' title='Returns'>
          30 days, unused and in the original box.
        </AccordionItem>
        <AccordionItem value='warranty' title='Warranty'>
          Two years on every product, from the day of delivery.
        </AccordionItem>
      </Accordion>
    ),
    // one bordered box with the rows divided inside it
    Card: () => (
      <Accordion variant='card' radius='md' defaultValue='shipping' className='max-w-lg'>
        <AccordionItem value='shipping' title='Shipping' description='3 to 5 days in Europe' prefix={<Truck />}>
          Orders leave our warehouse within two working days. You get a tracking link by email as soon as the parcel ships.
        </AccordionItem>
        <AccordionItem value='returns' title='Returns' description='Free within 30 days' prefix={<Refund />}>
          Print the prepaid label from your account, and drop the parcel at any post office.
        </AccordionItem>
        <AccordionItem value='security' title='Payments' description='Encrypted end to end' prefix={<Lock />}>
          We never see or store your card number. Payments go straight to our payment provider.
        </AccordionItem>
      </Accordion>
    ),
    // every item its own card
    Separated: () => (
      <Accordion variant='separated' radius='lg' indicator='plus' className='max-w-lg'>
        <AccordionItem value='one' title='What is included in the free plan?'>
          Up to 3 projects, 1 GB of storage and community support.
        </AccordionItem>
        <AccordionItem value='two' title='Can I change plans later?'>
          Yes. Upgrades apply at once; downgrades at the end of the billing period.
        </AccordionItem>
        <AccordionItem value='three' title='Do you offer discounts for students?'>
          Yes, 50% off any paid plan with a valid student email.
        </AccordionItem>
      </Accordion>
    ),
    // the icon before the title, as in a file tree or a settings list
    Placement: () => (
      <Accordion placement='start' variant='card' className='max-w-lg'>
        <AccordionItem value='account' title='Account'>
          Your name, email address and profile picture.
        </AccordionItem>
        <AccordionItem value='security' title='Security'>
          Password, two-factor authentication and active sessions.
        </AccordionItem>
      </Accordion>
    ),
    // with `collapsible={false}`, one item always stays open
    AlwaysOpen: () => (
      <Accordion defaultValue='step-1' collapsible={false} variant='card' className='max-w-lg'>
        <AccordionItem value='step-1' title='1. Create an account'>
          Sign up with your email address, and confirm it with the link we send you.
        </AccordionItem>
        <AccordionItem value='step-2' title='2. Add your team'>
          Invite people by email. They join as members, and you can make them admins later.
        </AccordionItem>
        <AccordionItem value='step-3' title='3. Start your first project'>
          Pick a template, or start from an empty project.
        </AccordionItem>
      </Accordion>
    ),
    // titles take any element: here a badge beside the text
    CustomTitle: () => (
      <Accordion variant='card' className='max-w-lg'>
        <AccordionItem
          value='api'
          title={
            <span className='flex items-center gap-2'>
              API access <Badge label='New' state='brand' variant='filled' size='sm' />
            </span>
          }>
          Create keys in Settings, then call the API from your own code.
        </AccordionItem>
        <AccordionItem value='sso' title='Single sign-on' disabled description='On the Business plan'>
          Sign in with your company's identity provider.
        </AccordionItem>
      </Accordion>
    ),
    Sizes: () => (
      <div className='flex w-full max-w-lg flex-col gap-6'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Accordion key={size} size={size} variant='card' defaultValue='a'>
            <AccordionItem value='a' title={`Size ${size}`}>
              The title, the padding and the content all follow the size.
            </AccordionItem>
            <AccordionItem value='b' title='Another item'>
              Hidden until opened.
            </AccordionItem>
          </Accordion>
        ))}
      </div>
    ),
  },
})
