import type { SVGProps } from 'react';
import spritemap from 'virtual:spritemap';

type IconProps = SVGProps<SVGSVGElement> & {
  /** File name in src/icons without `.svg`, e.g. `icon-x` or `bodyType-suv` */
  name: string;
};

/** An icon from the generated sprite. Decorative: label the control that contains it. */
export function Icon({ name, ...svgProps }: IconProps) {
  return (
    <svg aria-hidden="true" focusable="false" {...svgProps}>
      <use href={`${spritemap.url}#${name}`} />
    </svg>
  );
}
