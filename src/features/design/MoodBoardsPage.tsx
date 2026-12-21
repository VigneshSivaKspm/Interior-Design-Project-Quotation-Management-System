import React, { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import Konva from 'konva';
import {
  Save,
  Download,
  Undo2,
  Redo2,
  Grid,
  Plus,
  Trash2,
  Square,
  Circle,
  Type,
  Palette,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import type { MoodBoard, MoodBoardObject } from '@/types/models';
import { generateId, formatRefNumber } from '@/utils/formatters';
import { Button, Card, Input, PageHeader, Select, StatusBadge } from '@/components/ui/primitives';

const SWATCH_PRESETS = [
  { label: 'Architectural Brown', hex: '#514438' },
  { label: 'Brushed Brass', hex: '#B68B55' },
  { label: 'Natural Oak', hex: '#C19A6B' },
  { label: 'Warm Ivory', hex: '#F7F5F1' },
  { label: 'Walnut Veneer', hex: '#6B4C35' },
  { label: 'Sage Velvet', hex: '#6F8571' },
  { label: 'Charcoal Fluted', hex: '#494542' },
  { label: 'Calacatta Quartz', hex: '#ECEAE4' },
];

export const MoodBoardsPage: React.FC = () => {
  const activeUser = useAppStore((s) => s.activeUser);
  const boards = useLiveQuery(() => db.moodBoards.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [objects, setObjects] = useState<MoodBoardObject[]>([]);
  const [history, setHistory] = useState<MoodBoardObject[][]>([]);
  const [future, setFuture] = useState<MoodBoardObject[][]>([]);
  const [bgColor, setBgColor] = useState('#F7F5F1');
  const [boardTitle, setBoardTitle] = useState('New Mood Board');
  const [showGrid, setShowGrid] = useState(true);
  const [selectedObjId, setSelectedObjId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const layerRef = useRef<Konva.Layer | null>(null);

  const activeBoard = boards.find((b) => b.id === selectedId) ?? boards[0];

  useEffect(() => {
    if (activeBoard && selectedId !== activeBoard.id) {
      setSelectedId(activeBoard.id);
      setObjects(activeBoard.objects);
      setBgColor(activeBoard.backgroundColor);
      setBoardTitle(activeBoard.title);
      setHistory([]);
      setFuture([]);
    }
  }, [activeBoard, selectedId]);

  const commitObjects = (next: MoodBoardObject[]) => {
    setHistory((h) => [...h.slice(-20), objects]);
    setFuture([]);
    setObjects(next);
  };

  // Render Konva stage whenever objects, bgColor, grid, or selection changes
  useEffect(() => {
    if (!containerRef.current) return;
    if (!stageRef.current) {
      stageRef.current = new Konva.Stage({
        container: containerRef.current,
        width: 860,
        height: 480,
      });
      layerRef.current = new Konva.Layer();
      stageRef.current.add(layerRef.current);
    }
    const layer = layerRef.current!;
    layer.destroyChildren();

    // Background
    layer.add(
      new Konva.Rect({
        x: 0,
        y: 0,
        width: 860,
        height: 480,
        fill: bgColor,
        listening: false,
      }),
    );

    // Optional Grid
    if (showGrid) {
      for (let x = 0; x <= 860; x += 40) {
        layer.add(new Konva.Line({ points: [x, 0, x, 480], stroke: 'rgba(130,117,102,0.14)', strokeWidth: 1, listening: false }));
      }
      for (let y = 0; y <= 480; y += 40) {
        layer.add(new Konva.Line({ points: [0, y, 860, y], stroke: 'rgba(130,117,102,0.14)', strokeWidth: 1, listening: false }));
      }
    }

    objects.forEach((obj) => {
      const isSelected = obj.id === selectedObjId;
      const group = new Konva.Group({
        x: obj.x,
        y: obj.y,
        draggable: true,
        rotation: obj.rotation || 0,
      });

      if (obj.type === 'swatch' || obj.type === 'rect') {
        group.add(
          new Konva.Rect({
            width: obj.width,
            height: obj.height,
            fill: obj.fill,
            cornerRadius: obj.type === 'swatch' ? 10 : 4,
            stroke: isSelected ? '#B68B55' : obj.stroke || 'rgba(0,0,0,0.08)',
            strokeWidth: isSelected ? 3 : 1,
            shadowColor: 'rgba(0,0,0,0.12)',
            shadowBlur: 8,
            shadowOffsetY: 3,
          }),
        );
        if (obj.label) {
          group.add(
            new Konva.Rect({
              x: 0,
              y: obj.height - 28,
              width: obj.width,
              height: 28,
              fill: 'rgba(255,255,255,0.88)',
              cornerRadius: [0, 0, obj.type === 'swatch' ? 10 : 4, obj.type === 'swatch' ? 10 : 4],
            }),
          );
          group.add(
            new Konva.Text({
              x: 8,
              y: obj.height - 20,
              width: obj.width - 16,
              text: obj.label,
              fontSize: 11,
              fontFamily: 'Inter',
              fontStyle: '600',
              fill: '#292522',
              ellipsis: true,
            }),
          );
        }
      } else if (obj.type === 'circle') {
        group.add(
          new Konva.Circle({
            x: obj.width / 2,
            y: obj.width / 2,
            radius: obj.width / 2,
            fill: obj.fill,
            stroke: isSelected ? '#B68B55' : 'rgba(0,0,0,0.1)',
            strokeWidth: isSelected ? 3 : 1,
            shadowColor: 'rgba(0,0,0,0.12)',
            shadowBlur: 8,
          }),
        );
        if (obj.label) {
          group.add(
            new Konva.Text({
              x: 0,
              y: obj.width + 6,
              width: obj.width,
              align: 'center',
              text: obj.label,
              fontSize: 11,
              fill: '#292522',
            }),
          );
        }
      } else if (obj.type === 'label') {
        group.add(
          new Konva.Rect({
            width: obj.width,
            height: obj.height,
            fill: obj.fill,
            cornerRadius: 999,
            stroke: isSelected ? '#B68B55' : undefined,
            strokeWidth: isSelected ? 2 : 0,
          }),
        );
        group.add(
          new Konva.Text({
            x: 12,
            y: 12,
            width: obj.width - 24,
            text: obj.text || 'Label',
            fontSize: 12,
            fontFamily: 'Inter',
            fill: '#FFFFFF',
            align: 'center',
          }),
        );
      } else if (obj.type === 'text') {
        group.add(
          new Konva.Text({
            width: obj.width,
            text: obj.text || 'Design Heading',
            fontSize: obj.fontSize || 22,
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontStyle: 'bold',
            fill: obj.fill,
          }),
        );
      }

      group.on('click tap', () => setSelectedObjId(obj.id));
      group.on('dragend', () => {
        const nx = Math.round(group.x());
        const ny = Math.round(group.y());
        setObjects((prev) => prev.map((item) => (item.id === obj.id ? { ...item, x: nx, y: ny } : item)));
      });

      layer.add(group);
    });

    layer.draw();
  }, [objects, bgColor, showGrid, selectedObjId]);

  const addObject = (type: MoodBoardObject['type'], preset?: { label: string; hex: string }) => {
    const newObj: MoodBoardObject = {
      id: generateId(),
      type,
      x: 60 + Math.round(Math.random() * 200),
      y: 60 + Math.round(Math.random() * 140),
      width: type === 'circle' ? 110 : type === 'text' ? 280 : type === 'label' ? 200 : 150,
      height: type === 'label' ? 38 : type === 'text' ? 60 : 140,
      fill: preset?.hex ?? (type === 'text' ? '#292522' : type === 'label' ? '#514438' : '#B68B55'),
      label: preset?.label ?? (type === 'swatch' ? 'Material Swatch' : type === 'rect' ? 'Texture Block' : type === 'circle' ? 'Hardware Finish' : undefined),
      text: type === 'text' ? 'Concept Title' : type === 'label' ? '3000K Warm Accent' : undefined,
      fontSize: 24,
    };
    commitObjects([...objects, newObj]);
    setSelectedObjId(newObj.id);
  };

  const selectedObj = objects.find((o) => o.id === selectedObjId);

  const handleSave = async () => {
    if (!activeBoard) return;
    await db.moodBoards.update(activeBoard.id, {
      title: boardTitle,
      backgroundColor: bgColor,
      objects,
      updatedAt: new Date().toISOString(),
    });
    await logActivity(activeUser, 'Updated Mood Board', 'MoodBoard', activeBoard.referenceNumber, `Saved ${objects.length} canvas objects.`);
    toast.success(`Mood board "${boardTitle}" saved to IndexedDB.`);
  };

  const handleCreateNew = async () => {
    const p = projects[0];
    const now = new Date().toISOString();
    const ref = formatRefNumber('MB', boards.length + 1, new Date().getFullYear());
    const id = generateId();
    const nb: MoodBoard = {
      id,
      referenceNumber: ref,
      title: `Studio Mood Board ${boards.length + 1}`,
      projectId: p?.id ?? 'prj-1',
      projectName: p?.name ?? 'General Studio',
      roomName: 'Living Room',
      designer: activeUser,
      boardType: 'Material presentation',
      backgroundColor: '#F7F5F1',
      revision: 'R00',
      approvalStatus: 'Draft',
      objects: [
        { id: generateId(), type: 'swatch', x: 60, y: 60, width: 160, height: 150, fill: '#514438', label: 'Primary Finish' },
        { id: generateId(), type: 'swatch', x: 240, y: 60, width: 160, height: 150, fill: '#B68B55', label: 'Brass Accent' },
      ],
      createdAt: now,
      updatedAt: now,
    };
    await db.moodBoards.add(nb);
    setSelectedId(id);
    setObjects(nb.objects);
    setBgColor(nb.backgroundColor);
    setBoardTitle(nb.title);
    toast.success(`Created ${ref}`);
  };

  const handleExportPNG = () => {
    if (!stageRef.current) return;
    const uri = stageRef.current.toDataURL({ pixelRatio: 2 });
    const a = document.createElement('a');
    a.href = uri;
    a.download = `${boardTitle.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
    toast.success('Mood board exported as PNG.');
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [objects, ...f]);
    setObjects(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, objects]);
    setObjects(next);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Interactive Mood Board Builder"
        subtitle="Drag, arrange, customize material swatches, labels, and colour accents on a persistent Konva.js canvas."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleCreateNew}>
              <Plus className="w-3.5 h-3.5" /> New Board
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPNG}>
              <Download className="w-3.5 h-3.5" /> Export PNG
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              <Save className="w-3.5 h-3.5" /> Save Board
            </Button>
          </>
        }
      />

      {/* Board selector & toolbar */}
      <Card className="p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedId ?? ''}
            onChange={(e) => {
              const found = boards.find((b) => b.id === e.target.value);
              if (found) {
                setSelectedId(found.id);
                setObjects(found.objects);
                setBgColor(found.backgroundColor);
                setBoardTitle(found.title);
                setSelectedObjId(null);
              }
            }}
            className="w-auto min-w-[230px] py-1.5"
          >
            {boards.map((b) => (
              <option key={b.id} value={b.id}>
                {b.referenceNumber} — {b.title}
              </option>
            ))}
          </Select>
          <Input
            value={boardTitle}
            onChange={(e) => setBoardTitle(e.target.value)}
            className="w-auto min-w-[200px] py-1.5"
            aria-label="Board title"
          />
          {activeBoard && <StatusBadge status={activeBoard.approvalStatus} />}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="outline" size="sm" onClick={() => addObject('swatch')}><Palette className="w-3.5 h-3.5" /> Swatch</Button>
          <Button variant="outline" size="sm" onClick={() => addObject('rect')}><Square className="w-3.5 h-3.5" /> Block</Button>
          <Button variant="outline" size="sm" onClick={() => addObject('circle')}><Circle className="w-3.5 h-3.5" /> Circle</Button>
          <Button variant="outline" size="sm" onClick={() => addObject('text')}><Type className="w-3.5 h-3.5" /> Heading</Button>
          <Button variant="outline" size="sm" onClick={() => addObject('label')}><Tag className="w-3.5 h-3.5" /> Label</Button>
          <Button variant="ghost" size="sm" onClick={() => setShowGrid((g) => !g)} title="Toggle Grid"><Grid className="w-3.5 h-3.5" /></Button>
          <Button variant="ghost" size="sm" disabled={history.length === 0} onClick={handleUndo} title="Undo"><Undo2 className="w-3.5 h-3.5" /></Button>
          <Button variant="ghost" size="sm" disabled={future.length === 0} onClick={handleRedo} title="Redo"><Redo2 className="w-3.5 h-3.5" /></Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Canvas */}
        <Card className="p-3 xl:col-span-3 overflow-x-auto flex flex-col items-center">
          <div ref={containerRef} className="border border-brand-border rounded-lg overflow-hidden shadow-inner" />
          <p className="text-[11px] text-brand-muted mt-2">
            Tip: Drag any element directly on the canvas. Click an element to edit its label, colour, or size in the side panel.
          </p>
        </Card>

        {/* Inspector & Preset Swatches */}
        <Card className="p-4 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">Canvas Background</p>
            <div className="flex items-center gap-2">
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-9 rounded border border-brand-border cursor-pointer" />
              <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="font-mono text-xs py-1.5" />
            </div>
          </div>

          <div className="border-t border-brand-border pt-3">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">Selected Object</p>
            {selectedObj ? (
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="text-brand-muted block mb-1">Color</label>
                  <input
                    type="color"
                    value={selectedObj.fill}
                    onChange={(e) => setObjects((prev) => prev.map((o) => (o.id === selectedObj.id ? { ...o, fill: e.target.value } : o)))}
                    className="w-full h-8 rounded border border-brand-border cursor-pointer"
                  />
                </div>
                {(selectedObj.type === 'text' || selectedObj.type === 'label') ? (
                  <div>
                    <label className="text-brand-muted block mb-1">Text</label>
                    <Input
                      value={selectedObj.text ?? ''}
                      onChange={(e) => setObjects((prev) => prev.map((o) => (o.id === selectedObj.id ? { ...o, text: e.target.value } : o)))}
                      className="py-1.5 text-xs"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="text-brand-muted block mb-1">Swatch Label</label>
                    <Input
                      value={selectedObj.label ?? ''}
                      onChange={(e) => setObjects((prev) => prev.map((o) => (o.id === selectedObj.id ? { ...o, label: e.target.value } : o)))}
                      className="py-1.5 text-xs"
                    />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-brand-muted block mb-1">Width</label>
                    <Input
                      type="number"
                      min="40"
                      max="600"
                      value={selectedObj.width}
                      onChange={(e) => setObjects((prev) => prev.map((o) => (o.id === selectedObj.id ? { ...o, width: Number(e.target.value) || 100 } : o)))}
                      className="py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-brand-muted block mb-1">Height</label>
                    <Input
                      type="number"
                      min="28"
                      max="420"
                      value={selectedObj.height}
                      onChange={(e) => setObjects((prev) => prev.map((o) => (o.id === selectedObj.id ? { ...o, height: Number(e.target.value) || 100 } : o)))}
                      className="py-1 text-xs"
                    />
                  </div>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  className="w-full mt-2"
                  onClick={() => {
                    commitObjects(objects.filter((o) => o.id !== selectedObj.id));
                    setSelectedObjId(null);
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Object
                </Button>
              </div>
            ) : (
              <p className="text-xs text-brand-muted">Click any element on the canvas to inspect and customize it.</p>
            )}
          </div>

          <div className="border-t border-brand-border pt-3">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">Studio Material Swatches</p>
            <div className="grid grid-cols-2 gap-2">
              {SWATCH_PRESETS.map((sw) => (
                <button
                  key={sw.label}
                  onClick={() => addObject('swatch', sw)}
                  className="flex items-center gap-2 p-1.5 rounded-lg border border-brand-border hover:border-brand-accent text-left"
                >
                  <span className="w-5 h-5 rounded shrink-0 border border-black/10" style={{ backgroundColor: sw.hex }} />
                  <span className="text-[11px] truncate text-brand-text">{sw.label}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
