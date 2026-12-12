import { defineStory } from '@/lib/story'
import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableFooter, TableHead, TableHeader, TableRow, TableSelect } from '@/core/ui/table'
import { Badge } from '@/core/ui/badge'

const invoices = [
  { id: 'INV-1042', client: 'Northwind Traders', date: '2026-11-28', shown: 'Nov 28, 2026', status: 'Paid', amount: 1250 },
  { id: 'INV-1043', client: 'Bluebird Studio', date: '2026-12-02', shown: 'Dec 2, 2026', status: 'Pending', amount: 480.5 },
  { id: 'INV-1044', client: 'Acme Logistics', date: '2026-10-15', shown: 'Oct 15, 2026', status: 'Overdue', amount: 3920 },
  { id: 'INV-1045', client: 'Harbor & Co', date: '2026-12-09', shown: 'Dec 9, 2026', status: 'Paid', amount: 760 },
  { id: 'INV-1046', client: 'Cedar Health', date: '2026-11-11', shown: 'Nov 11, 2026', status: 'Pending', amount: 2140.75 },
]

const STATUS = { Paid: 'success', Pending: 'warning', Overdue: 'error' } as const
const money = (n: number) => '€' + n.toLocaleString('en-US', { minimumFractionDigits: 2 })

const people = [
  { name: 'Amara Okafor', role: 'Designer', team: 'Product', joined: 'Mar 2023' },
  { name: 'Lukas Weber', role: 'Engineer', team: 'Platform', joined: 'Jan 2022' },
  { name: 'Sofia Marques', role: 'Engineer', team: 'Product', joined: 'Aug 2024' },
  { name: 'Kenji Watanabe', role: 'Support lead', team: 'Customers', joined: 'May 2021' },
]

const basic = (
  <>
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
        <TableHead>Client</TableHead>
        <TableHead>Status</TableHead>
        <TableHead align='end'>Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {invoices.map((i) => (
        <TableRow key={i.id}>
          <TableCell className='font-medium'>{i.id}</TableCell>
          <TableCell>{i.client}</TableCell>
          <TableCell>
            <Badge label={i.status} state={STATUS[i.status as keyof typeof STATUS]} variant='filled' size='sm' />
          </TableCell>
          <TableCell align='end'>{money(i.amount)}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </>
)

export const story = defineStory({
  file: import.meta.url,
  Component: Table,
  args: {
    initial: {
      variant: 'default',
      size: 'md',
      radius: 'none',
      striped: false,
      hoverable: false,
      stickyHeader: false,
      stickyColumn: false,
      loading: false,
      manualSort: false,
      className: 'max-w-2xl',
      children: basic,
    },
    fixed: { children: basic },
  },
  examples: {
    Basic: () => (
      <Table className='max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead align='end'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((i) => (
            <TableRow key={i.id}>
              <TableCell className='font-medium'>{i.id}</TableCell>
              <TableCell>{i.client}</TableCell>
              <TableCell>
                <Badge label={i.status} state={STATUS[i.status as keyof typeof STATUS]} variant='filled' size='sm' />
              </TableCell>
              <TableCell align='end'>{money(i.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    // one bordered box with a tinted header, a caption and a total
    Card: () => (
      <Table variant='card' radius='md' className='max-w-2xl'>
        <TableCaption>Invoices sent in the last 60 days.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Date</TableHead>
            <TableHead align='end'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((i) => (
            <TableRow key={i.id}>
              <TableCell className='font-medium'>{i.id}</TableCell>
              <TableCell>{i.client}</TableCell>
              <TableCell className='text-foreground-muted'>{i.shown}</TableCell>
              <TableCell align='end'>{money(i.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total</TableCell>
            <TableCell align='end'>{money(invoices.reduce((sum, i) => sum + i.amount, 0))}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    ),
    // a header with `sortKey` sorts the rows; `value` gives a cell an exact sort value
    Sortable: () => (
      <Table variant='card' defaultSort={{ column: 'date', direction: 'descending' }} className='max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableHead sortKey='client'>Client</TableHead>
            <TableHead sortKey='date'>Date</TableHead>
            <TableHead sortKey='status'>Status</TableHead>
            <TableHead sortKey='amount' align='end'>
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((i) => (
            <TableRow key={i.id}>
              <TableCell>{i.client}</TableCell>
              <TableCell value={i.date}>{i.shown}</TableCell>
              <TableCell value={i.status}>
                <Badge label={i.status} state={STATUS[i.status as keyof typeof STATUS]} variant='filled' size='sm' />
              </TableCell>
              <TableCell align='end'>{money(i.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    Striped: () => (
      <Table striped className='max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Team</TableHead>
            <TableHead align='end'>Joined</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {people.map((p) => (
            <TableRow key={p.name}>
              <TableHead>{p.name}</TableHead>
              <TableCell>{p.role}</TableCell>
              <TableCell>{p.team}</TableCell>
              <TableCell align='end'>{p.joined}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    // rows with a `value` get a box; the header box selects them all, and shift-click selects a range
    Selection: () => (
      <Table variant='card' hoverable defaultSelected={['lukas']} className='max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableSelect />
            <TableHead sortKey='name'>Name</TableHead>
            <TableHead sortKey='role'>Role</TableHead>
            <TableHead>Team</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {people.map((p) => (
            <TableRow key={p.name} value={p.name.split(' ')[0].toLowerCase()} disabled={p.name === 'Kenji Watanabe'}>
              <TableSelect />
              <TableCell className='font-medium'>{p.name}</TableCell>
              <TableCell>{p.role}</TableCell>
              <TableCell>{p.team}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    // the header stays in view while the body scrolls: give the table a height
    StickyHeader: () => (
      <Table variant='card' stickyHeader className='max-h-64 max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead align='end'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...invoices, ...invoices, ...invoices].map((i, index) => (
            <TableRow key={index}>
              <TableCell className='font-medium'>{i.id.replace(/\d+$/, (n) => String(Number(n) + Math.floor(index / 5) * 5))}</TableCell>
              <TableCell>{i.client}</TableCell>
              <TableCell align='end'>{money(i.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    // wider than its container: it scrolls sideways inside its frame, and the first column stays put
    Wide: () => (
      <Table variant='card' stickyColumn className='max-w-md'>
        <TableCaption>Invoices, every field.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead align='end'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((i) => (
            <TableRow key={i.id}>
              <TableCell className='font-medium whitespace-nowrap'>{i.id}</TableCell>
              <TableCell className='whitespace-nowrap'>{i.client}</TableCell>
              <TableCell className='whitespace-nowrap'>{i.shown}</TableCell>
              <TableCell>
                <Badge label={i.status} state={STATUS[i.status as keyof typeof STATUS]} variant='filled' size='sm' />
              </TableCell>
              <TableCell align='end'>{money(i.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    // long text on one line, cut with an ellipsis; hover shows the rest
    Truncate: () => (
      <Table variant='card' className='max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Note</TableHead>
            <TableHead align='end'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.slice(0, 3).map((i) => (
            <TableRow key={i.id}>
              <TableCell className='font-medium'>{i.id}</TableCell>
              <TableCell truncate='18rem' className='text-foreground-muted'>
                Quarterly retainer for {i.client}, covering design reviews, two workshops and the handover of the component library.
              </TableCell>
              <TableCell align='end'>{money(i.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    // the rows fade while new ones load
    Loading: () => (
      <Table variant='card' loading className='max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead align='end'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.slice(0, 3).map((i) => (
            <TableRow key={i.id}>
              <TableCell className='font-medium'>{i.id}</TableCell>
              <TableCell>{i.client}</TableCell>
              <TableCell align='end'>{money(i.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    Empty: () => (
      <Table variant='card' className='max-w-2xl'>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead align='end'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty>No invoices yet. They show here once you send one.</TableEmpty>
        </TableBody>
      </Table>
    ),
    Sizes: () => (
      <div className='flex w-full max-w-2xl flex-col gap-6'>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Table key={size} size={size} variant='card'>
            <TableHeader>
              <TableRow>
                <TableHead>Size {size}</TableHead>
                <TableHead>Client</TableHead>
                <TableHead align='end'>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.slice(0, 2).map((i) => (
                <TableRow key={i.id}>
                  <TableCell className='font-medium'>{i.id}</TableCell>
                  <TableCell>{i.client}</TableCell>
                  <TableCell align='end'>{money(i.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ))}
      </div>
    ),
  },
})
