'use client'

import { useState } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, TextInput } from '../form'
import { PillButton } from '../primitives'

export function WishlistCategoryForm({ vehicleId, categoryId, onClose }: {
  vehicleId: string; categoryId?: string; onClose: () => void
}) {
  const { wishlistCategories, saveWishlistCategory } = useStore()
  const category = wishlistCategories.find((item) => item.id === categoryId && item.vehicleId === vehicleId)
  const [name, setName] = useState(category?.name ?? '')
  const [error, setError] = useState('')
  return (
    <BottomSheet open onClose={onClose} title={category ? 'Renombrar categoría' : 'Nueva categoría'}
      description="Organizá los deseos de este vehículo a tu manera."
      footer={<PillButton type="submit" form="wishlist-category-form" className="w-full">{category ? 'Guardar cambios' : 'Crear categoría'}</PillButton>}
    >
      <form id="wishlist-category-form" onSubmit={(event) => {
        event.preventDefault()
        const message = saveWishlistCategory(vehicleId, name, categoryId)
        if (message) setError(message)
        else onClose()
      }}>
        <Field label="Nombre de la categoría" error={error}>
          <TextInput value={name} onChange={(event) => { setName(event.target.value); setError('') }} placeholder="Por ejemplo, Interior o Audio" autoFocus aria-invalid={!!error} />
        </Field>
      </form>
    </BottomSheet>
  )
}

export function WishlistDeleteConfirm({ itemId, categoryId, onClose }: {
  itemId?: string; categoryId?: string; onClose: () => void
}) {
  const { wishlist, wishlistCategories, removeWishlist, removeWishlistCategory } = useStore()
  const item = wishlist.find((wish) => wish.id === itemId)
  const category = wishlistCategories.find((entry) => entry.id === categoryId)
  return (
    <BottomSheet open onClose={onClose} title={category ? 'Eliminar categoría' : 'Eliminar deseo'}
      description={category ? 'Los deseos de esta categoría pasarán a Sin categoría. No se eliminará ningún deseo.' : 'Este deseo se eliminará de tu lista.'}
      footer={<div className="grid grid-cols-2 gap-3"><PillButton variant="secondary" onClick={onClose}>Cancelar</PillButton><PillButton variant="destructive" onClick={() => {
        if (category) removeWishlistCategory(category.id)
        else if (item) removeWishlist(item.id)
        onClose()
      }}>Eliminar</PillButton></div>}
    >
      <p className="break-words py-2 font-semibold text-foreground">{category?.name ?? item?.name ?? 'El elemento ya no existe'}</p>
    </BottomSheet>
  )
}
