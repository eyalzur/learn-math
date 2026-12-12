import type { MoreAnimation } from "../../../data/moreAnim";
import type { Scene } from "../sceneKit";
import { balanceScene, convertScene, planeScene, powerScene, stepsScene } from "./algebraScenes";
import { areaModelScene, boxScene, circleScene, compositeScene, prismScene, rectScene, shapeAreaScene } from "./areaScenes";
import { arrayScene, chartScene, lengthsScene, probScene } from "./dataScenes";
import { cubeStoryScene } from "./storyScene";
import { pieAddScene, pieEquivScene } from "./pieScenes";
import { fracAddScene, fracCompareScene, fracDivScene, fracEquivScene, fracMixedScene, fracMulScene, fracOfScene } from "./fracScenes";
import { angleScene, polyScene, quadScene, similarScene } from "./geoScenes";
import { nlineScene, rayScene } from "./lineScenes";
import { colArithScene, digitSumScene, longDivScene, placeScene } from "./placeScenes";

/** The scene for an animation of docs/features/all-grades-topics. */
export function moreSceneFor(a: MoreAnimation): Scene {
  switch (a.kind) {
    case "nline": return nlineScene(a);
    case "ray": return rayScene(a.bound, a.rel);
    case "placeTable": return placeScene(a.n, a.exps, a.ask);
    case "colArith": return colArithScene(a.op, a.a, a.b);
    case "areaModel": return areaModelScene(a.partsA, a.partsB, a.as);
    case "longDiv": return longDivScene(a.n, a.d, a.ask);
    case "array": return arrayScene(a.total, a.cols, a.ask);
    case "fracOf": return fracOfScene(a.n, a.f);
    case "fracEquiv": return pieEquivScene(a.f[0], a.f[1], a.toDen) ?? fracEquivScene(a.f, a.toDen);
    case "fracAdd": return (a.a[1] === a.den && a.b[1] === a.den ? pieAddScene(a.a[0], a.b[0], a.op, a.den) : null) ?? fracAddScene(a.a, a.b, a.op, a.den);
    case "fracMixed": return fracMixedScene(a.whole, a.f, a.ask);
    case "fracMul": return fracMulScene(a.a, a.b);
    case "fracDiv": return fracDivScene(a.n, a.f);
    case "fracCompare": return fracCompareScene(a.a, a.b, a.den);
    case "rect": return rectScene(a.w, a.h, a.ask);
    case "shapeArea": return shapeAreaScene(a.shape, a.base, a.h, a.top);
    case "composite": return compositeScene(a.a, a.b, a.op);
    case "angle": return angleScene(a);
    case "poly": return polyScene(a.sides, a.ask, a.name, a.perimeter);
    case "quad": return quadScene(a.shape, a.ask);
    case "chart": return chartScene(a.labels, a.values, a.ask, a.i, a.j);
    case "prob": return probScene(a.groups, a.want, a.ask, a.den, a.dice);
    case "plane": return planeScene(a.points, a.ask, a.lines);
    case "balance": return balanceScene(a.a, a.b, a.c);
    case "box": return boxScene(a.l, a.w, a.h, a.ask);
    case "prism": return prismScene(a.base, a.len);
    case "circle": return circleScene(a.r, a.ask);
    case "steps": return stepsScene(a.lines, a.notes, a.title);
    case "similar": return similarScene(a.small, a.k, a.ask);
    case "convert": return convertScene(a.value, a.factor, a.from, a.to, a.dir);
    case "digitSum": return digitSumScene(a.n, a.by, a.ask);
    case "lengths": return lengthsScene(a);
    case "cubeStory": return cubeStoryScene(a);
    case "power": return powerScene(a.base, a.exp);
  }
}
