'use client'

import Image from 'next/image'
import { useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { BottomSheet } from '../bottom-sheet'
import { Field, Select, TextInput } from '../form'
import { PillButton } from '../primitives'
import { ServiceIcon } from '../service-icon'
import { cn } from '@/lib/utils'
import type {
  FuelType,
  TransmissionType,
  Vehicle,
} from '@/lib/pitstop/types'

const FUELS: FuelType[] = ['Nafta', 'Diésel', 'GNC', 'Híbrido', 'Eléctrico']
const TRANSMISSIONS: TransmissionType[] = [
  'Manual',
  'Automática',
  'CVT',
  'Doble embrague',
  'Otro',
]
const PHOTOS = ['/cars/civic.png', '/cars/hilux.png', '/cars/golf.png']

export function VehicleForm({
  mode,
  vehicle,
  onClose,
}: {
  mode: 'add' | 'edit'
  vehicle?: Vehicle
  onClose: () => void
}) {
  const { addVehicle, updateVehicle } = useStore()
  const [form, setForm] = useState({
    brand: vehicle?.brand ?? '',
    model: vehicle?.model ?? '',
    year: vehicle?.year ? String(vehicle.year) : '',
    plate: vehicle?.plate ?? '',
    fuel: (vehicle?.fuel ?? 'Nafta') as FuelType,
    mileage: vehicle?.mileage ? String(vehicle.mileage) : '',
    nickname: vehicle?.nickname ?? '',
    photo: vehicle?.photo ?? PHOTOS[0],
    engineOilType: vehicle?.info.engineOil.type ?? '',
    engineOilQuantity: vehicle?.info.engineOil.quantityLiters
      ? String(vehicle.info.engineOil.quantityLiters)
      : '',
    gearboxOilType: vehicle?.info.gearboxOil.type ?? '',
    gearboxOilQuantity: vehicle?.info.gearboxOil.quantityLiters
      ? String(vehicle.info.gearboxOil.quantityLiters)
      : '',
    transmission: (vehicle?.info.transmission ?? 'Manual') as TransmissionType,
    frontTireSize: vehicle?.info.tires.front.size ?? '',
    frontTirePressure: vehicle?.info.tires.front.pressurePsi
      ? String(vehicle.info.tires.front.pressurePsi)
      : '',
    rearTireSize: vehicle?.info.tires.rear.size ?? '',
    rearTirePressure: vehicle?.info.tires.rear.pressurePsi
      ? String(vehicle.info.tires.rear.pressurePsi)
      : '',
    highBeam: vehicle?.info.lights.highBeam ?? '',
    lowBeam: vehicle?.info.lights.lowBeam ?? '',
    fog: vehicle?.info.lights.fog ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const submit = () => {
    const nextErrors: Record<string, string> = {}
    if (!form.brand.trim()) nextErrors.brand = 'Ingresá la marca'
    if (!form.model.trim()) nextErrors.model = 'Ingresá el modelo'
    if (!form.plate.trim()) nextErrors.plate = 'Ingresá la patente'
    if (!form.year.trim() || Number(form.year) < 1900)
      nextErrors.year = 'Ingresá un año válido'
    if (!form.mileage.trim() || Number.isNaN(Number(form.mileage)))
      nextErrors.mileage = 'Ingresá el kilometraje'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const optionalNumber = (value: string) =>
      value.trim() ? Number(value) : undefined

    const payload: Omit<Vehicle, 'id'> = {
      brand: form.brand.trim(),
      model: form.model.trim(),
      year: Number(form.year),
      plate: form.plate.trim().toUpperCase(),
      fuel: form.fuel,
      mileage: Number(form.mileage),
      nickname: form.nickname.trim() || undefined,
      photo: form.photo,
      info: {
        engineOil: {
          type: form.engineOilType.trim() || 'A definir',
          quantityLiters: optionalNumber(form.engineOilQuantity),
        },
        gearboxOil: {
          type: form.gearboxOilType.trim() || 'A definir',
          quantityLiters: optionalNumber(form.gearboxOilQuantity),
        },
        transmission: form.transmission,
        tires: {
          front: {
            size: form.frontTireSize.trim() || 'A definir',
            pressurePsi: optionalNumber(form.frontTirePressure),
          },
          rear: {
            size: form.rearTireSize.trim() || 'A definir',
            pressurePsi: optionalNumber(form.rearTirePressure),
          },
        },
        lights: {
          highBeam: form.highBeam.trim() || 'A definir',
          lowBeam: form.lowBeam.trim() || 'A definir',
          fog: form.fog.trim() || 'A definir',
        },
      },
    }

    if (mode === 'edit' && vehicle) {
      updateVehicle(vehicle.id, payload)
    } else {
      addVehicle(payload)
    }
    onClose()
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={mode === 'edit' ? 'Editar vehículo' : 'Agregar vehículo'}
      description="Completá la ficha con los datos que tengas disponibles"
      footer={
        <PillButton type="button" onClick={submit} className="w-full">
          {mode === 'edit' ? 'Guardar cambios' : 'Guardar vehículo'}
        </PillButton>
      }
    >
      <div className="space-y-4">
        <FormSection serviceType="Identificación" title="Identificación">
          <div>
            <span className="mb-1.5 block text-sm font-medium text-neutral-700">
              Foto
            </span>
            <div className="flex gap-2.5">
              {PHOTOS.map((photo) => (
                <button
                  key={photo}
                  type="button"
                  onClick={() => set('photo', photo)}
                  className={cn(
                    'relative aspect-square flex-1 overflow-hidden rounded-[14px] border-2 bg-neutral-100 transition-all',
                    form.photo === photo
                      ? 'border-red-600'
                      : 'border-transparent',
                  )}
                >
                  <Image
                    src={photo}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Marca" error={errors.brand}>
              <TextInput
                value={form.brand}
                onChange={(event) => set('brand', event.target.value)}
                placeholder="Honda"
              />
            </Field>
            <Field label="Modelo" error={errors.model}>
              <TextInput
                value={form.model}
                onChange={(event) => set('model', event.target.value)}
                placeholder="Civic"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Año" error={errors.year}>
              <TextInput
                value={form.year}
                onChange={(event) => set('year', event.target.value)}
                placeholder="2021"
                inputMode="numeric"
              />
            </Field>
            <Field label="Combustible">
              <Select
                value={form.fuel}
                onChange={(event) => set('fuel', event.target.value as FuelType)}
              >
                {FUELS.map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {fuel}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Patente" error={errors.plate}>
              <TextInput
                value={form.plate}
                onChange={(event) => set('plate', event.target.value)}
                placeholder="AF 812 KM"
              />
            </Field>
            <Field label="Kilometraje" error={errors.mileage}>
              <InputWithSuffix suffix="km">
                <TextInput
                  value={form.mileage}
                  onChange={(event) => set('mileage', event.target.value)}
                  placeholder="48000"
                  inputMode="numeric"
                  className="pr-12"
                />
              </InputWithSuffix>
            </Field>
          </div>

          <Field label="Apodo (opcional)">
            <TextInput
              value={form.nickname}
              onChange={(event) => set('nickname', event.target.value)}
              placeholder="El del laburo"
            />
          </Field>
        </FormSection>

        <FormSection serviceType="Cambio de aceite" title="Lubricantes">
          <GroupedFields label="Aceite de motor">
            <Field label="Tipo">
              <TextInput
                value={form.engineOilType}
                onChange={(event) => set('engineOilType', event.target.value)}
                placeholder="5W-30 sintético"
              />
            </Field>
            <Field label="Cantidad">
              <InputWithSuffix suffix="L">
                <TextInput
                  value={form.engineOilQuantity}
                  onChange={(event) =>
                    set('engineOilQuantity', event.target.value)
                  }
                  placeholder="4.2"
                  inputMode="decimal"
                  className="pr-10"
                />
              </InputWithSuffix>
            </Field>
          </GroupedFields>
          <GroupedFields label="Aceite de caja">
            <Field label="Tipo">
              <TextInput
                value={form.gearboxOilType}
                onChange={(event) => set('gearboxOilType', event.target.value)}
                placeholder="ATF DW-1"
              />
            </Field>
            <Field label="Cantidad">
              <InputWithSuffix suffix="L">
                <TextInput
                  value={form.gearboxOilQuantity}
                  onChange={(event) =>
                    set('gearboxOilQuantity', event.target.value)
                  }
                  placeholder="3.1"
                  inputMode="decimal"
                  className="pr-10"
                />
              </InputWithSuffix>
            </Field>
          </GroupedFields>
        </FormSection>

        <FormSection serviceType="Caja y transmisión" title="Transmisión">
          <Field label="Tipo">
            <Select
              value={form.transmission}
              onChange={(event) =>
                set('transmission', event.target.value as TransmissionType)
              }
            >
              {TRANSMISSIONS.map((transmission) => (
                <option key={transmission} value={transmission}>
                  {transmission}
                </option>
              ))}
            </Select>
          </Field>
        </FormSection>

        <FormSection serviceType="Neumáticos" title="Neumáticos">
          <GroupedFields label="Delanteros">
            <Field label="Medida">
              <TextInput
                value={form.frontTireSize}
                onChange={(event) => set('frontTireSize', event.target.value)}
                placeholder="215/50 R17"
              />
            </Field>
            <Field label="Presión">
              <InputWithSuffix suffix="PSI">
                <TextInput
                  value={form.frontTirePressure}
                  onChange={(event) =>
                    set('frontTirePressure', event.target.value)
                  }
                  placeholder="32"
                  inputMode="decimal"
                  className="pr-12"
                />
              </InputWithSuffix>
            </Field>
          </GroupedFields>
          <GroupedFields label="Traseros">
            <Field label="Medida">
              <TextInput
                value={form.rearTireSize}
                onChange={(event) => set('rearTireSize', event.target.value)}
                placeholder="215/50 R17"
              />
            </Field>
            <Field label="Presión">
              <InputWithSuffix suffix="PSI">
                <TextInput
                  value={form.rearTirePressure}
                  onChange={(event) =>
                    set('rearTirePressure', event.target.value)
                  }
                  placeholder="30"
                  inputMode="decimal"
                  className="pr-12"
                />
              </InputWithSuffix>
            </Field>
          </GroupedFields>
        </FormSection>

        <FormSection serviceType="Luces" title="Luces">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Altas">
              <TextInput
                value={form.highBeam}
                onChange={(event) => set('highBeam', event.target.value)}
                placeholder="HB3"
              />
            </Field>
            <Field label="Bajas">
              <TextInput
                value={form.lowBeam}
                onChange={(event) => set('lowBeam', event.target.value)}
                placeholder="H11"
              />
            </Field>
          </div>
          <Field label="Antinieblas">
            <TextInput
              value={form.fog}
              onChange={(event) => set('fog', event.target.value)}
              placeholder="H8"
            />
          </Field>
        </FormSection>
      </div>
    </BottomSheet>
  )
}

function FormSection({
  serviceType,
  title,
  children,
}: {
  serviceType: string
  title: string
  children: ReactNode
}) {
  return (
    <section className="space-y-4 rounded-[18px] border border-neutral-200 bg-neutral-50 p-4">
      <div className="flex items-center gap-2.5">
        <ServiceIcon
          type={serviceType}
          className="size-9 rounded-[11px] bg-card shadow-sm"
          imageClassName="size-7"
        />
        <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function GroupedFields({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-neutral-500">{label}</p>
      <div className="grid grid-cols-[1.45fr_0.75fr] gap-3">{children}</div>
    </div>
  )
}

function InputWithSuffix({
  suffix,
  children,
}: {
  suffix: string
  children: ReactNode
}) {
  return (
    <div className="relative">
      {children}
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-400">
        {suffix}
      </span>
    </div>
  )
}
