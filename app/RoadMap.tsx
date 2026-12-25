"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { SquareLock02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { color, motion } from "../brand/tokens";
import { easeInOut, easeOut, reduced } from "./motion";
import { Pom } from "./Pom";

const width = 360;
const row = 140;
const finish = 290;
const roadX = (i: number) => (i % 2 ? 282 : 78);
const midY = (i: number) => row * i + row / 2;

const curve = (points: number[][]) =>
  points
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = points[i - 1];
      const mid = (py + y) / 2;
      return `C${px} ${mid} ${x} ${mid} ${x} ${y}`;
    })
    .join("");

// Where Pom was last seen on each map, so it can drive on from there.
const parked = new Map<string, number>();

type StoneState = "done" | "now" | "open" | "locked";
export type Stop = {
  key: string;
  title: ReactNode;
  sub?: ReactNode;
  state: StoneState;
  stateLabel?: string;
  onPress: () => void;
};

export function Stone({
  state,
  number,
  label,
}: {
  state: StoneState;
  number: number;
  label?: string;
}) {
  const icon = {
    done: Tick02Icon,
    locked: SquareLock02Icon,
    now: null,
    open: null,
  }[state];
  return (
    <span className="stone" data-state={state}>
      <span className="stone-cap" />
      <span className="stone-face">
        {icon ? (
          <span role="img" aria-label={label}>
            <HugeiconsIcon icon={icon} size={24} strokeWidth={2.6} />
          </span>
        ) : (
          number
        )}
      </span>
    </span>
  );
}

function Tree({ x, y, palm }: { x: number; y: number; palm: boolean }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke={color.outline}
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {palm ? (
        <path
          d="M0 28V-20m-22 5q4-24 22-8-5-22 18-15-13 2-15 15 17-10 21 9-12-8-21-4-11 0-25 3Z"
          fill="#33bd89"
        />
      ) : (
        <>
          <path d="M0 28V0" />
          <path d="M-15 6q-4-38 15-38T15 6Z" fill="#66bd79" />
          <path d="M0 14V-6m0 9 6-7" strokeWidth="2.5" />
        </>
      )}
    </g>
  );
}

/** A winding road with a milestone stone beside each stop. */
export function RoadMap({
  name,
  stops,
  destination,
}: {
  name: string;
  stops: Stop[];
  destination?: ReactNode;
}) {
  const height = stops.length * row + (destination ? finish : 40);
  const end = destination ? height - 180 : height;
  const points = [
    [180, 0],
    ...stops.map((_, i) => [roadX(i), midY(i)]),
    [180, end],
  ];
  const road = curve(points);
  const current = stops.findIndex(({ state }) => state === "now");
  const map = useRef<HTMLDivElement>(null);
  const pom = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const from = parked.get(name);
    parked.set(name, current);
    if (from === undefined || from < 0 || current <= from || reduced()) return;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
      "d",
      curve(
        Array.from({ length: current - from + 1 }, (_, i) => [
          roadX(from + i),
          midY(from + i),
        ]),
      ),
    );
    const length = path.getTotalLength();
    const duration = Math.min(motion.drive * (current - from), 1600);
    pom.current?.animate(
      Array.from({ length: 31 }, (_, i) => {
        const { x, y } = path.getPointAtLength((length * i) / 30);
        return {
          transform: `translate(${x - roadX(current)}px, ${y - midY(current)}px)`,
        };
      }),
      { duration, delay: motion.screen, easing: easeInOut, fill: "backwards" },
    );
    const stones = map.current!.querySelectorAll(".stone");
    for (let i = from; i <= current; i++)
      stones[i].animate(
        [
          { transform: "scale(1)" },
          { transform: "translateY(-8px) scale(1.12)" },
          { transform: "scale(1)" },
        ],
        {
          duration: 360,
          delay: motion.screen + (duration * (i - from)) / (current - from),
          easing: easeOut,
        },
      );
  }, [name, current]);
  return (
    <div className="map" ref={map} style={{ height }}>
      <svg
        className="map-road"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
      >
        <path d={road} stroke={color.outline} strokeWidth="50" />
        <path d={road} stroke="#fffdf5" strokeWidth="44" />
        <path d={road} stroke={color.road} strokeWidth="36" />
        <path
          d={road}
          stroke="#ffe79c"
          strokeWidth="3"
          strokeDasharray="14 14"
        />
        {stops.slice(1).map(({ key }, i) => (
          <Tree
            key={key}
            x={i % 2 ? 28 : 334}
            y={row * (i + 1)}
            palm={i % 3 === 0}
          />
        ))}
      </svg>
      <ol>
        {stops.map(({ key, title, sub, state, stateLabel, onPress }, i) => (
          <li key={key}>
            <button
              className="stop"
              data-side={i % 2 ? "right" : "left"}
              data-state={state}
              aria-current={state === "now" ? "step" : undefined}
              disabled={state === "locked"}
              onClick={onPress}
            >
              <Stone state={state} number={i + 1} label={stateLabel} />
              <span className="stop-text">
                <strong>{title}</strong>
                {sub && <span>{sub}</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      {current >= 0 && (
        <span
          className="map-pom"
          ref={pom}
          style={{
            top: midY(current) - 38,
            marginLeft: roadX(current) - width / 2 - (current % 2 ? 30 : 42),
          }}
        >
          <Pom size={72} />
        </span>
      )}
      {destination && <div className="destination">{destination}</div>}
    </div>
  );
}
