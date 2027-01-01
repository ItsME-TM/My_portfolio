import { siTypescript, siJavascript, siGo, siPython, siCplusplus, siNodedotjs, siNestjs, siExpress, siSocketdotio, siGraphql, siReact, siNextdotjs, siTailwindcss, siRedux, siVite, siPostgresql, siMongodb, siMysql, siFirebase, siVercel, siDocker, siKubernetes, siGithubactions, siPrisma, siJest } from "simple-icons";
import LogoLoop from "./reactbits/LogoLoop.jsx";

const logos = [siTypescript, siGo, siReact, siNextdotjs, siNestjs, siNodedotjs, siPostgresql, siDocker, siSocketdotio, siMongodb, siPython, siTailwindcss, siKubernetes, siGraphql, siPrisma, siRedux, siFirebase, siVercel, siGithubactions, siJavascript, siExpress, siMysql, siVite, siCplusplus, siJest].map((icon) => ({
  title: icon.title,
  node: (
    <span className="logo">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>
      {icon.title}
    </span>
  ),
}));

export default function Logos({ still }) {
  return <LogoLoop logos={logos} speed={still ? 0 : 60} gap={44} fadeOut ariaLabel="Technologies I use" />;
}
