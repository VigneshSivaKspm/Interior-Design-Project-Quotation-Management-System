import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import {
  calculateElevationArea,
  calculateFloorArea,
  calculateRectangularWallArea,
  convertLength,
  type LengthUnit,
} from '@/services/calculations/engine';
import { formatINR } from '@/utils/formatters';
import { Card, FieldLabel, Input, KpiCard, PageHeader, Select } from '@/components/ui/primitives';

export const EstimatorsPage: React.FC<{ mode: 'kitchen' | 'wardrobe' | 'measurement' }> = ({ mode }) => {
  // Kitchen state
  const [kLayout, setKLayout] = useState('L-shaped');
  const [kBaseLen, setKBaseLen] = useState(14);
  const [kWallLen, setKWallLen] = useState(10);
  const [kRate, setKRate] = useState(1890);
  const [kAccessories, setKAccessories] = useState(48000);
  const [kCountertopSqFt, setKCountertopSqFt] = useState(34);
  const [kCountertopRate, setKCountertopRate] = useState(880);

  // Wardrobe state
  const [wWidth, setWWidth] = useState(8);
  const [wHeight, setWHeight] = useState(7);
  const [wLoftHeight, setWLoftHeight] = useState(2);
  const [wQty, setWQty] = useState(1);
  const [wHingedRate, setWHingedRate] = useState(1680);
  const [wSlidingRate, setWSlidingRate] = useState(2180);
  const [wAccessories, setWAccessories] = useState(18000);

  // Measurement state
  const [mLen, setMLen] = useState(16);
  const [mWid, setMWid] = useState(12);
  const [mHei, setMHei] = useState(10);
  const [mDed, setMDed] = useState(32);
  const [mUnit, setMUnit] = useState<LengthUnit>('ft');

  if (mode === 'kitchen') {
    const baseSqFt = Number((kBaseLen * 2.4).toFixed(1));
    const wallSqFt = Number((kWallLen * 2.2).toFixed(1));
    const cabinetTotal = Math.round((baseSqFt + wallSqFt) * kRate);
    const countertopTotal = Math.round(kCountertopSqFt * kCountertopRate);
    const grand = cabinetTotal + countertopTotal + kAccessories;
    return (
      <div className="space-y-4">
        <PageHeader title="Modular Kitchen Estimator" subtitle="Interactive preliminary kitchen calculation (corner overlaps avoided explicitly)." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="p-5 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><FieldLabel>Kitchen Layout</FieldLabel>
              <Select value={kLayout} onChange={(e) => setKLayout(e.target.value)}>
                {['Straight kitchen', 'L-shaped', 'U-shaped', 'Parallel kitchen', 'Island kitchen', 'Peninsula kitchen'].map((l) => <option key={l}>{l}</option>)}
              </Select>
            </div>
            <div><FieldLabel>Cabinet Rate (₹ / Sq.Ft)</FieldLabel><Input type="number" value={kRate} onChange={(e) => setKRate(Number(e.target.value) || 0)} /></div>
            <div><FieldLabel>Base Units Total Length (Running Ft)</FieldLabel><Input type="number" value={kBaseLen} onChange={(e) => setKBaseLen(Number(e.target.value) || 0)} /></div>
            <div><FieldLabel>Wall Units Total Length (Running Ft)</FieldLabel><Input type="number" value={kWallLen} onChange={(e) => setKWallLen(Number(e.target.value) || 0)} /></div>
            <div><FieldLabel>Quartz Countertop Area (Sq.Ft)</FieldLabel><Input type="number" value={kCountertopSqFt} onChange={(e) => setKCountertopSqFt(Number(e.target.value) || 0)} /></div>
            <div><FieldLabel>Countertop Rate (₹ / Sq.Ft)</FieldLabel><Input type="number" value={kCountertopRate} onChange={(e) => setKCountertopRate(Number(e.target.value) || 0)} /></div>
            <div className="sm:col-span-2"><FieldLabel>Hardware & Pull-out Accessories (₹)</FieldLabel><Input type="number" value={kAccessories} onChange={(e) => setKAccessories(Number(e.target.value) || 0)} /></div>
          </Card>
          <div className="space-y-3">
            <KpiCard label="Cabinet Elevation Area" value={`${(baseSqFt + wallSqFt).toFixed(1)} Sq.Ft`} sublabel={`Base ${baseSqFt} + Wall ${wallSqFt}`} icon={<Calculator className="w-4 h-4" />} />
            <KpiCard label="Cabinet Cost" value={formatINR(cabinetTotal)} accent="primary" />
            <KpiCard label="Countertop + Accessories" value={formatINR(countertopTotal + kAccessories)} accent="info" />
            <KpiCard label="Estimated Kitchen Total" value={formatINR(grand)} sublabel="Preliminary estimate — excl. GST" accent="accent" />
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'wardrobe') {
    const bodyArea = calculateElevationArea(wWidth, wHeight, wQty, 'ft');
    const loftArea = calculateElevationArea(wWidth, wLoftHeight, wQty, 'ft');
    const totalArea = bodyArea + loftArea;
    const hingedTotal = Math.round(totalArea * wHingedRate + wAccessories);
    const slidingTotal = Math.round(totalArea * wSlidingRate + wAccessories);
    return (
      <div className="space-y-4">
        <PageHeader title="Wardrobe Estimator" subtitle="Side-by-side Hinged vs Sliding wardrobe cost comparison with loft elevation area." />
        <Card className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div><FieldLabel>Width (ft)</FieldLabel><Input type="number" value={wWidth} onChange={(e) => setWWidth(Number(e.target.value) || 0)} /></div>
          <div><FieldLabel>Body Height (ft)</FieldLabel><Input type="number" value={wHeight} onChange={(e) => setWHeight(Number(e.target.value) || 0)} /></div>
          <div><FieldLabel>Loft Height (ft)</FieldLabel><Input type="number" value={wLoftHeight} onChange={(e) => setWLoftHeight(Number(e.target.value) || 0)} /></div>
          <div><FieldLabel>Quantity</FieldLabel><Input type="number" min="1" value={wQty} onChange={(e) => setWQty(Number(e.target.value) || 1)} /></div>
          <div><FieldLabel>Hinged Rate (₹/Sq.Ft)</FieldLabel><Input type="number" value={wHingedRate} onChange={(e) => setWHingedRate(Number(e.target.value) || 0)} /></div>
          <div><FieldLabel>Sliding Rate (₹/Sq.Ft)</FieldLabel><Input type="number" value={wSlidingRate} onChange={(e) => setWSlidingRate(Number(e.target.value) || 0)} /></div>
          <div className="sm:col-span-2"><FieldLabel>Extra Accessories (₹)</FieldLabel><Input type="number" value={wAccessories} onChange={(e) => setWAccessories(Number(e.target.value) || 0)} /></div>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 border-2 border-brand-primary/30 space-y-2">
            <p className="text-xs uppercase font-bold text-brand-muted">Option A — Hinged Wardrobe</p>
            <p className="text-3xl font-bold font-heading tabular-nums">{formatINR(hingedTotal)}</p>
            <p className="text-xs text-brand-muted">Total Billable Area: {totalArea} sq.ft (Body {bodyArea} + Loft {loftArea})</p>
          </Card>
          <Card className="p-5 border-2 border-brand-accent/60 space-y-2">
            <p className="text-xs uppercase font-bold text-brand-accent">Option B — Sliding Wardrobe</p>
            <p className="text-3xl font-bold font-heading tabular-nums">{formatINR(slidingTotal)}</p>
            <p className="text-xs text-brand-muted">Difference vs Hinged: +{formatINR(Math.abs(slidingTotal - hingedTotal))}</p>
          </Card>
        </div>
      </div>
    );
  }

  const floorSqFt = calculateFloorArea(mLen, mWid, mUnit);
  const wall = calculateRectangularWallArea(mLen, mWid, mHei, mUnit, mDed);
  return (
    <div className="space-y-4">
      <PageHeader title="Technical Area & Unit Calculator" subtitle="Convert mm, cm, inches, feet, or metres and compute net wall & ceiling areas." />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          <div><FieldLabel>Unit</FieldLabel>
            <Select value={mUnit} onChange={(e) => setMUnit(e.target.value as LengthUnit)}>
              <option value="ft">Feet (ft)</option>
              <option value="m">Metres (m)</option>
              <option value="mm">Millimetres (mm)</option>
              <option value="cm">Centimetres (cm)</option>
              <option value="in">Inches (in)</option>
            </Select>
          </div>
          <div><FieldLabel>Length ({mUnit})</FieldLabel><Input type="number" min="0" value={mLen} onChange={(e) => setMLen(Math.max(0, Number(e.target.value) || 0))} /></div>
          <div><FieldLabel>Width ({mUnit})</FieldLabel><Input type="number" min="0" value={mWid} onChange={(e) => setMWid(Math.max(0, Number(e.target.value) || 0))} /></div>
          <div><FieldLabel>Height ({mUnit})</FieldLabel><Input type="number" min="0" value={mHei} onChange={(e) => setMHei(Math.max(0, Number(e.target.value) || 0))} /></div>
          <div className="col-span-2"><FieldLabel>Opening Deductions (Sq.Ft)</FieldLabel><Input type="number" min="0" value={mDed} onChange={(e) => setMDed(Math.max(0, Number(e.target.value) || 0))} /></div>
        </Card>
        <div className="space-y-3">
          <KpiCard label="Floor / Ceiling Area" value={`${floorSqFt} Sq.Ft`} sublabel={`≈ ${convertLength(mLen, mUnit, 'mm').toFixed(0)} × ${convertLength(mWid, mUnit, 'mm').toFixed(0)} mm`} accent="primary" />
          <KpiCard label="Gross Wall Area" value={`${wall.grossSqFt} Sq.Ft`} accent="info" />
          <KpiCard label="Net Paintable Wall Area" value={`${wall.netSqFt} Sq.Ft`} sublabel={`After ${mDed} sq.ft deductions`} accent="success" />
        </div>
      </div>
    </div>
  );
};
