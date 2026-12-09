<!--
  Generic signature icon. Written in Svelte 4 syntax, which Svelte 5 runs in
  legacy mode, so one component serves both major versions.
  Usage: <Icon icon={ChefHat} size={20} />
-->
<script>
  import { resolveIcon } from './generated/core.js';

  /** @type {import('./index').IconData} */
  export let icon;
  /** @type {number | string | undefined} */
  export let size = undefined;
  /** @type {string | undefined} */
  export let color = undefined;
  /** @type {number | string | undefined} */
  export let strokeWidth = undefined;
  export let absoluteStrokeWidth = false;
  /** @type {string | undefined} */
  export let fillColor = undefined;
  /** @type {number | string | undefined} */
  export let fillOpacity = undefined;
  let className = '';
  export { className as class };

  $: r = resolveIcon(icon, { size, color, strokeWidth, absoluteStrokeWidth, fillColor, fillOpacity });
  $: labelled = 'aria-label' in $$restProps || 'aria-labelledby' in $$restProps || 'role' in $$restProps;
</script>

<svg
  {...r.svg}
  class={className ? `${r.svg.class} ${className}` : r.svg.class}
  aria-hidden={labelled ? undefined : 'true'}
  {...$$restProps}
>
  {#if r.fillGroup}
    <g {...r.fillGroup}>
      {#each r.fill as [tag, attrs]}
        <svelte:element this={tag} {...attrs} />
      {/each}
    </g>
  {/if}
  {#each r.stroke as [tag, attrs]}
    <svelte:element this={tag} {...attrs} />
  {/each}
  <slot />
</svg>
