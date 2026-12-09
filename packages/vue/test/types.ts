// Compile-only check that consumers get real prop types (run by `npm test`).
import { h } from 'vue';
import { ChefHat, Icon, type IconComponent } from 'floo-icons-vue';
import { ChefHat as data } from 'floo-icons';

const ok = [h(ChefHat, { size: 20, color: '#82CBDF', strokeWidth: 1.5, fillOpacity: 0 }), h(Icon, { icon: data })];
const typed: IconComponent = ChefHat;

// @ts-expect-error size must be a number or string
h(ChefHat, { size: true });

export { ok, typed };
