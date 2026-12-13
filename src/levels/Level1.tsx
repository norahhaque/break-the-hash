import { Reorder } from "framer-motion";
import { useRef, useState } from "react";
import HashMachine from "../components/HashMachine";
import LevelShell, {
  ChallengeCard,
  Story,
  type LevelProps,
} from "../components/LevelShell";
import { AnswerForm, CountUp, Done, celebrate } from "../components/ui";
import { clean, letters, sumHash } from "../lib/hashes";
import { SKINS } from "../lib/levels";
import { emptyLetters, sameWord } from "./common";

const GIVEN = "SILENT";
const TARGET = sumHash(GIVEN); // 79

interface Tile {
  id: number;
  ch: string;
}

export default function Level1({ onComplete }: LevelProps) {
  const [tiles, setTiles] = useState<Tile[]>(
    [...GIVEN].map((ch, id) => ({ id, ch })),
  );
  const [preset, setPreset] = useState<string[] | undefined>();
  const [solved, setSolved] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);
  const refs = useRef<Record<number, HTMLLIElement | null>>({});

  const word = tiles.map((t) => t.ch).join("");
  const sum = sumHash(word);

  const move = (idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= tiles.length) return;
    const next = [...tiles];
    [next[idx], next[j]] = [next[j], next[idx]];
    setTiles(next);
    const id = tiles[idx].id;
    requestAnimationFrame(() => refs.current[id]?.focus());
  };

  return (
    <LevelShell
      levelId={1}
      onComplete={onComplete}
      nudge={nudge}
      hints={[
        "Think about whether moving the letters around would change a sum, since 1 + 2 is the same as 2 + 1.",
        "Try dragging the tiles into a different order and watch the total underneath.",
        "LISTEN uses the exact same letters as SILENT, so it adds up to 79 too.",
      ]}
      machine={
        <HashMachine
          skin={SKINS[1]}
          cleaned
          hashFn={(s) => String(sumHash(s))}
          placeholder="Try a word…"
          below={(input) => (
            <p className="text-xs font-mono text-ink/70 text-center break-all">
              {letters(input).join(" + ")} = {sumHash(input)}
            </p>
          )}
        />
      }
    >
      <Story mood={solved ? "celebrating" : "thinking"}>
        {solved ? (
          <>
            {solved} opened the gate, because adding up the letters only cares
            about the total and not about where each letter sits.
          </>
        ) : (
          <>
            HashCorp patched the door so that every letter counts now, the gate
            turns each letter into a number (A = 1 up to Z = 26) and adds them all
            up.
          </>
        )}
      </Story>

      <ChallengeCard
        type="second"
        done={!!solved}
        title={
          <>
            Only the approved command SILENT opens the gate, and its hash is 79,
            can you find a different command that opens it too?
          </>
        }
      >
        <p className="text-sm text-ink/70 mb-2" id="tiles-help">
          You can drag the tiles to rearrange them, or click a tile and use the
          arrow keys.
        </p>
        <Reorder.Group
          axis="x"
          values={tiles}
          onReorder={setTiles}
          className="flex flex-wrap gap-2 justify-center list-none"
          aria-describedby="tiles-help"
        >
          {tiles.map((t, i) => (
            <Reorder.Item
              key={t.id}
              value={t}
              ref={(el: HTMLLIElement | null) => {
                refs.current[t.id] = el;
              }}
              tabIndex={0}
              aria-label={`Tile ${t.ch}, value ${letters(t.ch)[0]}, position ${i + 1} of ${tiles.length}`}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  move(i, -1);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  move(i, 1);
                }
              }}
              whileDrag={{ scale: 1.15, rotate: -4, zIndex: 10 }}
              className="cursor-grab active:cursor-grabbing select-none touch-none flex flex-col items-center justify-center h-16 w-12 sm:h-20 sm:w-16 rounded-2xl bg-butter-200 border-[3px] border-butter-700/50 shadow-chunky"
            >
              <span className="font-display text-2xl sm:text-3xl font-bold">
                {t.ch}
              </span>
              <span className="text-xs font-mono font-bold text-butter-700">
                {letters(t.ch)[0]}
              </span>
            </Reorder.Item>
          ))}
        </Reorder.Group>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <div className="rounded-2xl bg-butter-100 px-4 py-2 font-mono">
            {word} → sum ={" "}
            <strong
              className={sum === TARGET ? "text-mint-800" : "text-peach-800"}
            >
              <CountUp value={sum} duration={0.3} />
            </strong>
          </div>
          <button
            type="button"
            className="btn-soft btn-sm"
            onClick={() => setPreset([word])}
            disabled={!!solved}
          >
            Use this word
          </button>
        </div>

        <div className="mt-4">
          {!solved ? (
            <AnswerForm
              label="Your different command"
              hideLabel
              placeholder="A different command…"
              preset={preset}
              check={([v]) => {
                const e = emptyLetters(v);
                if (e) return e;
                if (clean(v) === GIVEN) return sameWord();
                const h = sumHash(v);
                return h === TARGET
                  ? { ok: true }
                  : {
                      ok: false,
                      msg: `That one adds up to ${h} instead of 79, so it won't open the gate.`,
                    };
              }}
              onWrong={() => setNudge(true)}
              onCorrect={([v]) => {
                setSolved(clean(v));
                celebrate();
              }}
            />
          ) : (
            <div className="space-y-3">
              <Done>The gate opened, since {solved} adds up to 79 just like SILENT!</Done>
              <button
                type="button"
                className="btn-primary"
                onClick={onComplete}
                autoFocus
              >
                Continue
              </button>
            </div>
          )}
        </div>
      </ChallengeCard>
    </LevelShell>
  );
}
