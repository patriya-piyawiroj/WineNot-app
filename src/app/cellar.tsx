import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Arrow, At, Canvas, Copy, C, fontSize, fonts, useReducedMotion, useStage } from '../components/Primitives';
import { WineDetail, WineDetailPopup } from '../components/WineDetail';
import { Studio } from '../components/Studio';
import { branches, cellarWines } from '../data/cellarWines';
import type { BranchId, CellarWine } from '../data/cellarWines';
import { bottleImages, grapeKeys, price, wines } from '../data/wines';
import { storeName } from '../data/store';
import { countryFlag } from '../data/flags';
import type { Wine } from '../data/wines';
import { messages } from '../i18n/messages';
import { useLocale } from '../state/Locale';
import { PageCurl, bookPaper } from '../components/book/PageCurl';
import type { PageCurlHandle } from '../components/book/PageCurl';
import {
  commitTurn,
  completionPoint,
  cornerPoint,
  flipVelocity,
  followFinger,
  gestureVelocity,
  grabCorner,
  pagePoint,
  stepSpring,
} from '../components/book/curl';
import type { Corner, Point } from '../components/book/curl';

type Column = 'name' | 'type' | 'grape' | 'maker' | 'year' | 'region' | 'country' | 'abv' | 'price';
type Filters = Record<Column, string | null>;
type ListStyle = 'table' | 'menu' | 'book';

const columns: { key: Column; label: string; flex?: number; width?: number; align?: 'right' }[] = [
  { key: 'name', label: 'Wine', flex: 1.35 },
  { key: 'type', label: 'Type', flex: 0.75 },
  { key: 'grape', label: 'Grape', flex: 1.45 },
  { key: 'maker', label: 'Maker', flex: 1.2 },
  { key: 'year', label: 'Year', width: 84 },
  { key: 'region', label: 'Region', flex: 1.15 },
  { key: 'country', label: 'Country', flex: 1.05 },
  { key: 'abv', label: 'ABV', width: 76 },
  { key: 'price', label: 'Price', width: 108, align: 'right' },
];
const TABLE_PAGE = 8;
const ROW_GAP = 8;

const menuOrder: Wine['type'][] = ['Sparkling', 'White', 'Rosé', 'Red'];
const menuFilters: Column[] = ['grape', 'maker', 'year', 'region', 'country', 'abv', 'price'];

const emptyFilters = (): Filters => ({
  name: null,
  type: null,
  grape: null,
  maker: null,
  year: null,
  region: null,
  country: null,
  abv: null,
  price: null,
});

const BOOK_COLUMNS = 2;
const BOOK_ROWS = 5;
const PER_PAGE = BOOK_COLUMNS * BOOK_ROWS;
type MenuPage = { type: Wine['type']; items: CellarWine[]; number: number };
type PageTurn = { direction: 'next' | 'prev'; from: number; to: number; corner: Corner };

type CurlMotion = {
  mode: 'drag' | 'spring';
  pos: Point;
  vel: Point;
  target: Point;
  commit: boolean;
  corner: Corner;
  direction: 'next' | 'prev';
  to: number;
  last: number;
};

function chunk<T>(items: T[], size: number) {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) rows.push(items.slice(index, index + size));
  return rows;
}

function bookPages(shown: CellarWine[]): MenuPage[] {
  const pages: MenuPage[] = [];
  for (const type of menuOrder) {
    const items = shown.filter((wine) => wine.type === type);
    for (let index = 0; index < items.length; index += PER_PAGE) {
      pages.push({
        type,
        items: items.slice(index, index + PER_PAGE),
        number: pages.length + 1,
      });
    }
  }
  return pages;
}

const cellStyle = (column: (typeof columns)[number]) =>
  column.width == null
    ? { flex: column.flex ?? 1, flexShrink: 1, minWidth: 0 }
    : { width: column.width, flexGrow: 0, flexShrink: 0 };

const columnLabel = (column: Column) =>
  columns.find((item) => item.key === column)?.label ?? column;

export default function Cellar() {
  return (
    <Canvas>
      <Studio />
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: '#0A0908D0' }]}
      />
      <WineList />
    </Canvas>
  );
}

function WineList() {
  const { language } = useLocale();
  const [filters, setFilters] = useState(emptyFilters);
  const [query, setQuery] = useState('');
  const [branchId, setBranchId] = useState<BranchId | 'all'>('asoke');
  const [branchesOpen, setBranchesOpen] = useState(false);
  const [tablePage, setTablePage] = useState(0);
  const [open, setOpen] = useState<Column | null>(null);
  const [listStyle, setListStyle] = useState<ListStyle>('table');
  const [detail, setDetail] = useState<Wine[]>([]);
  const [detailMotion, setDetailMotion] = useState<'forward' | 'back'>('forward');
  const typeName = messages[language].type;
  const stock = useMemo(
    () => cellarWines.filter((wine) => branchId === 'all' || wine.branch === branchId),
    [branchId],
  );
  const options = useMemo(() => {
    const unique = (values: string[]) => [...new Set(values)].map((id) => ({ id, label: id }));
    return {
      name: unique(stock.map((wine) => wine.name)),
      type: [...new Set(stock.map((wine) => wine.type))].map((id) => ({ id, label: typeName[id] })),
      grape: unique(stock.flatMap((wine) => grapeKeys(wine.grape))),
      maker: unique(stock.map((wine) => wine.maker)),
      year: unique(stock.map((wine) => String(wine.vintage))),
      region: unique(stock.map((wine) => wine.region)),
      country: unique(stock.map((wine) => wine.country)),
      abv: unique(stock.map((wine) => wine.abv)),
      price: [...new Set(stock.map((wine) => wine.price))].map((value) => ({
        id: String(value),
        label: price(value),
      })),
    };
  }, [stock, typeName]);
  const labelFor = (column: Column, id: string) =>
    options[column].find((option) => option.id === id)?.label ?? id;
  const needle = query.trim().toLowerCase();
  const shown = stock.filter((wine) => matches(wine, filters) && matchesQuery(wine, needle));
  const active = columns.filter((column) => filters[column.key]);
  const branchLabel = branchId === 'all' ? 'All branches' : branches.find((branch) => branch.id === branchId)!.name;
  const resultKey = `${branchId}|${needle}|${columns.map((column) => filters[column.key] ?? '').join(',')}`;
  const [seenResults, setSeenResults] = useState(resultKey);
  const pageCount = Math.max(1, Math.ceil(shown.length / TABLE_PAGE));
  if (seenResults !== resultKey) {
    setSeenResults(resultKey);
    if (tablePage !== 0) setTablePage(0);
  } else if (tablePage > pageCount - 1) {
    setTablePage(pageCount - 1);
  }
  const stage = useStage();
  const onPaper = listStyle === 'menu';
  const listTop = listStyle === 'table' ? (active.length > 0 ? 188 : 140) : active.length > 0 ? 156 : 100;
  const listBottom = listStyle === 'table' ? stage.height - 16 : 806;
  const ink = onPaper ? '#2A2118' : C.ivory;
  const mark = onPaper ? '#6E5338' : C.brass;
  const chooseBranch = (next: BranchId | 'all') => {
    setBranchId(next);
    setBranchesOpen(false);
    setOpen(null);
  };
  const setColumn = (column: Column, value: string | null) => {
    setFilters((current) => ({ ...current, [column]: value }));
    setOpen(null);
    setBranchesOpen(false);
  };
  const bar = (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.55 : 1,
            })}
          >
            <Arrow direction="left" size={22} color={mark} />
          </Pressable>
          <Pressable
            onPress={() => {
              setBranchesOpen((current) => !current);
              setOpen(null);
            }}
            accessibilityRole="button"
            accessibilityState={{ expanded: branchesOpen }}
            accessibilityLabel={`${storeName}, ${branchLabel}. Choose a branch`}
            style={({ pressed }) => ({ flexShrink: 1, opacity: pressed ? 0.7 : 1 })}
          >
            <Copy numberOfLines={1} style={[styles.brand, onPaper && { color: ink }]}>
              {storeName}
            </Copy>
            <View style={styles.placeLine}>
              <Copy numberOfLines={1} style={[styles.placeName, onPaper && { color: mark }]}>
                {branchLabel}
              </Copy>
              <View style={[styles.placeRule, onPaper && { backgroundColor: mark }]} />
            </View>
          </Pressable>
          <TypeSwitch
            paper={onPaper}
            value={listStyle}
            onChange={(next) => {
              setListStyle(next);
              setOpen(null);
            }}
          />
          <View style={{ flex: 1 }} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search"
            placeholderTextColor={onPaper ? '#8A6A45' : '#B0A494'}
            accessibilityLabel="Search the cellar"
            autoCorrect={false}
            clearButtonMode="while-editing"
            underlineColorAndroid="transparent"
            style={[styles.search, onPaper && styles.searchPaper]}
          />
        </View>
  );
  const filtersRow = active.length > 0 && (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        alignItems: 'center',
        gap: 8,
        paddingLeft: listStyle === 'table' ? 36 : 4,
        paddingRight: 16,
      }}
      style={onPaper ? { height: 44, marginTop: 12 } : { flex: 1 }}
    >
      {active.map((column) => (
        <FilterChip
          key={column.key}
          label={`${column.label}: ${labelFor(column.key, filters[column.key] as string)}  ×`}
          active
          paper={onPaper}
          onPress={() => setColumn(column.key, null)}
        />
      ))}
      <Pressable
        onPress={() => {
          setFilters(emptyFilters());
          setOpen(null);
        }}
        accessibilityRole="button"
        accessibilityLabel="Clear filters"
        style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1, justifyContent: 'center' })}
      >
        <Copy style={{ fontSize: fontSize.caption, color: mark }}>Clear</Copy>
      </Pressable>
    </ScrollView>
  );
  const showWine = (wine: Wine) => {
    setDetailMotion('forward');
    setDetail([wine]);
  };
  const openRelated = (wineId: string) => {
    const next = wines.find((item) => item.id === wineId);
    if (!next) return;
    setDetailMotion('forward');
    setDetail((current) => (current.at(-1)?.id === next.id ? current : [...current, next]));
  };
  const shownDetail = detail.at(-1) ?? null;
  const previousDetail = detail.length > 1 ? detail[detail.length - 2] : null;
  const menu = (
    <TwoColumnMenu
      shown={shown}
      filters={filters}
      language={language}
      typeName={typeName}
      onOpen={(column) => {
        setBranchesOpen(false);
        setOpen(column);
      }}
      onShow={showWine}
      showPlace={branchId === 'all'}
    />
  );
  return (
    <>
      {onPaper ? (
        <At x={0} y={0} w={1194} h={stage.height} pinX="stretch">
          <View style={styles.sheet}>
            <View style={styles.sheetRule}>
              {bar}
              {filtersRow}
              {menu}
            </View>
          </View>
        </At>
      ) : (
        <>
          <At x={36} y={22} w={1122} pinX="stretch">
            {bar}
          </At>
          {filtersRow && (
            <At x={36} y={100} w={1122} h={44} pinX="stretch">
              {filtersRow}
            </At>
          )}
          <At
            x={36}
            y={listTop}
            w={1122}
            h={listBottom - listTop}
            pinX="stretch"
            pinY={listStyle === 'table' ? 'top' : 'stretch'}
          >
            {listStyle === 'table' ? (
              <Table
                shown={shown}
                page={tablePage}
                pageCount={pageCount}
                onPage={setTablePage}
                filters={filters}
                open={open}
                typeName={typeName}
                onOpen={(column) => {
                  setBranchesOpen(false);
                  setOpen(open === column ? null : column);
                }}
                onShow={showWine}
                showPlace={branchId === 'all'}
              />
            ) : (
              <WineBook
                shown={shown}
                filters={filters}
                language={language}
                typeName={typeName}
                onOpen={(column) => {
                  setBranchesOpen(false);
                  setOpen(column);
                }}
                onShow={showWine}
                showPlace={branchId === 'all'}
              />
            )}
          </At>
        </>
      )}
      {branchesOpen && (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close branches"
            onPress={() => setBranchesOpen(false)}
            style={styles.branchDim}
          />
          <At x={36} y={100} w={1122} pinX="stretch" style={styles.branchLayer}>
            <BranchIndex selected={branchId} onSelect={chooseBranch} />
          </At>
        </>
      )}
      {open && (
        <FilterPopup
          column={open}
          value={filters[open]}
          options={options[open]}
          onSelect={(value) => setColumn(open, value)}
          onClose={() => setOpen(null)}
        />
      )}
      {shownDetail ? (
        <WineDetailPopup onClose={() => setDetail([])}>
          <WineDetail
            wine={shownDetail}
            motion={detailMotion}
            previousName={previousDetail?.name}
            onClose={() => setDetail([])}
            onBack={
              previousDetail
                ? () => {
                    setDetailMotion('back');
                    setDetail((current) => current.slice(0, -1));
                  }
                : undefined
            }
            onOpen={openRelated}
          />
        </WineDetailPopup>
      ) : null}
    </>
  );
}

function TypeSwitch({
  value,
  onChange,
  paper = false,
}: {
  value: ListStyle;
  onChange: (value: ListStyle) => void;
  paper?: boolean;
}) {
  const choices: { id: ListStyle; label: string }[] = [
    { id: 'table', label: 'UI Type 1' },
    { id: 'menu', label: 'UI Type 2' },
    { id: 'book', label: 'UI Type 3' },
  ];
  return (
    <View style={[styles.switch, paper && styles.switchPaper]}>
      {choices.map((choice) => {
        const active = value === choice.id;
        return (
          <Pressable
            key={choice.id}
            onPress={() => onChange(choice.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.switchSide,
              active && styles.switchActive,
              pressed && { opacity: 0.75 },
            ]}
          >
            <Copy
              style={{
                fontSize: fontSize.caption,
                color: active ? '#211B14' : paper ? '#5C4632' : '#E4D8C8',
                fontFamily: active ? fonts.medium : fonts.sans,
              }}
            >
              {choice.label}
            </Copy>
          </Pressable>
        );
      })}
    </View>
  );
}

function Table({
  shown,
  page,
  pageCount,
  onPage,
  filters,
  open,
  typeName,
  onOpen,
  onShow,
  showPlace,
}: {
  shown: CellarWine[];
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
  filters: Filters;
  open: Column | null;
  typeName: Record<Wine['type'], string>;
  onOpen: (column: Column) => void;
  onShow: (wine: Wine) => void;
  showPlace: boolean;
}) {
  const rows = shown.slice(page * TABLE_PAGE, page * TABLE_PAGE + TABLE_PAGE);
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.head}>
        <View style={styles.bottleGap} />
        {columns.map((column) => {
          const selected = filters[column.key] != null;
          const opened = open === column.key;
          return (
            <Pressable
              key={column.key}
              onPress={() => onOpen(column.key)}
              accessibilityRole="button"
              accessibilityState={{ expanded: opened, selected }}
              accessibilityLabel={`Filter by ${column.label}`}
              style={({ pressed }) => [
                cellStyle(column),
                styles.cell,
                {
                  opacity: pressed ? 0.55 : 1,
                  alignItems: column.align === 'right' ? 'flex-end' : 'flex-start',
                },
              ]}
            >
              <Copy
                numberOfLines={1}
                style={{
                  fontSize: fontSize.micro,
                  letterSpacing: 0.4,
                  color: selected || opened ? '#F2DFC0' : '#C0A27D',
                  textAlign: column.align,
                }}
              >
                {column.label} ▾
              </Copy>
            </Pressable>
          );
        })}
      </View>
      {rows.length === 0 ? (
        <View style={{ flex: 1, paddingTop: 36, paddingLeft: 36 }}>
          <Copy style={{ fontSize: fontSize.label, color: '#D3CBBF' }}>No wines match.</Copy>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {rows.map((wine) => (
            <WineRow
              key={`${wine.id}-${wine.branch}`}
              wine={wine}
              typeLabel={typeName[wine.type]}
              place={showPlace ? branchName(wine) : undefined}
              onShow={onShow}
            />
          ))}
        </View>
      )}
      <View style={styles.tablePager}>
        <Pressable
          onPress={() => onPage(page - 1)}
          disabled={page === 0 || shown.length === 0}
          accessibilityRole="button"
          accessibilityLabel="Previous page"
          accessibilityState={{ disabled: page === 0 || shown.length === 0 }}
          style={({ pressed }) => [
            styles.navButton,
            (page === 0 || shown.length === 0) && styles.pagerDisabled,
            pressed && { opacity: 0.5 },
          ]}
        >
          <Arrow direction="left" size={18} color={C.brass} />
        </Pressable>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pageJumps}
          style={{ flexGrow: 0 }}
        >
          {Array.from({ length: pageCount }, (_, index) => {
            const selected = index === page;
            return (
              <Pressable
                key={index}
                onPress={() => onPage(index)}
                disabled={shown.length === 0}
                accessibilityRole="button"
                accessibilityLabel={`Page ${index + 1}`}
                accessibilityState={{ selected, disabled: shown.length === 0 }}
                style={({ pressed }) => [
                  styles.pageJump,
                  selected && styles.pageJumpOn,
                  pressed && !selected && { opacity: 0.6 },
                ]}
              >
                <Copy
                  style={{
                    fontSize: fontSize.caption,
                    color: selected ? '#211B14' : '#E4D8C8',
                    fontFamily: selected ? fonts.medium : fonts.sans,
                  }}
                >
                  {index + 1}
                </Copy>
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable
          onPress={() => onPage(page + 1)}
          disabled={page >= pageCount - 1 || shown.length === 0}
          accessibilityRole="button"
          accessibilityLabel="Next page"
          accessibilityState={{ disabled: page >= pageCount - 1 || shown.length === 0 }}
          style={({ pressed }) => [
            styles.navButton,
            (page >= pageCount - 1 || shown.length === 0) && styles.pagerDisabled,
            pressed && { opacity: 0.5 },
          ]}
        >
          <Arrow direction="right" size={18} color={C.brass} />
        </Pressable>
      </View>
    </View>
  );
}

function TwoColumnMenu({
  shown,
  filters,
  language,
  typeName,
  onOpen,
  onShow,
  showPlace,
}: {
  shown: CellarWine[];
  filters: Filters;
  language: string;
  typeName: Record<Wine['type'], string>;
  onOpen: (column: Column) => void;
  onShow: (wine: Wine) => void;
  showPlace: boolean;
}) {
  const groups = menuOrder
    .map((type) => ({ type, items: shown.filter((wine) => wine.type === type) }))
    .filter((group) => group.items.length > 0);
  return (
    <View style={{ flex: 1, marginTop: 10 }}>
        <Copy style={styles.paperKicker}>Wine list</Copy>
        <View style={styles.paperIndex}>
          <MenuFilter label="Type" active={filters.type != null} onPress={() => onOpen('type')} />
          {menuFilters.map((column) => (
            <MenuFilter
              key={column}
              label={columnLabel(column)}
              active={filters[column] != null}
              onPress={() => onOpen(column)}
            />
          ))}
        </View>
        <ScrollView showsVerticalScrollIndicator indicatorStyle="black" style={{ flex: 1 }}>
          {groups.length === 0 ? (
            <Copy style={[styles.paperEmpty, { marginTop: 28 }]}>No wines match.</Copy>
          ) : (
            chunk(groups, 2).map((row) => (
              <View key={row.map((group) => group.type).join('-')} style={styles.menuColumns}>
                {row.map((group) => (
                  <View key={group.type} style={styles.menuColumn}>
                    <Pressable
                      onPress={() => onOpen('type')}
                      accessibilityRole="button"
                      accessibilityLabel="Filter by type"
                      style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1, marginBottom: 8 })}
                    >
                      <Copy style={styles.section}>
                        {language === 'en'
                          ? typeName[group.type].toUpperCase()
                          : typeName[group.type]}
                      </Copy>
                      <View style={styles.sectionRule} />
                    </Pressable>
                    {group.items.map((wine, index) => (
                      <MenuEntry
                        key={`${wine.id}-${wine.branch}`}
                        wine={wine}
                        rule={index > 0}
                        onShow={onShow}
                        place={showPlace ? branchName(wine) : undefined}
                      />
                    ))}
                  </View>
                ))}
                {row.length === 1 && <View style={styles.menuColumn} />}
              </View>
            ))
          )}
        </ScrollView>
    </View>
  );
}

function WineBook({
  shown,
  filters,
  language,
  typeName,
  onOpen,
  onShow,
  showPlace,
}: {
  shown: CellarWine[];
  filters: Filters;
  language: string;
  typeName: Record<Wine['type'], string>;
  onOpen: (column: Column) => void;
  onShow: (wine: Wine) => void;
  showPlace: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const { scale } = useStage();
  const pages = bookPages(shown);
  const signature = pages
    .map((page) => `${page.type}:${page.items.map((wine) => `${wine.id}@${wine.branch}`).join(',')}`)
    .join('|');
  const spreadCount = Math.max(1, Math.ceil(pages.length / 2));
  const [spread, setSpread] = useState(0);
  const [leaf, setLeaf] = useState<PageTurn | null>(null);
  const [seen, setSeen] = useState(signature);
  const [spreadWidth, setSpreadWidth] = useState(0);
  const [spreadHeight, setSpreadHeight] = useState(0);
  const geometry = `${spreadWidth}:${spreadHeight}:${scale}:${reducedMotion}`;
  const [seenGeometry, setSeenGeometry] = useState(geometry);
  const curlRef = useRef<PageCurlHandle>(null);
  const spreadRef = useRef<ComponentRef<typeof View>>(null);
  const pageJumpRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const frame = useRef({ x: 0, y: 0 });
  const motion = useRef<CurlMotion | null>(null);
  const frameId = useRef(0);
  const kick = useRef(() => {});
  const gestureState = useRef({
    spread: 0,
    spreadCount: 1,
    pageWidth: 0,
    pageHeight: 0,
    scale: 1,
    turning: false,
    reduced: false,
  });
  const [panHandlers, setPanHandlers] = useState<ReturnType<typeof PanResponder.create>['panHandlers'] | null>(null);
  const placeFinger = (corner: Corner, dx: number, dy: number) => {
    const state = gestureState.current;
    const origin = cornerPoint(corner, state.pageWidth, state.pageHeight);
    return followFinger(corner, state.pageWidth, state.pageHeight, {
      x: origin.x + dx / state.scale,
      y: origin.y + dy / state.scale,
    });
  };
  useEffect(() => {
    const run = () => {
      cancelAnimationFrame(frameId.current);
      frameId.current = requestAnimationFrame(loop);
    };
    const loop = (now: number) => {
      const current = motion.current;
      if (!current || current.mode === 'drag') return;
      const elapsed = current.last ? Math.min(0.034, (now - current.last) / 1000) : 0.016;
      current.last = now;
      if (current.mode === 'spring') {
        const step = stepSpring(current.pos, current.vel, current.target, elapsed);
        current.pos = step.pos;
        current.vel = step.vel;
        curlRef.current?.setFinger(current.pos);
        if (step.done) {
          if (current.commit) setSpread(current.to);
          motion.current = null;
          setLeaf(null);
          return;
        }
      }
      frameId.current = requestAnimationFrame(loop);
    };
    kick.current = run;
    let grabbed: ReturnType<typeof grabCorner> = null;
    const responder = PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, gesture) => {
        const state = gestureState.current;
        if (state.reduced || state.turning || state.pageWidth <= 0 || state.pageHeight <= 0) return false;
        if (Math.hypot(gesture.dx, gesture.dy) < 10) return false;
        // x0/y0 are not populated until the responder is granted. Recover the
        // touch origin from the movement so capture works before that grant.
        const point = pagePoint(
          { x: gesture.moveX - gesture.dx, y: gesture.moveY - gesture.dy },
          frame.current,
          state.scale,
        );
        grabbed = grabCorner(
          point.x,
          point.y,
          state.pageWidth,
          state.pageHeight,
        );
        if (!grabbed) return false;
        if (grabbed.direction === 'next' && state.spread >= state.spreadCount - 1) return false;
        if (grabbed.direction === 'prev' && state.spread <= 0) return false;
        return true;
      },
      onPanResponderGrant: (_, gesture) => {
        const state = gestureState.current;
        if (!grabbed) return;
        state.turning = true;
        const pos = placeFinger(grabbed.corner, gesture.dx, gesture.dy);
        motion.current = {
          mode: 'drag',
          pos,
          vel: gestureVelocity(gesture.vx, gesture.vy, state.scale),
          target: pos,
          commit: false,
          corner: grabbed.corner,
          direction: grabbed.direction,
          to: grabbed.direction === 'next' ? state.spread + 1 : state.spread - 1,
          last: 0,
        };
        setLeaf({
          direction: grabbed.direction,
          from: state.spread,
          to: motion.current.to,
          corner: grabbed.corner,
        });
      },
      onPanResponderMove: (_, gesture) => {
        const current = motion.current;
        if (!current || current.mode !== 'drag') return;
        current.pos = placeFinger(current.corner, gesture.dx, gesture.dy);
        current.vel = gestureVelocity(gesture.vx, gesture.vy, gestureState.current.scale);
        curlRef.current?.setFinger(current.pos);
      },
      onPanResponderRelease: (_, gesture) => {
        const current = motion.current;
        const state = gestureState.current;
        if (!current || current.mode !== 'drag') return;
        current.pos = placeFinger(current.corner, gesture.dx, gesture.dy);
        current.vel = gestureVelocity(gesture.vx, gesture.vy, state.scale);
        current.commit = commitTurn(current.corner, current.pos, current.vel, state.pageWidth);
        current.target = current.commit
          ? completionPoint(current.corner, state.pageWidth, state.pageHeight)
          : cornerPoint(current.corner, state.pageWidth, state.pageHeight);
        current.mode = 'spring';
        current.last = 0;
        kick.current();
      },
      onPanResponderTerminate: () => {
        const current = motion.current;
        const state = gestureState.current;
        if (!current || current.mode !== 'drag') return;
        current.commit = false;
        current.target = cornerPoint(current.corner, state.pageWidth, state.pageHeight);
        current.mode = 'spring';
        current.last = 0;
        kick.current();
      },
      onPanResponderTerminationRequest: () => false,
    });
    setPanHandlers(responder.panHandlers);
    return () => cancelAnimationFrame(frameId.current);
  }, []);
  if (seen !== signature) {
    setSeen(signature);
    if (spread !== 0) setSpread(0);
    if (leaf) setLeaf(null);
  } else if (spread > spreadCount - 1) {
    setSpread(spreadCount - 1);
  }
  if (seenGeometry !== geometry) {
    setSeenGeometry(geometry);
    if (leaf) setLeaf(null);
  }
  const pageWidth = spreadWidth / 2;
  const pageHeight = spreadHeight;
  const flipTo = (to: number) => {
    if (leaf || pages.length === 0 || to === spread || to < 0 || to > spreadCount - 1) return;
    if (reducedMotion || pageWidth <= 0 || pageHeight <= 0) {
      setSpread(to);
      return;
    }
    const direction = to > spread ? 'next' : 'prev';
    const corner: Corner = direction === 'next' ? 'bottom-right' : 'bottom-left';
    gestureState.current.turning = true;
    motion.current = {
      mode: 'spring',
      pos: cornerPoint(corner, pageWidth, pageHeight),
      vel: flipVelocity(corner, pageWidth, pageHeight),
      target: completionPoint(corner, pageWidth, pageHeight),
      commit: true,
      corner,
      direction,
      to,
      last: 0,
    };
    setLeaf({ direction, from: spread, to, corner });
  };
  useLayoutEffect(() => {
    const current = motion.current;
    if (!leaf || !current) return;
    curlRef.current?.setFinger(current.pos);
    if (current.mode === 'spring') kick.current();
  }, [leaf]);
  useEffect(() => {
    gestureState.current.spread = spread;
    gestureState.current.spreadCount = spreadCount;
    gestureState.current.pageWidth = pageWidth;
    gestureState.current.pageHeight = pageHeight;
    gestureState.current.scale = scale;
    gestureState.current.turning = leaf != null;
    gestureState.current.reduced = reducedMotion;
  }, [leaf, pageHeight, pageWidth, reducedMotion, scale, spread, spreadCount]);
  useLayoutEffect(() => {
    cancelAnimationFrame(frameId.current);
    motion.current = null;
    spreadRef.current?.measureInWindow((x, y) => {
      frame.current = { x, y };
    });
  }, [signature, geometry]);
  const restingIndex = leaf ? leaf.from : spread;
  const resting = pagesOf(pages, restingIndex);
  const destination = leaf ? pagesOf(pages, leaf.to) : null;
  const underLeft =
    leaf?.direction === 'prev' ? destination?.left ?? null : resting.left;
  const underRight =
    leaf?.direction === 'next' ? destination?.right ?? null : resting.right;
  const curlFrom = leaf ? pagesOf(pages, leaf.from) : null;
  const closing = leaf?.direction === 'next' ? curlFrom?.right ?? null : curlFrom?.left ?? null;
  const reverse = leaf?.direction === 'next' ? destination?.left ?? null : destination?.right ?? null;
  const openSpread = leaf ? leaf.from : spread;
  useEffect(() => {
    pageJumpRef.current?.scrollTo({ x: Math.max(0, openSpread * 2 * 40 - 120), animated: true });
  }, [openSpread]);
  const bookmarks = menuOrder.flatMap((type) => {
    const page = pages.findIndex((item) => item.type === type);
    return page < 0 ? [] : [{ type, page }];
  });
  const face = (page: MenuPage | null, side: 'left' | 'right', message?: string, frozen = false) => (
    <PageFace
      page={page}
      side={side}
      message={message}
      frozen={frozen}
      language={language}
      typeName={typeName}
      onOpen={onOpen}
      onShow={onShow}
      showPlace={showPlace}
    />
  );
  const atEnd = spread >= spreadCount - 1 || pages.length === 0;
  const atStart = spread === 0 || pages.length === 0;
  return (
    <View style={styles.book}>
      <View style={styles.bookFilters}>
        <MenuFilter ink label="Type" active={filters.type != null} onPress={() => onOpen('type')} />
        {menuFilters.map((column) => (
          <MenuFilter
            key={column}
            ink
            label={columnLabel(column)}
            active={filters[column] != null}
            onPress={() => onOpen(column)}
          />
        ))}
      </View>
      <View style={styles.bookRow}>
        <View
          ref={spreadRef}
          style={styles.spread}
          onLayout={(event) => {
            const nextWidth = Math.round(event.nativeEvent.layout.width);
            const nextHeight = Math.round(event.nativeEvent.layout.height);
            if (nextWidth > 0 && nextWidth !== spreadWidth) setSpreadWidth(nextWidth);
            if (nextHeight > 0 && nextHeight !== spreadHeight) setSpreadHeight(nextHeight);
            const node = spreadRef.current as {
              measureInWindow?: (callback: (x: number, y: number) => void) => void;
            } | null;
            node?.measureInWindow?.((x, y) => {
              frame.current = { x, y };
            });
          }}
          {...(panHandlers ?? {})}
        >
          <View style={styles.faceSlot} pointerEvents={leaf ? 'none' : 'auto'}>
            {face(underLeft, 'left', pages.length === 0 ? 'No wines match.' : undefined)}
          </View>
          <View style={styles.faceSlot} pointerEvents={leaf ? 'none' : 'auto'}>
            {face(underRight, 'right')}
          </View>
          {leaf && pageWidth > 0 && pageHeight > 0 && (
            <View pointerEvents="none" style={styles.curlSlot}>
              <PageCurl
                ref={curlRef}
                originX={leaf.direction === 'next' ? pageWidth : 0}
                width={pageWidth}
                height={pageHeight}
                corner={leaf.corner}
                renderFront={() =>
                  face(closing, leaf.direction === 'next' ? 'right' : 'left', undefined, true)
                }
                renderBack={() =>
                  face(reverse, leaf.direction === 'next' ? 'left' : 'right', undefined, true)
                }
              />
            </View>
          )}
        </View>
        <View style={styles.marks}>
          {bookmarks.map((mark) => {
            const active = Math.floor(mark.page / 2) === (leaf?.to ?? spread);
            return (
              <Pressable
                key={mark.type}
                onPress={() => flipTo(Math.floor(mark.page / 2))}
                accessibilityRole="button"
                accessibilityLabel={`Open ${typeName[mark.type]}`}
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [styles.mark, pressed && { opacity: 0.55 }]}
              >
                <View style={[styles.markRule, active && styles.markRuleOn]} />
                <Copy
                  numberOfLines={1}
                  style={[styles.markLabel, active && styles.markLabelOn]}
                >
                  {typeName[mark.type]}
                </Copy>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={styles.bookNav}>
        <Pressable
          onPress={() => flipTo(spread - 1)}
          disabled={atStart || leaf != null}
          accessibilityRole="button"
          accessibilityLabel="Previous page"
          accessibilityState={{ disabled: atStart || leaf != null }}
          style={({ pressed }) => [
            styles.navButton,
            (atStart || leaf != null) && styles.navDisabled,
            pressed && { opacity: 0.5 },
          ]}
        >
          <Arrow direction="left" size={16} color={C.brass} />
        </Pressable>
        <ScrollView
          ref={pageJumpRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bookJumps}
          contentContainerStyle={styles.pageJumps}
        >
          {pages.map((page, index) => {
            const selected = Math.floor(index / 2) === openSpread;
            return (
              <Pressable
                key={page.number}
                onPress={() => flipTo(Math.floor(index / 2))}
                disabled={leaf != null}
                accessibilityRole="button"
                accessibilityLabel={`Page ${page.number} of ${pages.length}`}
                accessibilityState={{ selected, disabled: leaf != null }}
                style={({ pressed }) => [
                  styles.pageJump,
                  selected && styles.pageJumpOn,
                  pressed && !selected && { opacity: 0.6 },
                ]}
              >
                <Copy
                  style={{
                    fontSize: fontSize.caption,
                    color: selected ? '#211B14' : '#E4D8C8',
                    fontFamily: selected ? fonts.medium : fonts.sans,
                  }}
                >
                  {page.number}
                </Copy>
              </Pressable>
            );
          })}
        </ScrollView>
        <Copy style={styles.navLabel}>{pages.length} {pages.length === 1 ? 'page' : 'pages'}</Copy>
        <Pressable
          onPress={() => flipTo(spread + 1)}
          disabled={atEnd || leaf != null}
          accessibilityRole="button"
          accessibilityLabel="Next page"
          accessibilityState={{ disabled: atEnd || leaf != null }}
          style={({ pressed }) => [
            styles.navButton,
            (atEnd || leaf != null) && styles.navDisabled,
            pressed && { opacity: 0.5 },
          ]}
        >
          <Arrow direction="right" size={16} color={C.brass} />
        </Pressable>
      </View>
    </View>
  );
}

function pagesOf(pages: MenuPage[], index: number) {
  return { left: pages[index * 2] ?? null, right: pages[index * 2 + 1] ?? null };
}

function PageFace({
  page,
  side,
  message,
  language,
  typeName,
  onOpen,
  onShow,
  showPlace,
}: {
  page: MenuPage | null;
  side: 'left' | 'right';
  message?: string;
  frozen?: boolean;
  language: string;
  typeName: Record<Wine['type'], string>;
  onOpen: (column: Column) => void;
  onShow: (wine: Wine) => void;
  showPlace: boolean;
}) {
  const heading = page
    ? language === 'en'
      ? typeName[page.type].toUpperCase()
      : typeName[page.type]
    : '';
  return (
    <View style={styles.page}>
      {page ? (
        <>
          <Pressable
            onPress={() => onOpen('type')}
            accessibilityRole="button"
            accessibilityLabel="Filter by type"
            style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1, marginBottom: 10 })}
          >
            <Copy style={styles.bookSection}>{heading}</Copy>
            <View style={styles.bookSectionRule} />
          </Pressable>
          <View style={styles.pageBody}>
            {chunk(page.items, BOOK_COLUMNS).map((row, rowIndex) => (
              <View key={row.map((wine) => `${wine.id}-${wine.branch}`).join('|')} style={styles.bookWineRow}>
                {row.map((wine) => (
                  <View key={`${wine.id}-${wine.branch}`} style={styles.bookWineCell}>
                    <MenuEntry
                      wine={wine}
                      rule={rowIndex > 0}
                      variant="book"
                      onShow={onShow}
                      place={showPlace ? branchName(wine) : undefined}
                    />
                  </View>
                ))}
                {row.length === 1 ? <View style={styles.bookWineCell} /> : null}
              </View>
            ))}
          </View>
          <Copy style={[styles.folio, side === 'right' && styles.folioRight]}>
            {String(page.number).padStart(2, '0')}
          </Copy>
        </>
      ) : (
        <View style={styles.blankPage}>
          {message ? <Copy style={styles.bookEmpty}>{message}</Copy> : null}
        </View>
      )}
    </View>
  );
}

function MenuFilter({
  label,
  active,
  onPress,
  ink = false,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  ink?: boolean;
}) {
  const color = active ? (ink ? '#F4EDE4' : '#8A5A28') : ink ? '#C6B7A4' : '#6E5338';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`Filter by ${label}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.55 : 1 })}
    >
      <Copy style={{ fontSize: 18, color, fontFamily: active ? fonts.medium : fonts.sans }}>
        {label} ▾
      </Copy>
    </Pressable>
  );
}

function branchName(wine: CellarWine) {
  return branches.find((branch) => branch.id === wine.branch)?.name ?? '';
}

function BranchIndex({
  selected,
  onSelect,
}: {
  selected: BranchId | 'all';
  onSelect: (branch: BranchId | 'all') => void;
}) {
  return (
    <View style={styles.branchPanel}>
      <BranchChoice
        label="All branches"
        selected={selected === 'all'}
        wide
        onPress={() => onSelect('all')}
      />
      <View style={styles.branchRule} />
      <View style={styles.branchGrid}>
        {branches.map((branch) => (
          <BranchChoice
            key={branch.id}
            label={branch.name}
            selected={selected === branch.id}
            onPress={() => onSelect(branch.id)}
          />
        ))}
      </View>
    </View>
  );
}

function BranchChoice({
  label,
  selected,
  wide = false,
  onPress,
}: {
  label: string;
  selected: boolean;
  wide?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        wide ? styles.branchAll : styles.branchCell,
        selected && styles.branchSelected,
        pressed && !selected && { backgroundColor: '#D9D0BD14' },
      ]}
    >
      <Copy
        numberOfLines={1}
        style={{
          fontSize: fontSize.label,
          color: selected ? '#211B14' : '#E7DED4',
          fontFamily: selected ? fonts.medium : fonts.sans,
        }}
      >
        {label}
      </Copy>
    </Pressable>
  );
}

function MenuEntry({
  wine,
  rule,
  onShow,
  place,
  variant = 'menu',
}: {
  wine: Wine;
  rule: boolean;
  onShow: (wine: Wine) => void;
  place?: string;
  variant?: 'menu' | 'book';
}) {
  const book = variant === 'book';
  return (
    <Pressable
      onPress={() => onShow(wine)}
      accessibilityRole="button"
      accessibilityLabel={`Show ${wine.name}`}
      style={({ pressed }) => ({
        paddingTop: rule ? (book ? 0 : 8) : 0,
        marginTop: rule ? (book ? 8 : 8) : 0,
        borderTopWidth: rule ? StyleSheet.hairlineWidth : 0,
        borderTopColor: book ? '#E7E2DA' : '#E4D3BC',
        opacity: pressed ? 0.55 : 1,
      })}
    >
      <View style={styles.leader}>
        <View style={{ flexShrink: 1 }}>
          <Copy numberOfLines={1} style={[styles.menuName, book && styles.bookName]}>
            {wine.name}
          </Copy>
          {place ? (
            <Copy numberOfLines={1} style={[styles.menuPlace, book && styles.bookText]}>
              {place}
            </Copy>
          ) : null}
        </View>
        {book ? <View style={{ flex: 1 }} /> : <View style={styles.dots} />}
        <Copy style={[styles.menuPrice, book && styles.bookPrice]}>{price(wine.price)}</Copy>
      </View>
      {book ? (
        <>
          <Copy numberOfLines={1} style={styles.bookMetaLine}>
            {wine.vintage} · {wine.maker} · {wine.grape}
          </Copy>
          <Copy numberOfLines={1} style={styles.bookMetaLine}>
            {wine.region}, {countryFlag(wine.country)} {wine.country} · {wine.abv}
          </Copy>
          <Copy numberOfLines={1} style={styles.bookNote}>
            {wine.description}
          </Copy>
        </>
      ) : (
        <>
          <View style={styles.menuMeta}>
            <Copy style={styles.detail}>{wine.vintage}</Copy>
            <Copy style={styles.dot}>·</Copy>
            <Copy style={styles.detail}>{wine.maker}</Copy>
            <Copy style={styles.dot}>·</Copy>
            <Copy style={styles.detail}>{wine.grape}</Copy>
          </View>
          <View style={styles.menuMeta}>
            <Copy style={styles.detail}>{wine.region}</Copy>
            <Copy style={styles.dot}>,</Copy>
            <Text accessibilityLabel={wine.country} style={{ fontSize: 16, lineHeight: 22 }}>
              {countryFlag(wine.country)}
            </Text>
            <Copy style={styles.detail}>{wine.country}</Copy>
            <Copy style={styles.dot}>·</Copy>
            <Copy style={styles.detail}>{wine.abv}</Copy>
          </View>
          <Copy style={styles.menuNote}>{wine.description}</Copy>
        </>
      )}
    </Pressable>
  );
}

function FilterPopup({
  column,
  value,
  options,
  onSelect,
  onClose,
}: {
  column: Column;
  value: string | null;
  options: { id: string; label: string }[];
  onSelect: (value: string | null) => void;
  onClose: () => void;
}) {
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 30 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close filter"
        onPress={onClose}
        style={[StyleSheet.absoluteFill, { backgroundColor: '#080706C0' }]}
      />
      <View pointerEvents="box-none" style={styles.popupFrame}>
        <View style={styles.popup}>
          <Copy accessibilityRole="header" style={styles.popupTitle}>
            Filter by {columnLabel(column)}
          </Copy>
          <ScrollView
            style={{ maxHeight: 360 }}
            contentContainerStyle={styles.popupChips}
            showsVerticalScrollIndicator
            indicatorStyle="white"
          >
            <FilterChip label="All" active={value == null} onPress={() => onSelect(null)} />
            {options.map((option) => (
              <FilterChip
                key={option.id}
                label={option.label}
                active={value === option.id}
                onPress={() => onSelect(value === option.id ? null : option.id)}
              />
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

function matchesQuery(wine: Wine, needle: string) {
  if (!needle) return true;
  const haystack = [
    wine.name,
    wine.grape,
    wine.maker,
    wine.region,
    wine.country,
    wine.type,
    wine.abv,
    String(wine.vintage),
    price(wine.price),
  ].join(' ');
  return haystack.toLowerCase().includes(needle);
}

function matches(wine: Wine, filters: Filters) {
  if (filters.name && wine.name !== filters.name) return false;
  if (filters.type && wine.type !== filters.type) return false;
  if (filters.grape && !grapeKeys(wine.grape).includes(filters.grape)) return false;
  if (filters.maker && wine.maker !== filters.maker) return false;
  if (filters.year && String(wine.vintage) !== filters.year) return false;
  if (filters.region && wine.region !== filters.region) return false;
  if (filters.country && wine.country !== filters.country) return false;
  if (filters.abv && wine.abv !== filters.abv) return false;
  if (filters.price && String(wine.price) !== filters.price) return false;
  return true;
}

function FilterChip({
  label,
  active,
  onPress,
  paper = false,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  paper?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => ({
        minHeight: 40,
        paddingHorizontal: 14,
        borderRadius: 20,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: active ? (paper ? '#8A6A45' : '#F2DFC0') : paper ? '#C6A67980' : '#EADCC429',
        backgroundColor: active ? '#E2CCAA' : pressed ? '#D9D0BD14' : paper ? '#EFE4D4' : '#D9D0BD09',
      })}
    >
      <Copy
        style={{
          fontSize: fontSize.caption,
          color: active ? '#211B14' : paper ? '#5C4632' : '#E4D8C8',
          fontFamily: active ? fonts.medium : fonts.sans,
        }}
      >
        {label}
      </Copy>
    </Pressable>
  );
}

function WineRow({
  wine,
  typeLabel,
  place,
  onShow,
}: {
  wine: Wine;
  typeLabel: string;
  place?: string;
  onShow: (wine: Wine) => void;
}) {
  const values: Record<Column, string> = {
    name: wine.name,
    type: typeLabel,
    grape: wine.grape,
    maker: wine.maker,
    year: String(wine.vintage),
    region: wine.region,
    country: wine.country,
    abv: wine.abv,
    price: price(wine.price),
  };
  return (
    <Pressable
      onPress={() => onShow(wine)}
      accessibilityRole="button"
      accessibilityLabel={`Show ${wine.name}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: ROW_GAP,
        minHeight: 36,
        paddingVertical: 3,
        borderTopWidth: 1,
        borderTopColor: '#C6A67929',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Image
        source={bottleImages[wine.image ?? wine.id]}
        resizeMode="contain"
        style={styles.bottleSlot}
      />
      {columns.map((column) =>
        column.key === 'name' ? (
          <View key={column.key} style={[cellStyle(column), styles.cell]}>
            <Copy numberOfLines={1} style={{ fontSize: fontSize.caption, color: C.ivory }}>
              {wine.name}
            </Copy>
            {place ? (
              <Copy numberOfLines={1} style={styles.rowPlace}>
                {place}
              </Copy>
            ) : null}
          </View>
        ) : (
          <Copy
            key={column.key}
            numberOfLines={1}
            style={[
              cellStyle(column),
              styles.cell,
              {
                fontSize: fontSize.caption,
                color: column.key === 'price' ? '#D3C0A7' : '#E4D8C8',
                textAlign: column.align,
              },
            ]}
          >
            {column.key === 'country'
              ? `${countryFlag(wine.country)} ${values.country}`
              : values[column.key]}
          </Copy>
        ),
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switch: {
    flexDirection: 'row',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E4D6BE55',
    padding: 4,
    gap: 4,
  },
  switchPaper: { borderColor: '#C6A67999' },
  switchSide: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchActive: { backgroundColor: '#E2CCAA' },
  brand: {
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.6,
    color: C.ivory,
  },
  placeLine: { alignSelf: 'flex-start', marginTop: 1 },
  placeName: { fontSize: fontSize.micro, color: C.brass },
  placeRule: { height: 1, marginTop: 2, backgroundColor: C.brass },
  branchDim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 100,
    bottom: 0,
    backgroundColor: '#080706B0',
    zIndex: 24,
  },
  branchLayer: { zIndex: 25 },
  branchPanel: {
    backgroundColor: '#17130F',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E4D6BE44',
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 20,
  },
  branchAll: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    justifyContent: 'center',
  },
  branchRule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E4D6BE40',
    marginTop: 12,
    marginBottom: 14,
  },
  branchGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  branchCell: {
    width: '31%',
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 16,
    justifyContent: 'center',
  },
  branchSelected: { backgroundColor: '#E2CCAA' },
  menuPlace: { marginTop: 1, fontSize: 16, color: '#8A6A45' },
  rowPlace: { fontSize: 16, color: '#C0A27D' },
  search: {
    width: 248,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E4D6BE55',
    paddingHorizontal: 18,
    color: '#F4EDE6',
    backgroundColor: '#D9D0BD09',
    fontFamily: fonts.sans,
    fontSize: fontSize.caption,
  },
  searchPaper: {
    borderColor: '#C6A67999',
    color: '#2A2118',
    backgroundColor: '#EFE4D4',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ROW_GAP,
    paddingBottom: 10,
  },
  bottleGap: { width: 22 },
  bottleSlot: { width: 22, height: 32 },
  cell: { overflow: 'hidden' },
  tablePager: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    paddingTop: 8,
  },
  pageJumps: { alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  pageJump: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageJumpOn: { backgroundColor: '#E2CCAA' },
  pagerDisabled: { opacity: 0.28 },
  sheet: {
    flex: 1,
    backgroundColor: '#F4EADF',
    padding: 14,
  },
  sheetRule: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#C6A67999',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 10,
  },
  menuColumns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 28,
    marginBottom: 16,
  },
  menuColumn: { flex: 1, minWidth: 0 },
  book: { flex: 1 },
  bookFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    paddingBottom: 12,
  },
  bookRow: { flex: 1, flexDirection: 'row', minHeight: 0, gap: 18 },
  spread: {
    flex: 1,
    flexDirection: 'row',
    minWidth: 0,
    backgroundColor: bookPaper,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.28,
    shadowRadius: 28,
    elevation: 8,
  },
  faceSlot: { flex: 1, minWidth: 0 },
  curlSlot: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 4,
    overflow: 'hidden',
  },
  page: {
    flex: 1,
    backgroundColor: bookPaper,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  pageBody: { flex: 1 },
  bookWineRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  bookWineCell: { flex: 1, minWidth: 0 },
  folio: { fontSize: 14, color: '#B7AFA6', marginTop: 6, userSelect: 'none' },
  folioRight: { textAlign: 'right' },
  blankPage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  marks: { width: 108, paddingTop: 8, gap: 2 },
  mark: { flexDirection: 'row', alignItems: 'center', minHeight: 42, gap: 8 },
  markRule: { width: 14, height: 1, backgroundColor: '#6E6256' },
  markRuleOn: { backgroundColor: C.brass },
  markLabel: { flex: 1, fontSize: 17, color: '#B7A898' },
  markLabelOn: { color: '#F4EDE4', fontFamily: fonts.medium },
  bookNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingTop: 6,
  },
  bookJumps: { flex: 1, minWidth: 0, maxHeight: 48 },
  navButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDisabled: { opacity: 0.28 },
  navLabel: { minWidth: 84, textAlign: 'right', fontSize: 16, color: C.brass },
  bookSection: { fontSize: 16, letterSpacing: 1.6, color: '#9A8F84', userSelect: 'none' },
  bookSectionRule: {
    marginTop: 6,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E4E0D8',
  },
  bookText: { userSelect: 'none' },
  bookEmpty: { textAlign: 'center', fontSize: fontSize.label, color: '#8A8178', userSelect: 'none' },
  bookName: { fontFamily: fonts.medium, fontSize: 20, color: '#211C17', userSelect: 'none' },
  bookPrice: { fontSize: 17, color: '#3A342C', userSelect: 'none' },
  bookMetaLine: { marginTop: 1, fontSize: 16, lineHeight: 22, color: '#5C4632', userSelect: 'none' },
  bookNote: { marginTop: 1, fontSize: 16, lineHeight: 22, color: '#8A8178', userSelect: 'none' },
  paperKicker: {
    textAlign: 'center',
    fontSize: fontSize.micro,
    letterSpacing: 4,
    color: '#8A6A45',
  },
  paperIndex: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 10,
  },
  paperEmpty: {
    textAlign: 'center',
    fontSize: fontSize.label,
    color: '#6E5338',
  },
  section: {
    fontSize: 20,
    letterSpacing: 2,
    color: '#6E5338',
  },
  sectionRule: {
    marginTop: 4,
    height: 1,
    backgroundColor: '#C6A679',
  },
  leader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  menuName: {
    fontSize: 24,
    letterSpacing: 0.2,
    color: '#2A2118',
  },
  dots: {
    flex: 1,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderStyle: 'dotted',
    borderColor: '#A48462',
  },
  menuPrice: {
    fontSize: 20,
    color: '#6E5338',
  },
  menuMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dot: { fontSize: 17, color: '#8A6A45' },
  detail: { fontSize: 17, color: '#5C4632' },
  menuNote: {
    marginTop: 3,
    fontSize: 17,
    lineHeight: 24,
    color: '#6B5844',
  },
  popupFrame: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popup: {
    width: 640,
    maxHeight: 520,
    backgroundColor: '#17130F',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E4D6BE44',
    paddingHorizontal: 28,
    paddingTop: 26,
    paddingBottom: 22,
  },
  popupTitle: {
    fontSize: fontSize.title,
    letterSpacing: -0.6,
    marginBottom: 18,
  },
  popupChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 8,
  },
});
