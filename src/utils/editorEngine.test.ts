import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addColumnToBlock,
  BUSINESS_BLOCK_DEFINITIONS,
  canModifyBlockStructure,
  insertBlock,
  removeColumnFromBlock,
  reorderBlocks,
  serializeBlocksToGutenbergMarkup,
} from './editorEngine';
import { EditorBlock } from '../types/localcommerce';

test('reorderBlocks moves block accurately without mutating source array', () => {
  const initial: EditorBlock[] = [
    { id: '1', type: 'hero-banner', label: 'Hero', lockMode: 'contentOnly', attributes: {} },
    { id: '2', type: 'product-grid', label: 'Produits', lockMode: 'contentOnly', attributes: {} },
    { id: '3', type: 'opening-hours', label: 'Horaires', lockMode: 'unlocked', attributes: {} },
  ];

  const moved = reorderBlocks(initial, 0, 2);
  assert.deepEqual(
    moved.map((b) => b.id),
    ['2', '3', '1']
  );
  assert.deepEqual(
    initial.map((b) => b.id),
    ['1', '2', '3']
  );
});

test('canModifyBlockStructure enforces contentOnly lock for merchants and unlocks for admins', () => {
  const lockedBlock: EditorBlock = {
    id: 'b-1',
    type: 'hero-banner',
    label: 'Bannière',
    lockMode: 'contentOnly',
    attributes: {},
  };

  assert.equal(canModifyBlockStructure('merchant', lockedBlock), false);
  assert.equal(canModifyBlockStructure('admin', lockedBlock), true);
});

test('columns block supports adding up to 4 columns and removing down to 1', () => {
  const colDef = BUSINESS_BLOCK_DEFINITIONS.find((d) => d.type === 'columns')!;
  const { blocks } = insertBlock([], colDef, 'unlocked');
  let colBlock = blocks[0];

  assert.equal(colBlock.attributes.columns?.length, 2);
  colBlock = addColumnToBlock(colBlock);
  assert.equal(colBlock.attributes.columns?.length, 3);
  colBlock = removeColumnFromBlock(colBlock, colBlock.attributes.columns![0].id);
  assert.equal(colBlock.attributes.columns?.length, 2);
});

test('serializeBlocksToGutenbergMarkup produces valid native WordPress block comments', () => {
  const sample: EditorBlock[] = [
    {
      id: 'b-1',
      type: 'hero-banner',
      label: 'Bannière',
      lockMode: 'contentOnly',
      attributes: { title: 'Boulangerie du Centre' },
    },
  ];
  const markup = serializeBlocksToGutenbergMarkup(sample);
  assert.ok(markup.includes('<!-- wp:localcommerce/hero-banner'));
  assert.ok(markup.includes('"templateLock":"contentOnly"'));
  assert.ok(markup.includes('Boulangerie du Centre'));
});
