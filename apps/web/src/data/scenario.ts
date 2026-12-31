import { SCENARIOS } from '@/mocks/scenarios';

type ScenarioName = keyof typeof SCENARIOS;
type ScenarioOption<Name extends ScenarioName> = (typeof SCENARIOS)[Name][number];

/** Reads the outcome of a simulated action from the page URL. */
export function getScenario<Name extends ScenarioName>(name: Name): ScenarioOption<Name> {
  const options: readonly ScenarioOption<Name>[] = SCENARIOS[name];
  const requested = new URLSearchParams(window.location.search).get(name);

  return options.find((option) => option === requested) ?? SCENARIOS[name][0];
}
