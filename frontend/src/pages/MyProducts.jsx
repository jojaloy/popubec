import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useFeedback } from '../context/FeedbackContext'
import useBusy from '../hooks/useBusy'
import { Avatar, Button, Card, ImageField, Input, Modal, Table, Textarea } from '../components/ui'
import { peso } from '../lib/format'
const blank = { name: '', price: '', description: '', image: '' }
export default function MyProducts() {
  const { user } = useAuth(),
    { products, saveProduct, removeProduct, tenants } = useApp()
  const [editing, setEditing] = useState(null),
    [f, setF] = useState(blank),
    [errs, setErrs] = useState({})
  const { toast, confirm } = useFeedback()
  const [busy, run] = useBusy()
  const tenant = tenants.find((t) => t.id === user.tenantId)
  if (!tenant)
    return (
      <Card className="mx-auto max-w-xl p-6 text-center">
        <h1 className="text-2xl">My products</h1>
        <p className="mt-2 text-sm text-cocoa/75">
          Set up your business profile first, then you can list products.
        </p>
        <Link
          to="/profile/edit"
          className="mt-4 inline-flex items-center justify-center rounded-xl bg-rose px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose/20 transition-colors hover:bg-rose/90"
        >
          Go to My profile
        </Link>
      </Card>
    )
  const mine = products.filter((p) => p.tenantId === tenant.id)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const open = (p) => {
    setEditing(p ? p.id : 'new')
    setF(
      p
        ? { name: p.name, price: String(p.price), description: p.description, image: p.image ?? '' }
        : blank,
    )
    setErrs({})
  }
  const close = () => setEditing(null)
  const save = async (e) => {
    e.preventDefault()
    const v = {},
      price = Number(f.price)
    if (!f.name.trim()) v.name = 'Product name is required.'
    if (!f.price.trim() || Number.isNaN(price) || price < 0) v.price = 'Enter a valid price.'
    if (f.description.length > 150) v.description = 'Keep it under 150 characters.'
    setErrs(v)
    if (Object.keys(v).length) return
    const result = await run(() =>
      saveProduct(
        { name: f.name.trim(), price, description: f.description.trim(), image: f.image },
        editing === 'new' ? null : editing,
      ),
    )
    if (!result) return
    if (!result.ok)
      return setErrs(Object.keys(result.errors).length ? result.errors : { name: result.error })
    toast.success('Product saved.')
    close()
  }
  const remove = async (p) => {
    const sure = await confirm({
      title: 'Delete product',
      message: `Delete "${p.name}"?`,
      confirmLabel: 'Delete',
    })
    if (!sure) return
    run(async () => {
      const result = await removeProduct(p.id)
      if (result.ok) toast.success('Product deleted.')
      else toast.error(result.error)
    })
  }
  const columns = [
    {
      key: 'image',
      label: '',
      render: (p) => <Avatar src={p.image} name={p.name} square className="h-12 w-12" />,
    },
    {
      key: 'name',
      label: 'Product',
      render: (p) => <span className="font-semibold">{p.name}</span>,
    },
    {
      key: 'price',
      label: 'Price',
      render: (p) => <span className="font-medium text-rose">{peso(p.price)}</span>,
    },
    { key: 'description', label: 'Description' },
    {
      key: 'actions',
      label: '',
      render: (p) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => open(p)}>
            Edit
          </Button>
          <Button
            variant="ghost"
            className="px-3 py-1.5 text-xs"
            disabled={busy}
            onClick={() => remove(p)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ]
  return (
    <div className="space-y-5">
      <PageHeader
        title="My products"
        subtitle="What visitors will see on your public profile."
        action={<Button onClick={() => open(null)}>Add product</Button>}
      />
      <Table columns={columns} rows={mine} empty="No products yet. Add your first one." />
      <Modal
        open={editing !== null}
        title={editing === 'new' ? 'Add product' : 'Edit product'}
        onClose={close}
      >
        <form onSubmit={save} className="space-y-4" noValidate>
          <ImageField
            label="Product picture (optional)"
            shape="square"
            max={800}
            value={f.image}
            onChange={(image) => setF({ ...f, image })}
            error={errs.image}
          />
          <Input label="Product name" value={f.name} onChange={set('name')} error={errs.name} />
          <Input
            label="Price (PHP)"
            type="number"
            min="0"
            step="any"
            value={f.price}
            onChange={set('price')}
            error={errs.price}
          />
          <Textarea
            label="Description (optional)"
            value={f.description}
            onChange={set('description')}
            error={errs.description}
          />
          <Button type="submit" className="w-full" loading={busy}>
            Save product
          </Button>
        </form>
      </Modal>
    </div>
  )
}
